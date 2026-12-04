/**
 * Builds Bloc's fixed plan data, deterministically:
 * 1. January 2027 as published, then its incidents handled with cover, as the month was worked.
 * 2. February 2027 as published by 20 January, on top of January, with no incidents yet.
 * Every rule checkPlan knows must hold over both months together; the script stops if one does not.
 *
 * This is a fixture builder, not Bloc's planner: it fills shifts greedily under the rules, nothing smarter.
 * Run from the repo root: node packages/domain/scripts/generate.ts
 */
import { writeFileSync } from "node:fs"
import { addDays, daysOf, interval, isWeekend, weekday } from "../src/calendar.ts"
import { checkPlan, staffOn, timeline } from "../src/check.ts"
import { CONTRACTS } from "../src/contracts.ts"
import { figures } from "../src/figures.ts"
import { leaveBookings } from "../src/leave.ts"
import type { Absence, AbsenceReason, Assignment, Incident, IsoDate, Plan, Shift, StaffMember } from "../src/types.ts"
import { ward } from "../src/ward.ts"

const OUT = new URL("../src/data/", import.meta.url)
const JAN = daysOf("2027-01")
const FEB = daysOf("2027-02")
const DAYS = [...JAN, ...FEB]
const HOLIDAYS = new Set(["2027-01-01", "2027-01-06"])
const PLAN_STREAK = 5
const COVER_STREAK = 6

const nurses = ward.staff.filter((s) => s.role === "nurse")
const people = new Map([...ward.staff, ...ward.agency].map((s) => [s.id, s]))
const idx = new Map(DAYS.map((d, i) => [d, i]))
const sundays = DAYS.filter((d) => weekday(d) === 6)

const assignments: Assignment[] = []
const absences: Absence[] = []
const isAbsent = (id: string, date: IsoDate) => absences.some((a) => a.staffId === id && a.date === date)

// Booked leave becomes absences on the days it covers.
for (const b of leaveBookings) {
  for (let d = b.from; d <= b.to; d = addDays(d, 1)) {
    if (idx.has(d)) absences.push({ staffId: b.staffId, date: d, reason: b.kind === "maternity" ? "maternity" : "annual-leave" })
  }
}

/** Sunday rotation: each ward nurse works every other Sunday at most, so 2 in 4 are always off (C-SUNDAYS). */
const sundayGroup = new Map<string, number>()
for (const group of [nurses.filter((n) => n.contract === "night-only"), nurses.filter((n) => n.contract === "rotating")])
  group.forEach((n, i) => sundayGroup.set(n.id, i % 2))

/** Hours a nurse should have worked by the end of a day: annual hours spread over the year's days not on leave. */
function due(p: StaffMember, d: number): number {
  const annual = CONTRACTS[p.contract].annualHours ?? 0
  let days = 0
  for (let i = 0; i <= d; i++) if (!isAbsent(p.id, DAYS[i] ?? "")) days++
  return (annual / 365) * days
}
const worked = (id: string, upTo: number) => assignments.filter((a) => a.staffId === id && (idx.get(a.date) ?? 0) <= upTo).length * 8

function mine(id: string) {
  return assignments
    .filter((a) => a.staffId === id)
    .map((a) => ({ a, ...interval(idx.get(a.date) ?? 0, a.shift) }))
    .sort((x, y) => x.start - y.start)
}

interface Limits {
  streak: number
  cover: boolean
  /** Hours a nurse may run ahead of their pace. */
  ahead: number
  /** Keep each nurse to their every-other-Sunday group. Without it, only the 2-in-4 rule applies. */
  alternate: boolean
}

/** Whether `p` can take `shift` on day `d` without breaking a rule, now or against shifts already planned later. */
function eligible(p: StaffMember, d: number, shift: Shift, lim: Limits): boolean {
  const date = DAYS[d] ?? ""
  if (p.role === "student") return false
  if (p.role === "nurse" && !CONTRACTS[p.contract].pattern.includes(shift)) return false
  if (p.role === "agency" && (ward.agencyBooked[p.id] ?? []).includes(date)) return false
  if (p.agency && !p.agency.nights && shift === "N") return false
  const r = p.flags.restriction
  if ((r === "mornings-only" && shift !== "M") || (r === "no-nights" && shift === "N")) return false
  if (isAbsent(p.id, date)) return false
  if (!lim.cover && p.preferences.daysOff.includes(date)) return false
  const work = mine(p.id)
  if (work.some((w) => w.a.date === date)) return false
  const { start, end } = interval(d, shift)
  const prev = work.filter((w) => w.end <= start).at(-1)
  const next = work.find((w) => w.start >= end)
  // 12 h rest either side, and never a day off so short it gives less than 36 h of rest (L-WEEKLY-REST).
  for (const gap of [prev ? start - prev.end : Infinity, next ? next.start - end : Infinity]) {
    if (gap < 12) return false
    if (gap >= 24 && gap < 36) return false
  }
  const days = new Set(work.map((w) => idx.get(w.a.date) ?? -1))
  let run = 1
  for (let i = d - 1; days.has(i); i--) run++
  for (let i = d + 1; days.has(i); i++) run++
  if (run > lim.streak) return false
  if (p.role === "nurse" && weekday(date) === 6) {
    const k = sundays.indexOf(date)
    if (lim.alternate && sundayGroup.get(p.id) !== k % 2) return false
    // Any 4 Sundays in a row that include this one may hold only 1 other worked Sunday.
    const other = sundays.map((s) => s !== date && days.has(idx.get(s) ?? -1))
    for (let s = Math.max(0, k - 3); s <= k; s++) if (other.slice(s, s + 4).filter(Boolean).length >= 2) return false
  }
  if (p.role === "nurse" && worked(p.id, d) + 8 > due(p, d) + lim.ahead) return false
  return true
}

/** Deterministic tie-break that changes by day, so the same nurses are not always first. */
const jitter = (id: string, d: number) => [...`${id}${d}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1009, 7)
const rank = (pool: StaffMember[], d: number) =>
  [...pool].sort((x, y) => due(y, d) - worked(y.id, d) - (due(x, d) - worked(x.id, d)) || jitter(x.id, d) - jitter(y.id, d))

const onShift = (d: number, shift: Shift) => staffOn(timeline({ month: "", days: DAYS, assignments, absences, demand: [] }), DAYS[d] ?? "", shift)

/** Fills a shift up to `want`, best ranked first. A new graduate waits for the first senior, then keeps their place in the queue (H-SENIOR-NEWGRAD). */
function fill(d: number, shift: Shift, want: number, pool: StaffMember[], lim: Limits, source: Assignment["source"]): void {
  const waiting: StaffMember[] = []
  const add = (p: StaffMember) => {
    if (onShift(d, shift).length >= want || !eligible(p, d, shift, lim)) return
    assignments.push({ staffId: p.id, date: DAYS[d] ?? "", shift, source })
  }
  for (const p of rank(pool, d)) {
    const seniors = onShift(d, shift).filter((id) => !people.get(id)?.flags.newGrad).length
    if (p.flags.newGrad && seniors === 0) {
      waiting.push(p)
      continue
    }
    add(p)
    if (!p.flags.newGrad && onShift(d, shift).includes(p.id)) waiting.splice(0).forEach(add)
  }
}

function publish(month: IsoDate[]): void {
  for (const date of month) {
    const d = idx.get(date) ?? 0
    for (const shift of ["N", "M", "T"] as const) {
      fill(d, shift, ward.targets[shift], nurses, { streak: PLAN_STREAK, cover: false, ahead: 8, alternate: true }, "plan")
      if (onShift(d, shift).length < ward.minimums[shift]) fill(d, shift, ward.minimums[shift], nurses, { streak: PLAN_STREAK + 1, cover: false, ahead: 40, alternate: false }, "plan")
      if (onShift(d, shift).length < ward.minimums[shift]) throw new Error(`Cannot staff ${shift} on ${date}: ${onShift(d, shift).length}`)
    }
    // Students on weekday placements, one on mornings and one on afternoons. They never count.
    if (!isWeekend(date) && !HOLIDAYS.has(date)) {
      assignments.push({ staffId: "s1", date, shift: "M", source: "plan" }, { staffId: "s2", date, shift: "T", source: "plan" })
    }
  }
}

/** January's incidents, as specs: the date moves forward to the nurse's next planned shift. */
type Spec = { kind: "sick-leave"; staffId: string; near: IsoDate; days: number } | { kind: "absence" | "training"; staffId: string; near: IsoDate }
const SPECS: Spec[] = [
  { kind: "absence", staffId: "n23", near: "2027-01-03" },
  { kind: "sick-leave", staffId: "n06", near: "2027-01-04", days: 4 },
  { kind: "training", staffId: "n11", near: "2027-01-05" },
  { kind: "absence", staffId: "n25", near: "2027-01-06" },
  { kind: "sick-leave", staffId: "n19", near: "2027-01-08", days: 17 },
  { kind: "absence", staffId: "n10", near: "2027-01-09" },
  { kind: "sick-leave", staffId: "n14", near: "2027-01-11", days: 2 },
  { kind: "sick-leave", staffId: "n27", near: "2027-01-13", days: 3 },
  { kind: "training", staffId: "n20", near: "2027-01-14" },
  { kind: "absence", staffId: "n15", near: "2027-01-16" },
  { kind: "sick-leave", staffId: "n24", near: "2027-01-18", days: 2 },
  { kind: "absence", staffId: "n12", near: "2027-01-21" },
  { kind: "sick-leave", staffId: "n09", near: "2027-01-26", days: 3 },
  { kind: "absence", staffId: "n28", near: "2027-01-29" },
]

/** Takes a nurse off the given days, then covers each lost shift below target, as cover policy says: ward volunteers, then the agency below the minimum. */
function handle(spec: Spec, n: number): Incident {
  let start = spec.near
  while (!assignments.some((a) => a.staffId === spec.staffId && a.date === start)) start = addDays(start, 1)
  const span = spec.kind === "sick-leave" ? spec.days : 1
  const reason: AbsenceReason = spec.kind
  const lost: { d: number; shift: Shift }[] = []
  for (let i = 0; i < span; i++) {
    const date = addDays(start, i)
    if (!idx.has(date) || !JAN.includes(date)) break
    absences.push({ staffId: spec.staffId, date, reason })
    for (let k = assignments.length - 1; k >= 0; k--) {
      const a = assignments[k]
      if (a && a.staffId === spec.staffId && a.date === date) {
        lost.push({ d: idx.get(date) ?? 0, shift: a.shift })
        assignments.splice(k, 1)
      }
    }
  }
  const volunteers = nurses.filter((p) => p.preferences.openToExtraShifts && !p.flags.newGrad && p.id !== spec.staffId)
  for (const { d, shift } of lost) {
    fill(d, shift, ward.targets[shift], volunteers, { streak: COVER_STREAK, cover: true, ahead: 24, alternate: false }, "cover")
    if (onShift(d, shift).length < ward.minimums[shift]) fill(d, shift, ward.minimums[shift], ward.agency, { streak: COVER_STREAK, cover: true, ahead: 0, alternate: false }, "cover")
  }
  const id = `inc-${String(n + 1).padStart(2, "0")}`
  if (spec.kind === "sick-leave") return { id, kind: "sick-leave", staffId: spec.staffId, from: start, to: addDays(start, span - 1) }
  return { id, kind: spec.kind, staffId: spec.staffId, date: start }
}

const planOf = (month: string, days: IsoDate[]): Plan => ({
  month,
  days,
  assignments: assignments.filter((a) => days.includes(a.date)),
  absences: absences.filter((a) => days.includes(a.date)),
  demand: [],
})

publish(JAN)
const incidents = SPECS.map(handle)
publish(FEB)

const january = planOf("2027-01", JAN)
const february = planOf("2027-02", FEB)
const broken = checkPlan(timeline(january, february))
if (broken.length > 0) {
  console.error(broken.slice(0, 20))
  throw new Error(`${broken.length} rule breaks`)
}

const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`
writeFileSync(new URL("plan-2027-01.json", OUT), json(january))
writeFileSync(new URL("plan-2027-02.json", OUT), json(february))
writeFileSync(new URL("incidents-2027-01.json", OUT), json(incidents))

console.log("January figures", figures(january))
console.log("February figures", figures(february, [january]))
console.log("Incidents", incidents.length, incidents.map((i) => `${i.kind}:${"staffId" in i ? i.staffId : ""}`).join(" "))
