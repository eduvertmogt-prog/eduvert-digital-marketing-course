import { after } from "next/server"
import { neon, neonConfig } from "@neondatabase/serverless"
import { resolveConnectionString } from "@/db/client"
import { crmTargetFromEnv, type OutboxSql } from "@/lib/crm-outbox"
import { receiveLead } from "@/lib/lead-intake"
import { leadSite } from "@/lib/lead-site"

/**
 * POST /api/lead: the two-step lead form (components/lead-form). Step 1 saves the name and WhatsApp number; step 2 adds
 * the answers and sends the enquiry to the EduVert CRM. See lib/lead-intake.ts.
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
    // Local testing only: a stand-in for Neon in front of a local Postgres. Unset when deployed.
    if (process.env.NEON_FETCH_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT
    const sql: OutboxSql = (text, params = []) => neon(connection).query(text, params) as Promise<Record<string, unknown>[]>
    const result = await receiveLead(body, leadSite, { sql, target: crmTargetFromEnv("dm", process.env), later: runAfterResponse })
    return Response.json(result.body, { status: result.status })
  } catch (error) {
    console.error("lead form failed", error instanceof Error ? error.name : "Unknown error")
    return Response.json({ ok: false, error: "We couldn't save your details. Please try again." }, { status: 500 })
  }
}

/** Runs the task once the response has been sent. Without a request scope it starts at once, unawaited. */
function runAfterResponse(task: () => Promise<unknown>) {
  try {
    after(task)
  } catch {
    void task()
  }
}
