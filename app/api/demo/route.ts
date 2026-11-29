import { neon } from "@neondatabase/serverless"
import { createDb, resolveConnectionString } from "@/db/client"
import { cleanAttribution, crmTargetFromEnv, drainOutbox, submissionIdFrom, type OutboxSql } from "@/lib/crm-outbox"
import { isLiveClassId } from "@/components/live-class-model"
import { readSchedule } from "@/lib/crm-schedule"
import {
  ValidationError,
  createDemoEnquiry,
  demoIntents,
  isValidEmail,
  normalizeName,
  normalizePhone,
  preferredTimes,
  type DemoIntent,
  type DemoEnquiryInput,
  type PreferredTime,
} from "@/db/demo-enquiries"

/**
 * POST /api/demo saves booking, callback, course and admission requests (this site's copy, in Neon) and sends them to the
 * EduVert CRM. A live-class booking is checked against the CRM's schedule first; if the CRM cannot be reached the
 * booking is still saved, and the CRM flags it for a call if the session turns out to be full or gone.
 *
 * Production note: this route reads DATABASE_URL from the server
 * environment. Locally that is .env; on Cloudflare it must be exposed
 * to the route as a Worker secret/var at deploy time.
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return bad("Please check the form and try again.")
  }

  const input = parseBody(body)
  if (!input) return bad("Please check the form and try again.")

  if (input.liveClassSessionId) {
    const schedule = await readSchedule()
    const session = schedule?.liveClasses.find(item => item.id === input.liveClassSessionId)
    if (schedule && (!session || session.full)) {
      return Response.json({ ok: false, error: "This session is no longer available. Refresh the live class list and choose another session." }, { status: 409 })
    }
  }

  try {
    const connection = resolveConnectionString()
    const db = createDb(connection)
    const saved = await createDemoEnquiry(db, input)
    // Saved (and queued for the CRM). Try the CRM now, briefly; if it answers, also send a few older waiting enquiries.
    try {
      const outbox: OutboxSql = (text, params = []) => neon(connection).query(text, params) as Promise<Record<string, unknown>[]>
      const target = crmTargetFromEnv("dm", process.env)
      const now = await drainOutbox(outbox, target, { submissionId: saved.submissionId, limit: 1, timeoutMs: 3000 })
      if (now.sent) await drainOutbox(outbox, target, { limit: 5, timeoutMs: 3000 })
    } catch {
      // The outbox keeps it; the scheduled drain sends it later.
    }
    return Response.json({ ok: true, submissionId: saved.submissionId })
  } catch (error) {
    if (error instanceof ValidationError) return bad(error.message)
    console.error("demo enquiry failed", error instanceof Error ? error.name : "Unknown error")
    return Response.json(
      { ok: false, error: "Something went wrong saving your request. Please try again." },
      { status: 500 },
    )
  }
}

function parseBody(body: unknown): DemoEnquiryInput | null {
  if (!body || typeof body !== "object") return null
  const b = body as Record<string, unknown>

  const fullName = typeof b.fullName === "string" ? normalizeName(b.fullName) : ""
  const email = typeof b.email === "string" ? b.email.trim() : ""
  const phone = typeof b.phone === "string" ? normalizePhone(b.phone) : null
  if (fullName.length < 2 || !isValidEmail(email) || !phone) return null

  const intent: DemoIntent = demoIntents.includes(b.intent as DemoIntent)
    ? (b.intent as DemoIntent)
    : "free_demo"
  const isContactBooking = intent === "free_demo" && b.source === "contact-live-class"
  const liveClassSessionId = b.liveClassSessionId
  if (liveClassSessionId !== undefined && (intent !== "free_demo" || !isLiveClassId(liveClassSessionId))) return null
  const preferredTime: PreferredTime | null = preferredTimes.includes(b.preferredTime as PreferredTime)
    ? (b.preferredTime as PreferredTime)
    : null

  return {
    fullName,
    email: email.toLowerCase(),
    phone,
    preferredTime,
    intent,
    courseSlug: typeof b.courseSlug === "string" && b.courseSlug ? b.courseSlug.slice(0, 120) : undefined,
    courseLabel: typeof b.courseLabel === "string" && b.courseLabel ? b.courseLabel.slice(0, 200) : undefined,
    originPage: isContactBooking ? "/contact" : typeof b.originPage === "string" && b.originPage ? b.originPage.slice(0, 200) : undefined,
    originForm: isContactBooking ? "contact-live-class v1" : "demo-dialog v1",
    message: isContactBooking && typeof b.message === "string" ? b.message.trim().slice(0, 1000) || undefined : undefined,
    liveClassSessionId,
    submissionId: submissionIdFrom(b.submissionId),
    attribution: cleanAttribution(b.attribution),
  }
}

function bad(error: string) {
  return Response.json({ ok: false, error }, { status: 400 })
}
