import { readSchedule } from "@/lib/crm-schedule"

export const dynamic = "force-dynamic"

/** Upcoming live-class sessions with a seat free, as the team scheduled them in the CRM. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" }
  const schedule = await readSchedule()
  if (!schedule) return Response.json({ error: "Unable to load upcoming sessions." }, { status: 503, headers })
  const sessions = schedule.liveClasses.filter(session => !session.full).map(({ id, startsAt, mode }) => ({ id, startsAt, mode }))
  return Response.json({ sessions }, { headers })
}
