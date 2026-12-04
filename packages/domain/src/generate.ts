import { daysOf, isWeekend, weekday, weeksOf } from "./calendar.ts"
import { CONTRACTS, MAX_CONSECUTIVE_NIGHTS, MONTHLY_HOURS_TOLERANCE, monthlyHoursTarget } from "./contracts.ts"
import { seeded } from "./random.ts"
import { countingNurses } from "./ward.ts"
import type { Assignment, Plan, Shift, StaffMember, Ward } from "./types.ts"

export interface GenerateOptions {
  month: string
  /** Breaks ties between equally good nurses. */
  seed?: number
}

/**
 * Builds a base month plan: a greedy fill, day by day, that never breaks a hard rule it can see.
 *
 * 1. Days off first. Each week every nurse gets two days off in a row, which guarantees the 36h weekly rest.
 *    Nurses alternate weekends: one half has Saturday and Sunday off, the other half a weekday pair, staggered.
 * 2. Each day, nights then mornings then afternoons, fill each shift to its minimum, then to its target,
 *    picking the nurse furthest behind on hours, with requests and preferences as tie-breakers.
 * It is not optimal on soft rules; checkPlan is the judge.
 */
export function generatePlan(ward: Ward, { month, seed = 1 }: GenerateOptions): Plan {
  const rand = seeded(seed)
  const days = daysOf(month)
  const nurses = countingNurses(ward)
  const dayNurses = nurses.filter((n) => !CONTRACTS[n.contract].pattern.includes("N"))
  const nightNurses = nurses.filter((n) => CONTRACTS[n.contract].pattern.includes("N"))

  // 1. Planned days off.
  const off = new Map<string, Set<number>>(nurses.map((n) => [n.id, new Set()]))
  const weeks = weeksOf(days)
  for (const group of [dayNurses, nightNurses]) {
    group.forEach((n, k) => {
      weeks.forEach((week, w) => {
        const set = off.get(n.id)
        if (!set) return
        const weekend = week.filter((i) => isWeekend(days[i] ?? ""))
        const offWeekend = (w + k) % 2 === 1 && !n.flags.weekendVolunteer
        if (offWeekend && weekend.length === 2) {
          weekend.forEach((i) => set.add(i))
          return
        }
        // Weekly rest is checked on full weeks only; a partial week at the month's edge borrows from its neighbour.
        if (week.length < 7) return
        const pairs = week.filter((i) => weekday(days[i] ?? "") <= 3 && week.includes(i + 1)).map((i) => [i, i + 1] as const)
        const pair = pairs[(k + w) % Math.max(pairs.length, 1)]
        if (pair) pair.forEach((i) => set.add(i))
      })
    })
  }

  // 2. Fill.
  const assignments: Assignment[] = []
  const onDay = new Map<string, Shift>() // `${id}|${day}`
  const shiftsOf = new Map<string, number>(nurses.map((n) => [n.id, 0]))
  const shiftCount = new Map<string, Record<Shift, number>>(nurses.map((n) => [n.id, { M: 0, T: 0, N: 0 }]))
  const nightRun = new Map<string, number>(nurses.map((n) => [n.id, 0]))
  const cap = (n: StaffMember) => Math.floor(((monthlyHoursTarget(CONTRACTS[n.contract]) ?? Infinity) + MONTHLY_HOURS_TOLERANCE) / 8)
  const targetShifts = (n: StaffMember) => (monthlyHoursTarget(CONTRACTS[n.contract]) ?? 160) / 8

  const eligible = (n: StaffMember, d: number, shift: Shift, onShift: StaffMember[]): boolean => {
    if (onDay.has(`${n.id}|${d}`) || off.get(n.id)?.has(d)) return false
    if (!CONTRACTS[n.contract].pattern.includes(shift)) return false
    if (shift === "N" && n.flags.pregnant) return false
    const prev = onDay.get(`${n.id}|${d - 1}`)
    if (prev === "N" && shift !== "N") return false
    if (prev === "T" && shift === "M") return false
    if (shift === "N" && prev === "N" && (nightRun.get(n.id) ?? 0) >= MAX_CONSECUTIVE_NIGHTS) return false
    if ((shiftsOf.get(n.id) ?? 0) >= cap(n)) return false
    if (n.flags.newGrad && !onShift.some((o) => !o.flags.newGrad)) return false
    return true
  }

  const score = (n: StaffMember, d: number, shift: Shift): number => {
    const date = days[d] ?? ""
    const counts = shiftCount.get(n.id) ?? { M: 0, T: 0, N: 0 }
    let s = ((shiftsOf.get(n.id) ?? 0) / targetShifts(n)) * 10
    if (n.preferences.daysOff.includes(date)) s += 6
    if (n.preferences.preferredShift && n.preferences.preferredShift !== shift) s += 1
    if (shift !== "N") s += Math.max(0, counts[shift] - counts[shift === "M" ? "T" : "M"]) * 0.5
    // Afternoons before a day off, mornings after one: longer rest, and no afternoon-to-morning lock-in.
    const offTomorrow = d + 1 >= days.length || (off.get(n.id)?.has(d + 1) ?? false)
    if (shift === "T" && !offTomorrow) s += 0.8
    if (n.flags.newGrad) s += 0.5
    if (shift === "N") {
      // Spread nights, and keep nurses who work the coming weekend fresh for it, so no one hits the run limit on Sunday.
      const prevRun = onDay.get(`${n.id}|${d - 1}`) === "N" ? (nightRun.get(n.id) ?? 0) : 0
      s += prevRun * 1.5
      const toSaturday = 5 - weekday(date)
      if (toSaturday >= 1 && toSaturday <= 3 && !(off.get(n.id)?.has(d + toSaturday) ?? true)) s += 2
    }
    return s + rand() * 0.3
  }

  days.forEach((date, d) => {
    for (const shift of ["N", "M", "T"] as const) {
      const pool = shift === "N" ? nightNurses : dayNurses
      const onShift: StaffMember[] = []
      const fill = (upTo: number) => {
        while (onShift.length < upTo) {
          // Seniors before new graduates, so a new graduate always has someone.
          const ranked = pool
            .filter((n) => eligible(n, d, shift, onShift))
            .sort((a, b) => score(a, d, shift) - score(b, d, shift))
          const next = ranked[0]
          if (!next) return
          onShift.push(next)
          onDay.set(`${next.id}|${d}`, shift)
          shiftsOf.set(next.id, (shiftsOf.get(next.id) ?? 0) + 1)
          const c = shiftCount.get(next.id)
          if (c) c[shift] += 1
          assignments.push({ staffId: next.id, date, shift, source: "plan" })
        }
      }
      fill(ward.minimums[shift])
      fill(ward.targets[shift])
    }
    for (const n of nightNurses) nightRun.set(n.id, onDay.get(`${n.id}|${d}`) === "N" ? (nightRun.get(n.id) ?? 0) + 1 : 0)
  })

  // Students shadow on weekdays: one on mornings, one on afternoons. They never count.
  ward.staff
    .filter((s) => s.role === "student")
    .forEach((s, i) => {
      days.forEach((date) => {
        if (!isWeekend(date)) assignments.push({ staffId: s.id, date, shift: i % 2 === 0 ? "M" : "T", source: "plan" })
      })
    })

  return { month, days, assignments, absences: [], demand: [] }
}
