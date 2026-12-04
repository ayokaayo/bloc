import { interval, isWeekend, weekendsOf } from "./calendar.ts"
import { CONTRACTS } from "./contracts.ts"
import type { IsoDate, Plan, Shift, StaffMember } from "./types.ts"

/** Minimum rest between two shifts, from CONTEXT.md. */
export const MIN_REST_HOURS = 12

/** A moment in the plan: a day and an hour of it. */
export interface Moment {
  date: IsoDate
  hour: number
}

export type RestStatus =
  | { state: "absent" }
  | { state: "on-shift"; shift: Shift }
  /** Inside the 12h rest after their last shift. */
  | { state: "resting"; until: Moment }
  | { state: "available"; next?: { date: IsoDate; shift: Shift } }

export interface StaffStatus {
  rest: RestStatus
  /** Hours worked this month up to the moment. */
  hoursToDate: number
  /** Hours worked this year up to the moment: the months in history, then this month. */
  hoursYearToDate: number
  /** The contract's annual hours, where tracked. */
  annualHours?: number
  /** Hours expected by the moment this month: annual hours spread evenly over the year's days, less days on leave. An assumption: the ward may pace hours otherwise. */
  hoursDue?: number
  /** Shifts added as cover this month. */
  extraShifts: number
  /** Weekends with at least one shift, up to the moment, out of the weekends so far. */
  weekendsWorked: number
  weekendsSoFar: number
  /** Every weekend of the month, in order: whether the plan has them working, and whether it is already past. */
  weekends: { saturday: IsoDate; working: boolean; past: boolean }[]
}

/**
 * Where a person stands at a moment of the plan. Plain counts read off the plan: no rule is judged here.
 * `history` holds the earlier months of the year, for the year-to-date count.
 */
export function staffStatus(plan: Plan, person: StaffMember, at: Moment, history: Plan[] = []): StaffStatus {
  const dayIndex = plan.days.indexOf(at.date)
  const now = dayIndex * 24 + at.hour
  const mine = plan.assignments
    .filter((a) => a.staffId === person.id)
    .map((a) => ({ a, ...interval(plan.days.indexOf(a.date), a.shift) }))
    .sort((x, y) => x.start - y.start)

  const toMoment = (h: number): Moment => ({ date: plan.days[Math.floor(h / 24)] ?? at.date, hour: h % 24 })
  const absent = plan.absences.some((x) => x.staffId === person.id && x.date === at.date)
  const current = mine.find((m) => m.start <= now && now < m.end)
  const last = mine.filter((m) => m.end <= now).at(-1)
  const next = mine.find((m) => m.start > now)
  const rest: RestStatus = absent
    ? { state: "absent" }
    : current
      ? { state: "on-shift", shift: current.a.shift }
      : last && last.end + MIN_REST_HOURS > now
        ? { state: "resting", until: toMoment(last.end + MIN_REST_HOURS) }
        : { state: "available", ...(next ? { next: { date: next.a.date, shift: next.a.shift } } : {}) }

  const annualHours = CONTRACTS[person.contract].annualHours
  // Leave of any kind (vacation, maternity, sickness) does not count against the hours expected.
  const leaveHours = plan.absences.filter((x) => x.staffId === person.id && plan.days.indexOf(x.date) * 24 < now).length * 24
  const allWeekends = weekendsOf(plan.days)
  const weekends = allWeekends.filter(([sat]) => sat * 24 < now)
  const worked = new Set(mine.filter((m) => m.start < now && isWeekend(m.a.date)).map((m) => m.a.date))
  const planned = new Set(mine.filter((m) => isWeekend(m.a.date)).map((m) => m.a.date))
  const hoursToDate = mine.reduce((h, m) => h + Math.max(0, Math.min(m.end, now) - m.start), 0)
  return {
    rest,
    hoursToDate,
    hoursYearToDate: history.flatMap((p) => p.assignments).filter((a) => a.staffId === person.id).length * 8 + hoursToDate,
    ...(annualHours ? { annualHours, hoursDue: Math.round(((annualHours / 365) * Math.max(0, now - leaveHours)) / 24) } : {}),
    extraShifts: mine.filter((m) => m.a.source === "cover").length,
    weekendsWorked: weekends.filter(([sat, sun]) => worked.has(plan.days[sat] ?? "") || worked.has(plan.days[sun] ?? "")).length,
    weekendsSoFar: weekends.length,
    weekends: allWeekends.map(([sat, sun]) => ({
      saturday: plan.days[sat] ?? "",
      working: planned.has(plan.days[sat] ?? "") || planned.has(plan.days[sun] ?? ""),
      past: (sun + 1) * 24 <= now,
    })),
  }
}
