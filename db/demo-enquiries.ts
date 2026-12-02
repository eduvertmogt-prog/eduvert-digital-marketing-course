import { eq } from "drizzle-orm"
import type { Db } from "@/db/client"
import { crmOutbox } from "@/db/schema/crm-outbox"
import { demoOutboxPayload, type DemoEnquiryInput } from "@/lib/demo-request"

/**
 * The write path behind POST /api/demo. Each enquiry is saved once, in this site's own copy (`crm_outbox`: the full
 * enquiry as sent to the EduVert CRM, kept after it is sent), then delivered to the CRM, which is where staff work it.
 * The copy exists so nothing is lost while the CRM is unreachable; it is not a second staff CRM. The same submission ID
 * twice (a double click, or the browser retrying after a lost reply) is saved once.
 *
 * The input has already been checked by parseDemoRequest (lib/demo-request.ts): the phone is a valid Indian mobile
 * number as "+91XXXXXXXXXX", and the name and email are either valid or empty (a phone-only enquiry).
 *
 * Earlier enquiries stay in the old tables (persons, enquiries) untouched; nothing new is written there.
 */

export {
  CONSENT_TEXT_VERSION,
  demoIntents,
  preferredTimes,
  type DemoEnquiryInput,
  type DemoIntent,
  type PreferredTime,
} from "@/lib/demo-request"

export async function createDemoEnquiry(
  db: Db,
  input: DemoEnquiryInput,
): Promise<{ submissionId: string; duplicate: boolean }> {
  const submissionId = input.submissionId
  const payload = demoOutboxPayload(input, new Date().toISOString())

  const saved = await db.insert(crmOutbox).values({ submissionId, payload }).onConflictDoNothing().returning({ submissionId: crmOutbox.submissionId })
  if (saved.length) return { submissionId, duplicate: false }
  const already = await db.query.crmOutbox.findFirst({ where: eq(crmOutbox.submissionId, submissionId) })
  if (already) return { submissionId, duplicate: true }
  throw new Error("The enquiry could not be saved.")
}
