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
  /** Hours worked this year up to the moment. The plan starts on 1 January, so this is this month's. */
  hoursToDate: number
  /** The contract's annual hours, where tracked. */
  annualHours?: number
  /** The share of annual hours due by the moment, at an even pace. */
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
 */
export function staffStatus(plan: Plan, person: StaffMember, at: Moment): StaffStatus {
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
  const allWeekends = weekendsOf(plan.days)
  const weekends = allWeekends.filter(([sat]) => sat * 24 < now)
  const worked = new Set(mine.filter((m) => m.start < now && isWeekend(m.a.date)).map((m) => m.a.date))
  const planned = new Set(mine.filter((m) => isWeekend(m.a.date)).map((m) => m.a.date))
  return {
    rest,
    hoursToDate: mine.reduce((h, m) => h + Math.max(0, Math.min(m.end, now) - m.start), 0),
    ...(annualHours ? { annualHours, hoursDue: Math.round((annualHours * now) / (365 * 24)) } : {}),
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
