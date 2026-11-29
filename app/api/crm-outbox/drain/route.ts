import { neon } from "@neondatabase/serverless"
import { createDb, resolveConnectionString } from "@/db/client"
import { crmTargetFromEnv, drainOutbox, reportQueueStatus, type OutboxSql } from "@/lib/crm-outbox"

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
  const target = crmTargetFromEnv("dm", process.env)
  const result = await drainOutbox(outbox, target, { limit: 25 })
  // After every drain the CRM is told how the queue looks, so staff see an enquiry that is stuck.
  const queue = await reportQueueStatus(outbox, target)
  return Response.json({ ...result, pending: queue.pending, rejected: queue.rejected, oldestPendingAt: queue.oldestPendingAt, reported: queue.reported })
}

function sameText(a: string, b: string): boolean {
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
