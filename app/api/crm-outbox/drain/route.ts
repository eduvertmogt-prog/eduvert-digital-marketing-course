import { neon } from "@neondatabase/serverless"
import { createDb, resolveConnectionString } from "@/db/client"
import { crmTargetFromEnv, drainOutbox, type OutboxSql } from "@/lib/crm-outbox"

/**
 * Sends enquiries still waiting for the CRM. Called on a schedule (every few minutes) with
 * `Authorization: Bearer <CRM_OUTBOX_DRAIN_TOKEN>`. Safe to call at any time and from several places at once.
 */
export async function POST(request: Request) {
  const token = process.env.CRM_OUTBOX_DRAIN_TOKEN?.trim() ?? ""
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  if (token.length < 32 || given.length !== token.length || !sameText(given, token)) return Response.json({ error: "Not allowed." }, { status: 401 })
  const connection = resolveConnectionString()
  createDb(connection) // applies the local test endpoint, when set
  const outbox: OutboxSql = (text, params = []) => neon(connection).query(text, params) as Promise<Record<string, unknown>[]>
  const result = await drainOutbox(outbox, crmTargetFromEnv("dm", process.env), { limit: 25 })
  const [waiting] = await outbox(
    `select count(*) filter (where status = 'pending')::int as pending, count(*) filter (where status = 'rejected')::int as rejected from crm_outbox`,
  )
  return Response.json({ ...result, pending: waiting?.pending ?? 0, rejected: waiting?.rejected ?? 0 })
}

function sameText(a: string, b: string): boolean {
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
