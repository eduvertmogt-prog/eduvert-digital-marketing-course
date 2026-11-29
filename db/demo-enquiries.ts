import { eq } from "drizzle-orm"
import type { Db } from "@/db/client"
import { crmOutbox } from "@/db/schema/crm-outbox"
import { crmPayload } from "@/lib/enquiry-crm"

/**
 * The write path behind POST /api/demo. Each enquiry is saved once, in this site's own copy (`crm_outbox`: the full
 * enquiry as sent to the EduVert CRM, kept after it is sent), then delivered to the CRM, which is where staff work it.
 * The copy exists so nothing is lost while the CRM is unreachable; it is not a second staff CRM. The same submission ID
 * twice (a double click, or the browser retrying after a lost reply) is saved once.
 *
 * Earlier enquiries stay in the old tables (persons, enquiries) untouched; nothing new is written there.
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

/** What the visitor saw next to the form: the details are used to respond to the enquiry (not marketing consent). */
export const CONSENT_TEXT_VERSION = "respond-only-v1"

export async function createDemoEnquiry(
  db: Db,
  input: DemoEnquiryInput,
): Promise<{ submissionId: string; duplicate: boolean }> {
  const fullName = normalizeName(input.fullName)
  const email = input.email.trim().toLowerCase()
  const phone = normalizePhone(input.phone)
  if (fullName.length < 2) throw new ValidationError("Please share your name.")
  if (!isValidEmail(email)) throw new ValidationError("That email doesn't look right.")
  if (!phone) throw new ValidationError("Please share a 10-digit mobile number.")

  const submissionId = input.submissionId ?? crypto.randomUUID()
  const attribution = { ...(input.attribution ?? {}) }
  if (!attribution.page_url && input.originPage) attribution.page_url = input.originPage.slice(0, 500)
  const courseSlug = input.courseSlug?.trim() || undefined
  const courseLabel = input.courseLabel?.trim() || undefined

  const payload = {
    ...crmPayload({
      submissionId,
      originForm: input.originForm ?? "demo-dialog v1",
      intent: input.intent,
      submittedAt: new Date().toISOString(),
      fullName,
      email,
      phone,
      courseSlug: input.liveClassSessionId ? "digital-marketing" : courseSlug,
      courseLabel: input.liveClassSessionId ? "Professional Digital Marketing Program" : courseLabel,
      preferredTime: input.preferredTime ?? null,
      message: input.message,
      liveClassSessionId: input.liveClassSessionId,
      attribution,
    }),
    consent: { given: true, textVersion: CONSENT_TEXT_VERSION },
  }

  const saved = await db.insert(crmOutbox).values({ submissionId, payload }).onConflictDoNothing().returning({ submissionId: crmOutbox.submissionId })
  if (saved.length) return { submissionId, duplicate: false }
  const already = await db.query.crmOutbox.findFirst({ where: eq(crmOutbox.submissionId, submissionId) })
  if (already) return { submissionId, duplicate: true }
  throw new Error("The enquiry could not be saved.")
}

export class ValidationError extends Error {}
