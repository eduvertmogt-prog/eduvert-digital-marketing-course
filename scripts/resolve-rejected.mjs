#!/usr/bin/env node
/**
 * Marks one enquiry the EduVert CRM refused ("rejected" in crm_outbox) as resolved, once a person has dealt with it.
 * The record and the CRM's refusal are kept; only resolved_at and resolution_note are set. Nothing is deleted. From the
 * next drain on, the queue-status report no longer counts it, so the CRM's warning clears.
 *
 *   node --env-file=.env scripts/resolve-rejected.mjs <submissionId> "<reason>"
 *
 * The reason is required (at least 3 characters), e.g. "Entered by hand in the CRM as ENQ-1234".
 * Reads DATABASE_URL from the environment (and NEON_FETCH_ENDPOINT for a local stand-in database only).
 */
import { neon, neonConfig } from "@neondatabase/serverless"
import { resolveRejected } from "../lib/crm-outbox.ts"

const [submissionId = "", ...words] = process.argv.slice(2)
const reason = words.join(" ")
if (!submissionId || reason.trim().length < 3) {
  console.error('Usage: node --env-file=.env scripts/resolve-rejected.mjs <submissionId> "<reason, at least 3 characters>"')
  process.exit(2)
}
const url = process.env.DATABASE_URL
if (!url) {
  console.error("DATABASE_URL is not set. Pass the env file, e.g. node --env-file=.env scripts/resolve-rejected.mjs ...")
  process.exit(2)
}
if (process.env.NEON_FETCH_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT
const db = neon(url)
const sql = (text, params = []) => db.query(text, params)

const result = await resolveRejected(sql, submissionId, reason)
if (result.done) {
  console.log(`Resolved refused enquiry ${result.submissionId}.`)
  console.log(`  Saved on this site: ${result.createdAt}`)
  console.log(`  CRM refusal kept:   HTTP ${result.lastStatus ?? "?"} ${result.lastError ?? ""}`.trimEnd())
  console.log(`  Resolved at:        ${result.resolvedAt}`)
  console.log(`  Reason:             ${reason.trim()}`)
  console.log("Nothing was deleted. The next queue-status report no longer counts it as rejected.")
  process.exit(0)
}
const messages = {
  invalid_id: "That is not a submission ID (a UUID). Nothing was changed.",
  reason_too_short: "Give a reason of at least 3 characters. Nothing was changed.",
  not_found: "No enquiry with that submission ID is in crm_outbox. Nothing was changed.",
  not_rejected: `That enquiry is "${result.status}", not rejected, so there is nothing to resolve. Nothing was changed.`,
  already_resolved: `That enquiry was already resolved${result.resolvedAt ? ` at ${result.resolvedAt}` : ""}${result.note ? ` ("${result.note}")` : ""}. Nothing was changed.`,
}
console.error(messages[result.reason])
process.exit(1)
