import { nextIntake, readSchedule } from "@/lib/crm-schedule"

export const dynamic = "force-dynamic"

/** The intake banner, from the CRM's batches: the real close date and seats left, or nothing at all. */
export async function GET() {
  const intake = nextIntake(await readSchedule())
  return Response.json({ intake }, { headers: { "Cache-Control": "no-store" } })
}
