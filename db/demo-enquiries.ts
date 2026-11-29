import { eq, sql } from "drizzle-orm"
import type { Db } from "@/db/client"
import { createLiveClassEnquiry } from "@/db/live-classes"
import { crmOutbox } from "@/db/schema/crm-outbox"
import { crmPayload } from "@/lib/enquiry-crm"
import { enquiries } from "@/db/schema/enquiries"
import { enquiryCourseInterests } from "@/db/schema/enquiry-course-interests"
import type { EnquiryType } from "@/db/schema/enums"
import { persons } from "@/db/schema/persons"

/**
 * The write path behind POST /api/demo — kept as a plain function (not
 * inside the route) so it can be exercised against live Neon from a
 * throwaway probe without booting the server. See docs/DATABASE.md.
 *
 * Person matching (so one human is never two rows):
 * 1. case-insensitive email match, 2. exact phone match, 3. create.
 * A repeat enquirer gets a NEW enquiry each time but keeps ONE person.
 */

export const demoIntents = ["free_demo", "counsellor_callback", "course_enquiry", "admission_request"] as const

export type DemoIntent = (typeof demoIntents)[number]

export const preferredTimes = ["morning", "afternoon", "evening"] as const

export type PreferredTime = (typeof preferredTimes)[number]

export interface DemoEnquiryInput {
  fullName: string
  email: string
  phone: string
  preferredTime: PreferredTime | null
  intent: DemoIntent
  courseSlug?: string
  courseLabel?: string
  originPage?: string
  originForm?: string
  message?: string
  liveClassSessionId?: string
  /** The browser's ID for this submission: the same ID twice is saved once. Generated here when absent. */
  submissionId?: string
  /** Campaign details the visitor arrived with, sent on to the CRM. */
  attribution?: Record<string, string>
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim())
}

/**
 * Plain words: tidy any Indian phone entry into 10 digits, or reject it.
 * Tech words: strips non-digits, drops a leading 91/0 trunk prefix,
 * accepts exactly 10 remaining digits.
 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "")
  // Only strip a country/trunk prefix when the length proves one is there:
  // 91 + 10 digits, or 0 + 10 digits. A bare 10-digit number starting
  // with 9 (e.g. 9123456780) must be left alone.
  let local = digits
  if (/^91\d{10}$/.test(digits)) local = digits.slice(2)
  else if (/^0\d{10}$/.test(digits)) local = digits.slice(1)
  return /^\d{10}$/.test(local) ? local : null
}

export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ")
}

export async function createDemoEnquiry(
  db: Db,
  input: DemoEnquiryInput,
): Promise<{ enquiryId: string; personId: string; submissionId: string; duplicate: boolean }> {
  const fullName = normalizeName(input.fullName)
  const email = input.email.trim().toLowerCase()
  const phone = normalizePhone(input.phone)
  if (fullName.length < 2) throw new ValidationError("Please share your name.")
  if (!isValidEmail(email)) throw new ValidationError("That email doesn't look right.")
  if (!phone) throw new ValidationError("Please share a 10-digit mobile number.")

  const submissionId = input.submissionId ?? crypto.randomUUID()
  const attribution = { ...(input.attribution ?? {}) }
  if (!attribution.page_url && input.originPage) attribution.page_url = input.originPage.slice(0, 500)

  // The same submission again (a double click, or the browser retrying after a lost reply): answer with the original.
  const already = await db.query.enquiries.findFirst({ where: eq(enquiries.submissionId, submissionId) })
  if (already) return { enquiryId: already.id, personId: already.personId, submissionId, duplicate: true }

  const intent: EnquiryType = input.intent
  const preferredTime = input.preferredTime ?? null
  const courseSlug = input.courseSlug?.trim() || undefined
  const courseLabel = input.courseLabel?.trim() || undefined

  const byEmail = await db.query.persons.findFirst({
    where: eq(sql`lower(${persons.email})`, email),
  })
  const person =
    byEmail ??
    (await db.query.persons.findFirst({ where: eq(persons.phone, phone) }))

  let personId: string
  if (person) {
    personId = person.id
    await db
      .update(persons)
      .set({
        fullName,
        email,
        phone,
        marketingConsent: true,
        consentAt: new Date(),
        consentSource: input.originForm ?? "demo-dialog",
        updatedAt: new Date(),
      })
      .where(eq(persons.id, personId))
  } else {
    const [created] = await db
      .insert(persons)
      .values({
        fullName,
        email,
        phone,
        marketingConsent: true,
        consentAt: new Date(),
        consentSource: input.originForm ?? "demo-dialog",
      })
      .returning({ id: persons.id })
    personId = created.id
  }

  const enquiryId = crypto.randomUUID()
  const payload = crmPayload({
    submissionId,
    originForm: input.originForm ?? "demo-dialog v1",
    intent,
    submittedAt: new Date().toISOString(),
    fullName,
    email,
    phone,
    courseSlug: input.liveClassSessionId ? "digital-marketing" : courseSlug,
    courseLabel: input.liveClassSessionId ? "Professional Digital Marketing Program with AI" : courseLabel,
    preferredTime,
    message: input.message,
    liveClassSessionId: input.liveClassSessionId,
    attribution,
  })
  if (input.liveClassSessionId) {
    const booked = await createLiveClassEnquiry(db, input.liveClassSessionId, personId, enquiryId, { submissionId, payload, attribution })
    if (!booked) throw new LiveClassUnavailableError("This session is no longer available. Refresh the live class list and choose another session.")
    return { enquiryId: booked, personId, submissionId, duplicate: false }
  }

  const createEnquiry = db
    .insert(enquiries)
    .values({
      id: enquiryId,
      personId,
      type: intent,
      preferredTime,
      originPage: input.originPage?.slice(0, 200) ?? null,
      originForm: input.originForm ?? "demo-dialog v1",
      message: input.message ?? null,
      submissionId,
      attribution,
    })
  // The enquiry and its CRM outbox row are one transaction: an enquiry is never saved without being queued.
  const queue = db.insert(crmOutbox).values({ submissionId, payload }).onConflictDoNothing()

  try {
    if (courseSlug) {
      await db.batch([
        createEnquiry,
        db.insert(enquiryCourseInterests).values({
          enquiryId,
          courseSlug,
          courseLabel: courseLabel ?? courseSlug,
        }),
        queue,
      ])
    } else {
      await db.batch([createEnquiry, queue])
    }
  } catch (error) {
    // Two copies of the same submission at once: the other one was saved first.
    const saved = await db.query.enquiries.findFirst({ where: eq(enquiries.submissionId, submissionId) })
    if (saved) return { enquiryId: saved.id, personId: saved.personId, submissionId, duplicate: true }
    throw error
  }

  return { enquiryId, personId, submissionId, duplicate: false }
}

export class ValidationError extends Error {}
export class LiveClassUnavailableError extends Error {}
