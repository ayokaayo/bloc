import { history, minimumFor, SHIFTS, timeline, ward, type AbsenceReason, type IsoDate, type Plan, type StaffMember } from "@bloc/domain"
import type { RosterGridProps } from "@dna/web"
import { people, shortName, staffedOn } from "./model.ts"

type Cell = NonNullable<RosterGridProps["rows"][number]["cells"][number]>
type Row = RosterGridProps["rows"][number]

/** Leave and absences, by the code a Spanish ward roster uses, in English words. */
const ABSENCE: Record<AbsenceReason, { code: string; label: string; kind: "leave" | "training" }> = {
  "annual-leave": { code: "V", label: "Vacation", kind: "leave" },
  maternity: { code: "P", label: "Birth leave", kind: "leave" },
  "sick-leave": { code: "B", label: "Sick leave", kind: "leave" },
  absence: { code: "A", label: "Absence", kind: "leave" },
  training: { code: "F", label: "Training", kind: "training" },
}

export const LEGEND: RosterGridProps["legend"] = [
  { code: "M", label: "Morning" },
  { code: "T", label: "Afternoon" },
  { code: "N", label: "Night", kind: "night" },
  { code: "V", label: "Vacation", kind: "leave" },
  { code: "P", label: "Birth leave", kind: "leave" },
  { code: "A", label: "Absence", kind: "leave" },
  { code: "F", label: "Training", kind: "training" },
]

const detail = (s: StaffMember): string => {
  if (s.role === "student") return "Student · not counted"
  if (s.role === "agency") return "Agency"
  if (s.flags.newGrad) return "New graduate"
  if (s.flags.restriction === "mornings-only") return "Mornings only"
  return s.contract === "night-only" ? "Nights" : "Rotating"
}

export interface Marks {
  /** Cells to draw as an uncovered gap, by "staffId:date". */
  gaps?: Map<string, string>
  /** Cells changed by a re-plan, by "staffId:date". */
  changed?: Map<string, string>
}

const key = (id: string, date: IsoDate) => `${id}:${date}`

/** The month as RosterGrid rows: ward staff in the ward's order, then any agency nurse the plan now uses. */
export function rosterRows(plan: Plan, marks: Marks = {}): Row[] {
  const shift = new Map(plan.assignments.map((a) => [key(a.staffId, a.date), a]))
  const away = new Map(plan.absences.map((a) => [key(a.staffId, a.date), a.reason]))
  const agencyUsed = new Set(plan.assignments.filter((a) => people.get(a.staffId)?.role === "agency").map((a) => a.staffId))
  const staff = [...ward.staff, ...ward.agency.filter((a) => agencyUsed.has(a.id))]
  return staff.map((s) => ({
    id: s.id,
    name: shortName(s),
    detail: detail(s),
    cells: plan.days.map((d): Cell | null => {
      const k = key(s.id, d)
      const a = shift.get(k)
      const reason = away.get(k)
      const gap = marks.gaps?.get(k)
      const changed = marks.changed?.get(k)
      if (a) return { code: a.shift, kind: a.shift === "N" ? "night" : "day", ...(changed ? { state: "changed" as const, note: changed } : {}) }
      if (reason) {
        const r = ABSENCE[reason]
        return { code: r.code, kind: r.kind, ...(gap ? { state: "gap" as const, note: gap } : { note: r.label }) }
      }
      return null
    }),
  }))
}

/** Counted nurses per shift against each day's minimum; DNA marks a day short of people. */
export function coverage(plan: Plan): RosterGridProps["coverage"] {
  const t = timeline(...history, plan)
  return SHIFTS.map((s) => ({
    id: s,
    label: s === "M" ? "Morning" : s === "T" ? "Afternoon" : "Night",
    required: plan.days.map((d) => minimumFor(t, d, s)),
    assigned: plan.days.map((d) => staffedOn(plan, d, s)),
  }))
}
