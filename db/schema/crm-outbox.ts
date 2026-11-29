import { sql } from "drizzle-orm"
import { check, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

/**
 * Enquiries waiting to be accepted by the EduVert CRM (see lib/crm-outbox.ts). Written in the same transaction as the
 * enquiry, retried with backoff until the CRM accepts it, never deleted. `submission_id` is the browser's ID for the
 * enquiry, so a retry is recognised by the CRM as the same enquiry.
 */
export const crmOutbox = pgTable(
  "crm_outbox",
  {
    submissionId: uuid("submission_id").primaryKey(),
    payload: jsonb("payload").notNull(),
    status: text("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
    leaseUntil: timestamp("lease_until", { withTimezone: true }),
    lastStatus: integer("last_status"),
    lastError: text("last_error"),
    crmOutcome: text("crm_outcome"),
    crmReference: text("crm_reference"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
  },
  (t) => [
    check("crm_outbox_status_check", sql`${t.status} in ('pending', 'sent', 'rejected')`),
    index("crm_outbox_due_idx").on(t.nextAttemptAt).where(sql`${t.status} = 'pending'`),
  ],
)
