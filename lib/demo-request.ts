import { checkContact, type ContactField, type ContactRules } from "./enquiry-contact"
import { cleanAttribution, submissionIdFrom } from "./crm-outbox"
import { crmPayload } from "./enquiry-crm"

/**
 * What POST /api/demo accepts, checked the same way the forms check it. Pure (no database, no network), so the
 * rules can be tested on their own; the route supplies the save and the background send.
 */

export const demoIntents = ["free_demo", "counsellor_callback", "course_enquiry", "admission_request"] as const

export type DemoIntent = (typeof demoIntents)[number]

export const preferredTimes = ["morning", "afternoon", "evening"] as const

export type PreferredTime = (typeof preferredTimes)[number]

/** The Digital Marketing site's rules for a name or email the visitor typed. The phone rule is shared. */
export const demoContactRules: ContactRules = {
  nameMin: 2,
  nameMessage: "Please enter your full name.",
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  emailMessage: "That email doesn't look right.",
}

/** What the visitor saw next to the form: the details are used to respond to the enquiry (not marketing consent). */
export const CONSENT_TEXT_VERSION = "respond-only-v1"

export interface DemoEnquiryInput {
  /** "" when the visitor left it empty. */
  fullName: string
  /** Lower-cased, or "" when the visitor left it empty. */
  email: string
  /** "+91XXXXXXXXXX". */
  phone: string
  /** The name or email was left empty: the CRM files it as Incomplete. */
  incomplete: boolean
  preferredTime: PreferredTime | null
  intent: DemoIntent
  courseSlug?: string
  courseLabel?: string
  originPage?: string
  originForm: string
  message?: string
  /** The browser's ID for this submission: the same ID twice is saved once. Generated when absent. */
  submissionId: string
  /** Campaign details the visitor arrived with, sent on to the CRM. */
  attribution: Record<string, string>
}

export type DemoRequestCheck = { ok: true; input: DemoEnquiryInput } | { ok: false; error: string; field?: ContactField }

const RETRY_MESSAGE = "Please check the form and try again."

export function parseDemoRequest(body: unknown): DemoRequestCheck {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: RETRY_MESSAGE }
  const b = body as Record<string, unknown>

  const contact = checkContact({ name: b.fullName, email: b.email, phone: b.phone }, demoContactRules)
  if (!contact.ok) {
    const field = (["name", "email", "phone"] as const).find(key => contact.errors[key])
    return { ok: false, error: (field && contact.errors[field]) || RETRY_MESSAGE, field }
  }

  const intent: DemoIntent = demoIntents.includes(b.intent as DemoIntent) ? (b.intent as DemoIntent) : "free_demo"
  const isContactForm = intent === "free_demo" && b.source === "contact-live-class"
  const preferredTime: PreferredTime | null = preferredTimes.includes(b.preferredTime as PreferredTime)
    ? (b.preferredTime as PreferredTime)
    : null

  return {
    ok: true,
    input: {
      fullName: contact.name.slice(0, 120),
      email: contact.email.toLowerCase().slice(0, 200),
      phone: contact.phone,
      incomplete: contact.incomplete,
      preferredTime,
      intent,
      courseSlug: typeof b.courseSlug === "string" && b.courseSlug ? b.courseSlug.slice(0, 120) : undefined,
      courseLabel: typeof b.courseLabel === "string" && b.courseLabel ? b.courseLabel.slice(0, 200) : undefined,
      originPage: isContactForm ? "/contact" : typeof b.originPage === "string" && b.originPage ? b.originPage.slice(0, 200) : undefined,
      // The contact page's form keeps its form ID, so the CRM files it as before.
      originForm: isContactForm ? "contact-live-class v1" : "enquiry-form v1",
      message: isContactForm && typeof b.message === "string" ? b.message.trim().slice(0, 1000) || undefined : undefined,
      submissionId: submissionIdFrom(b.submissionId),
      attribution: cleanAttribution(b.attribution),
    },
  }
}

/** The enquiry as saved in crm_outbox and sent to the CRM. */
export function demoOutboxPayload(input: DemoEnquiryInput, submittedAt: string): Record<string, unknown> {
  const attribution = { ...input.attribution }
  if (!attribution.page_url && input.originPage) attribution.page_url = input.originPage.slice(0, 500)
  return {
    ...crmPayload({
      submissionId: input.submissionId,
      originForm: input.originForm,
      intent: input.intent,
      submittedAt,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      courseSlug: input.courseSlug?.trim() || undefined,
      courseLabel: input.courseLabel?.trim() || undefined,
      preferredTime: input.preferredTime,
      message: input.message,
      attribution,
    }),
    consent: { given: true, textVersion: CONSENT_TEXT_VERSION },
  }
}

/**
 * Checks the request, saves it (this site's copy and the CRM outbox, in one write), answers, and hands the send to
 * `sendLater`, which runs after the answer has gone. The visitor's answer never waits on the CRM.
 */
export async function receiveDemoRequest(
  body: unknown,
  deps: {
    save: (input: DemoEnquiryInput) => Promise<{ submissionId: string }>
    sendLater: (submissionId: string) => void
  },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const checked = parseDemoRequest(body)
  if (!checked.ok) return { status: 400, body: { ok: false, error: checked.error, ...(checked.field ? { field: checked.field } : {}) } }
  const saved = await deps.save(checked.input)
  deps.sendLater(saved.submissionId)
  return { status: 200, body: { ok: true, submissionId: saved.submissionId, incomplete: checked.input.incomplete } }
}
