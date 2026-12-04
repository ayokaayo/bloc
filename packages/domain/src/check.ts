import { interval, weekday } from "./calendar.ts"
import { CONTRACTS } from "./contracts.ts"
import type { Absence, Assignment, DemandOverride, IsoDate, Plan, Shift, StaffMember, Ward } from "./types.ts"
import { SHIFTS } from "./types.ts"
import { ward as defaultWard } from "./ward.ts"

/** One or more consecutive months read as one stretch of time, so rest and Sunday rules cross month ends. */
export interface Timeline {
  days: IsoDate[]
  assignments: Assignment[]
  absences: Absence[]
  demand: DemandOverride[]
}

export function timeline(...plans: Plan[]): Timeline {
  return {
    days: plans.flatMap((p) => p.days),
    assignments: plans.flatMap((p) => p.assignments),
    absences: plans.flatMap((p) => p.absences),
    demand: plans.flatMap((p) => p.demand),
  }
}

/** A broken rule. `rule` is an ID from docs/rules.md, or DATA-* for a broken fixture. */
export interface Violation {
  rule: string
  date: IsoDate
  staffId?: string
  shift?: Shift
  detail: string
}

const REST_HOURS = 12
const WEEKLY_REST = { windowDays: 14, blockHours: 36, totalHours: 72 }
const MAX_STREAK = 6
const SUNDAYS = { window: 4, maxWorked: 2 }

/** Ward and agency nurses count towards minimums; students never do (H-STUDENTS). */
export function counts(person: StaffMember | undefined, _id: string): boolean {
  return person !== undefined && person.role !== "student"
}

/** The minimum for a shift on a day, with any demand change applied. */
export function minimumFor(t: Timeline, date: IsoDate, shift: Shift, w: Ward = defaultWard): number {
  return t.demand.find((d) => d.date === date && d.shift === shift)?.minimum ?? w.minimums[shift]
}

/** Counted nurses on one shift, each person once. */
export function staffOn(t: Timeline, date: IsoDate, shift: Shift, w: Ward = defaultWard): string[] {
  const people = new Map([...w.staff, ...w.agency].map((s) => [s.id, s]))
  const ids = new Set(t.assignments.filter((a) => a.date === date && a.shift === shift).map((a) => a.staffId))
  return [...ids].filter((id) => counts(people.get(id), id))
}

/**
 * Every rule the plan can be checked against today, over the whole timeline. Checks that need a full window
 * (weekly rest, Sundays) only judge windows that sit wholly inside it.
 */
export function checkPlan(t: Timeline, w: Ward = defaultWard): Violation[] {
  const out: Violation[] = []
  const people = new Map([...w.staff, ...w.agency].map((s) => [s.id, s]))
  const dayIndex = new Map(t.days.map((d, i) => [d, i]))
  const absent = new Set(t.absences.map((a) => `${a.staffId}|${a.date}`))

  // Coverage and skill mix, per shift.
  for (const date of t.days) {
    for (const shift of SHIFTS) {
      const on = staffOn(t, date, shift, w)
      const min = minimumFor(t, date, shift, w)
      if (on.length < min) out.push({ rule: "H-MIN-STAFF", date, shift, detail: `${on.length} nurses, minimum ${min}` })
      // An agency nurse does not know the ward, so cannot be a new graduate's senior.
      const grads = on.filter((id) => people.get(id)?.flags.newGrad)
      const seniors = on.filter((id) => { const p = people.get(id); return p !== undefined && !p.flags.newGrad && p.role !== "agency" })
      if (grads.length > 0 && seniors.length === 0) out.push({ rule: "H-SENIOR-NEWGRAD", date, shift, detail: "New graduate with no senior on shift" })
    }
  }

  // Per person.
  const byPerson = new Map<string, Assignment[]>()
  for (const a of t.assignments) byPerson.set(a.staffId, [...(byPerson.get(a.staffId) ?? []), a])

  for (const [id, mine] of byPerson) {
    const person = people.get(id)
    if (!person) {
      out.push({ rule: "DATA-UNKNOWN-STAFF", date: mine[0]?.date ?? "", staffId: id, detail: "Not on the ward or on the agency list" })
      continue
    }
    // Students are on placement, not employed: working-time rules do not apply to them (H-STUDENTS).
    if (person?.role === "student") continue
    const work = mine
      .filter((a) => dayIndex.has(a.date))
      .map((a) => ({ a, ...interval(dayIndex.get(a.date) ?? 0, a.shift) }))
      .sort((x, y) => x.start - y.start)

    const perDay = new Map<IsoDate, number>()
    for (const { a } of work) perDay.set(a.date, (perDay.get(a.date) ?? 0) + 1)
    for (const [date, n] of perDay) if (n > 1) out.push({ rule: "H-NO-DOUBLE", date, staffId: id, detail: `${n} shifts on one day` })

    if (person) {
      const pattern = CONTRACTS[person.contract].pattern
      for (const { a } of work) {
        if (!pattern.includes(a.shift)) out.push({ rule: "H-PATTERN", date: a.date, staffId: id, shift: a.shift, detail: `${CONTRACTS[person.contract].label} contract` })
        const r = person.flags.restriction
        if ((r === "mornings-only" && a.shift !== "M") || (r === "no-nights" && a.shift === "N"))
          out.push({ rule: "L-PREGNANCY", date: a.date, staffId: id, shift: a.shift, detail: `Restricted to ${r}` })
        if (person.agency && !person.agency.nights && a.shift === "N")
          out.push({ rule: "H-PATTERN", date: a.date, staffId: id, shift: a.shift, detail: "Agency nurse who works days only" })
        if (person.role === "agency" && (w.agencyBooked[id] ?? []).includes(a.date))
          out.push({ rule: "DATA-AGENCY-BOOKED", date: a.date, staffId: id, shift: a.shift, detail: "Booked by another client" })
      }
    }

    // A shift belongs to the day it starts, as rosters read: a night from Sunday 23:00 is Sunday's.
    for (const { a } of work) {
      if (absent.has(`${id}|${a.date}`)) out.push({ rule: "L-UNAVAILABLE", date: a.date, staffId: id, shift: a.shift, detail: "On leave that day" })
    }

    for (let i = 1; i < work.length; i++) {
      const prev = work[i - 1]
      const cur = work[i]
      if (prev && cur && cur.start - prev.end < REST_HOURS)
        out.push({ rule: "L-REST-12H", date: cur.a.date, staffId: id, shift: cur.a.shift, detail: `${cur.start - prev.end} h after the ${prev.a.shift} on ${prev.a.date}` })
    }

    // Weekly rest: in every 14-day window, at least 72 h of rest in blocks of 36 h or more.
    const horizon = t.days.length * 24
    for (let s = 0; s + WEEKLY_REST.windowDays <= t.days.length; s++) {
      const from = s * 24
      const to = from + WEEKLY_REST.windowDays * 24
      let cursor = from
      let rest = 0
      for (const { start, end } of [...work, { start: horizon, end: horizon }]) {
        if (end <= from) continue
        const gapEnd = Math.min(start, to)
        if (gapEnd - cursor >= WEEKLY_REST.blockHours) rest += gapEnd - cursor
        cursor = Math.max(cursor, end)
        if (cursor >= to) break
      }
      if (rest < WEEKLY_REST.totalHours) out.push({ rule: "L-WEEKLY-REST", date: t.days[s] ?? "", staffId: id, detail: `${rest} h of weekly rest in 14 days from ${t.days[s]}` })
    }

    // Streak of working days, by shift start date.
    let streak = 0
    for (let d = 0; d < t.days.length; d++) {
      streak = perDay.has(t.days[d] ?? "") ? streak + 1 : 0
      if (streak === MAX_STREAK + 1) out.push({ rule: "H-MAX-STREAK", date: t.days[d] ?? "", staffId: id, detail: `${streak} days in a row` })
    }

    // Sundays: a Sunday is worked when a shift starts on it. A Saturday night is Saturday's.
    if (person?.role === "nurse") {
      const sundays = t.days.filter((d) => weekday(d) === 6).map((d) => ({ d }))
      const worked = sundays.map(({ d }) => perDay.has(d))
      for (let s = 0; s + SUNDAYS.window <= sundays.length; s++) {
        const n = worked.slice(s, s + SUNDAYS.window).filter(Boolean).length
        if (n > SUNDAYS.maxWorked) out.push({ rule: "C-SUNDAYS", date: sundays[s]?.d ?? "", staffId: id, detail: `${n} of 4 Sundays worked from ${sundays[s]?.d}` })
      }
    }
  }
  return out
}
