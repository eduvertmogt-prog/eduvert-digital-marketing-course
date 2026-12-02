import assert from "node:assert/strict"
import { test } from "node:test"
import { reportQueueStatus, resolveRejected, sendSavedEnquiry, type OutboxSql } from "../lib/crm-outbox.ts"

const id = "6f1c2b0e-3d4a-4b5c-8d6e-7f8091a2b3c4"
const target = { url: "http://crm.invalid/api/intake/v1/submissions", site: "dm" as const, secret: "x".repeat(32) }

function fakeSql(answers: Record<string, unknown>[][]) {
  const seen: { text: string; params: unknown[] }[] = []
  const sql: OutboxSql = async (text, params = []) => {
    seen.push({ text, params })
    return (answers.shift() ?? []) as Record<string, unknown>[]
  }
  return { sql, seen }
}

test("queue status counts only unresolved refused enquiries", async () => {
  const { sql, seen } = fakeSql([[{ pending: 0, oldest: null, rejected: 1, last_error: "invalid_payload" }]])
  const sent: string[] = []
  const report = await reportQueueStatus(sql, target, {
    fetchImpl: (async (_url: string, init: RequestInit) => {
      sent.push(String(init.body))
      return new Response("{}", { status: 200 })
    }) as unknown as typeof fetch,
  })
  assert.match(seen[0].text, /status = 'rejected' and resolved_at is null/)
  assert.doesNotMatch(seen[0].text, /filter \(where status = 'rejected'\)/)
  assert.equal(report.rejected, 1)
  assert.deepEqual(JSON.parse(sent[0]), { site: "dm", pending: 0, oldestPendingAt: null, rejected: 1, lastError: "invalid_payload" })
})

test("resolving needs a reason of at least 3 characters and a submission ID", async () => {
  const { sql, seen } = fakeSql([])
  assert.deepEqual(await resolveRejected(sql, id, " ok "), { done: false, reason: "reason_too_short" })
  assert.deepEqual(await resolveRejected(sql, "not-an-id", "Entered by hand"), { done: false, reason: "invalid_id" })
  assert.equal(seen.length, 0)
})

test("resolving a refused enquiry sets only the resolution, and never deletes", async () => {
  const { sql, seen } = fakeSql([[{ submission_id: id, last_status: 422, last_error: "invalid_payload", created_at: "2026-12-01T09:00:00Z", resolved_at: "2026-12-02T09:00:00Z" }]])
  const result = await resolveRejected(sql, id.toUpperCase(), "  Entered by hand in the CRM  ")
  assert.equal(result.done, true)
  assert.match(seen[0].text, /^update crm_outbox set resolved_at = now\(\), resolution_note = \$2/)
  assert.match(seen[0].text, /status = 'rejected' and resolved_at is null/)
  assert.deepEqual(seen[0].params, [id, "Entered by hand in the CRM"])
  assert.ok(seen.every(call => !/delete/i.test(call.text)))
})

test("an enquiry that is not refused, or already resolved, is left alone", async () => {
  let fake = fakeSql([[], [{ status: "sent", resolved_at: null, resolution_note: null }]])
  assert.deepEqual(await resolveRejected(fake.sql, id, "Entered by hand"), { done: false, reason: "not_rejected", status: "sent" })
  fake = fakeSql([[], [{ status: "rejected", resolved_at: "2026-12-02T09:00:00Z", resolution_note: "Done" }]])
  const again = await resolveRejected(fake.sql, id, "Entered by hand")
  assert.equal(again.done, false)
  assert.equal(!again.done && again.reason, "already_resolved")
  fake = fakeSql([[], []])
  assert.deepEqual(await resolveRejected(fake.sql, id, "Entered by hand"), { done: false, reason: "not_found" })
})

test("the background send never throws: a CRM that cannot be reached leaves the enquiry for the drain", async () => {
  const { sql, seen } = fakeSql([[{ submission_id: id, payload: { submissionId: id }, attempts: 1 }]])
  const failing = (async () => {
    throw new TypeError("network down")
  }) as unknown as typeof fetch
  await sendSavedEnquiry(sql, target, id, { fetchImpl: failing })
  assert.match(seen[1].text, /next_attempt_at = now\(\) \+ make_interval/)
  // A broken database is swallowed too; the scheduled drain picks the enquiry up.
  const broken: OutboxSql = async () => {
    throw new Error("db down")
  }
  await sendSavedEnquiry(broken, target, id)
})
