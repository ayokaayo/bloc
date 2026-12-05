import { checkPlan, minimumFor, staffOn, timeline } from "./check.ts"
import { isWeekend } from "./calendar.ts"
import { staffStatus } from "./status.ts"
import { ward } from "./ward.ts"
import type { IsoDate, Plan, Shift } from "./types.ts"

export interface CoverShift { date: IsoDate; shift: Shift }
export interface ExtraCoverOption {
  staffId: string
  hoursAfter: number
  hoursDue: number
  extraShifts: number
  weekends: number
}

const withExtra = (plan: Plan, gap: CoverShift, staffId: string): Plan => ({
  ...plan, assignments: [...plan.assignments, { staffId, ...gap, source: "cover" }],
})

/** A bounded sourcing list, not the full ranking engine: willing ward nurses taking an extra shift
 * within paced hours. No moves, agency, overtime or discretionary rule exceptions. */
export function extraCoverOptions(plan: Plan, gap: CoverShift, history: Plan[] = []): ExtraCoverOption[] {
  if (!plan.days.includes(gap.date)) return []
  const t = timeline(...history, plan)
  const target = ward.targets[gap.shift] + minimumFor(t, gap.date, gap.shift) - ward.minimums[gap.shift]
  if (staffOn(t, gap.date, gap.shift).length >= target) return []
  const before = new Set(checkPlan(t).map(v => JSON.stringify(v)))
  const out: ExtraCoverOption[] = []
  for (const nurse of ward.staff) {
    if (nurse.role !== "nurse" || !nurse.preferences.openToExtraShifts) continue
    if (plan.assignments.some(a => a.staffId === nurse.id && a.date === gap.date) || plan.absences.some(a => a.staffId === nurse.id && a.date === gap.date)) continue
    const mine = plan.assignments.filter(a => a.staffId === nurse.id)
    const hoursAfter = (mine.length + 1) * 8
    const end = staffStatus(plan, nurse, { date: plan.days.at(-1)!, hour: 24 }, history)
    const hoursDue = end.hoursDue ?? 0
    if (hoursAfter > hoursDue) continue // This slice only offers hours still due, never guesses overtime terms.
    const next = withExtra(plan, gap, nurse.id)
    const work = timeline(...history, next).assignments.filter(a => a.staffId === nurse.id)
    // Conservative 48 h cap in every rolling seven-day window containing the proposed shift.
    const at = Date.parse(gap.date), day = 86400000
    if (Array.from({ length: 7 }, (_, i) => at - i * day).some(start => work.filter(a => Date.parse(a.date) >= start && Date.parse(a.date) < start + 7 * day).length * 8 > 48)) continue
    if (end.annualHours && work.length * 8 > end.annualHours) continue
    if (checkPlan(timeline(...history, next)).some(v => !before.has(JSON.stringify(v)))) continue
    const extras = t.assignments.filter(a => a.staffId === nurse.id && a.source === "cover").length
    const weekends = new Set(work.filter(a => isWeekend(a.date)).map(a => {
      const d = new Date(`${a.date}T12:00:00Z`)
      if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() - 1)
      return d.toISOString().slice(0, 10)
    })).size
    out.push({ staffId: nurse.id, hoursAfter, hoursDue, extraShifts: extras, weekends })
  }
  return out.sort((a, b) => a.extraShifts - b.extraShifts || (a.hoursAfter - a.hoursDue) - (b.hoursAfter - b.hoursDue) || a.weekends - b.weekends || a.staffId.localeCompare(b.staffId))
}

/** Recheck on application. A stale selection or already-covered shift cannot add another assignment. */
export function applyExtraCover(plan: Plan, gap: CoverShift, staffId: string, history: Plan[] = []): Plan | undefined {
  return extraCoverOptions(plan, gap, history).some(o => o.staffId === staffId) ? withExtra(plan, gap, staffId) : undefined
}
