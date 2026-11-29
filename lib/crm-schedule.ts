/**
 * The batch schedule, intake banner and live-class sessions, read from the EduVert CRM (where the team manages them).
 * Seats are counted there, never typed in here. A short in-memory cache keeps the CRM off the hot path; when the CRM
 * cannot be reached and nothing is cached, callers get null and show no dates and no seat claims.
 */
export type CrmSchedule = {
  generatedAt: string
  batches: { id: string; program: string; name: string; startsOn: string; endsOn: string | null; applicationsCloseOn: string | null; mode: string | null; capacity: number; seatsLeft: number }[]
  liveClasses: { id: string; startsAt: string; mode: "classroom" | "online"; full: boolean }[]
  intakes: { program: string; startsOn: string; closesOn: string; seatsLeft: number }[]
}

const FRESH_MS = 60_000
const STALE_MS = 15 * 60_000
let cached: { at: number; schedule: CrmSchedule } | null = null

export function scheduleUrl(env: Record<string, string | undefined> = process.env): string | null {
  const explicit = env.CRM_SCHEDULE_URL?.trim()
  if (explicit && /^https?:\/\//.test(explicit)) return explicit
  const intake = env.CRM_INTAKE_URL?.trim() ?? ""
  if (!/^https?:\/\//.test(intake)) return null
  return `${new URL(intake).origin}/api/public/v1/schedule/dm`
}

export async function readSchedule(options: { fetchImpl?: typeof fetch; env?: Record<string, string | undefined>; now?: number } = {}): Promise<CrmSchedule | null> {
  const now = options.now ?? Date.now()
  if (cached && now - cached.at < FRESH_MS) return cached.schedule
  const url = scheduleUrl(options.env)
  if (!url) return null
  try {
    const response = await (options.fetchImpl ?? fetch)(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(3000) })
    if (!response.ok) throw new Error(`schedule ${response.status}`)
    const schedule = (await response.json()) as CrmSchedule
    if (!Array.isArray(schedule.batches) || !Array.isArray(schedule.liveClasses) || !Array.isArray(schedule.intakes)) throw new Error("schedule shape")
    cached = { at: now, schedule }
    return schedule
  } catch {
    // Keep showing the last good copy for a while; after that, show nothing rather than old seat counts.
    return cached && now - cached.at < STALE_MS ? cached.schedule : null
  }
}

/** The banner: the flagship programme's next batch that still has seats (falls back to any programme's). */
export function nextIntake(schedule: CrmSchedule | null): { closesOn: string; seatsRemaining: number } | null {
  if (!schedule) return null
  const today = new Date().toISOString().slice(0, 10)
  const open = schedule.intakes.filter(intake => intake.seatsLeft > 0 && intake.closesOn >= today)
  const pick = open.find(intake => intake.program === "digital-marketing") ?? open[0]
  return pick ? { closesOn: pick.closesOn, seatsRemaining: pick.seatsLeft } : null
}

/** For tests. */
export function clearScheduleCache() {
  cached = null
}
