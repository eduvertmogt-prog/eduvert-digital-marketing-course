import { after } from "next/server"
import { neon } from "@neondatabase/serverless"
import { createDb, resolveConnectionString } from "@/db/client"
import { createDemoEnquiry } from "@/db/demo-enquiries"
import { crmTargetFromEnv, sendSavedEnquiry, type OutboxSql } from "@/lib/crm-outbox"
import { receiveDemoRequest } from "@/lib/demo-request"

/**
 * POST /api/demo saves demo, callback, course and admission requests (this site's copy, in Neon, which is also the CRM
 * outbox) and answers the visitor as soon as that save has succeeded. Sending to the EduVert CRM happens afterwards, in
 * the background (after(), which uses the Worker's waitUntil), so the visitor never waits on the CRM; anything not sent
 * then is retried by the scheduled drain.
 *
 * A valid Indian mobile number is required. The name and email may be left empty (a phone-only enquiry, filed by the
 * CRM as Incomplete), but a name or email that was typed must be valid. See lib/demo-request.ts.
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
    return Response.json({ ok: false, error: "Please check the form and try again." }, { status: 400 })
  }

  try {
    const connection = resolveConnectionString()
    const db = createDb(connection)
    const outbox: OutboxSql = (text, params = []) => neon(connection).query(text, params) as Promise<Record<string, unknown>[]>
    const target = crmTargetFromEnv("dm", process.env)
    const result = await receiveDemoRequest(body, {
      save: input => createDemoEnquiry(db, input),
      sendLater: submissionId => runAfterResponse(() => sendSavedEnquiry(outbox, target, submissionId)),
    })
    return Response.json(result.body, { status: result.status })
  } catch (error) {
    console.error("demo enquiry failed", error instanceof Error ? error.name : "Unknown error")
    return Response.json(
      { ok: false, error: "Something went wrong saving your request. Please try again." },
      { status: 500 },
    )
  }
}

/** Runs the task once the response has been sent. Without a request scope it starts at once, unawaited; the scheduled drain covers anything it misses. */
function runAfterResponse(task: () => Promise<void>) {
  try {
    after(task)
  } catch {
    void task()
  }
}
