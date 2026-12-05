import {
  figures,
  gapsAt,
  history,
  publishedPlan,
  SHIFT_TIME,
  ward,
  weekday,
  type AbsenceReason,
  type Figures,
  type Gap,
  type IsoDate,
  type Moment,
  type Plan,
  type Shift,
  type StaffMember,
} from "@bloc/domain"

/**
 * The plan versions the workspace moves through, built from the published February plan with the domain's own
 * functions: an incident removes a shift, a cover adds one. Figures and gaps are always computed, never typed in.
 */

export const people = new Map<string, StaffMember>([...ward.staff, ...ward.agency].map((s) => [s.id, s]))
export const person = (id: string): StaffMember => {
  const p = people.get(id)
  if (!p) throw new Error(`Unknown staff member ${id}`)
  return p
}

/** First and second name: the roster shows people the way the ward calls them. */
export const shortName = (s: StaffMember) => s.name.split(" ").slice(0, 2).join(" ")
export const firstName = (s: StaffMember) => s.name.split(" ")[0] ?? s.name
export const portrait = (id: string) => `/portraits/${id}.jpg`

export const SHIFT_NAME: Record<Shift, string> = { M: "Morning", T: "Afternoon", N: "Night" }
const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const hh = (h: number) => `${String(Math.floor(h) % 24).padStart(2, "0")}:00`
export const shiftHours = (s: Shift) => `${hh(SHIFT_TIME[s].start)} to ${hh(SHIFT_TIME[s].start + SHIFT_TIME[s].hours)}`
/** Wed 10 Feb */
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
export const dayLabel = (d: IsoDate) => `${DAY[weekday(d)]} ${Number(d.slice(8))} ${MONTH[Number(d.slice(5, 7)) - 1]}`

/** The demo's clock: the manager opens Bloc at 06:40 on Wednesday 10 February. Gaps are judged from the hour. */
export const NOW: Moment = { date: "2027-02-10", hour: 6 }
export const NOW_LABEL = "06:40"

export interface IncidentInput {
  staffId: string
  date: IsoDate
  shift: Shift
  reason: AbsenceReason
}

/** The plan once a nurse cannot work a shift: their shift comes off and the absence is recorded, with no diagnosis. */
export function withAbsence(plan: Plan, i: IncidentInput): Plan {
  return {
    ...plan,
    assignments: plan.assignments.filter((a) => !(a.staffId === i.staffId && a.date === i.date && a.shift === i.shift)),
    absences: [...plan.absences, { staffId: i.staffId, date: i.date, reason: i.reason }],
  }
}

/** The plan with a cover applied: a nurse added to a shift, or moved to it from another of the same day. */
export function withCover(plan: Plan, staffId: string, date: IsoDate, shift: Shift, from?: Shift): Plan {
  const kept = from ? plan.assignments.filter((a) => !(a.staffId === staffId && a.date === date && a.shift === from)) : plan.assignments
  // A move is not an extra shift: the nurse works the same hours, so it keeps the plan's source.
  return { ...plan, assignments: [...kept, { staffId, date, shift, source: from ? "plan" : "cover" }] }
}

export const figuresOf = (plan: Plan): Figures => figures(plan, history)
export const gapsOf = (plan: Plan): Gap[] => gapsAt(plan, publishedPlan, NOW, history)
/** The gaps a change opened: open now, and not already open in the plan as published. */
export function newGaps(plan: Plan): Gap[] {
  const before = gapsOf(publishedPlan)
  return gapsOf(plan).filter((g) => !before.some((b) => b.date === g.date && b.shift === g.shift))
}
export const ruleCount = (f: Figures) => Object.values(f.ruleBreaks).reduce((a, b) => a + b, 0)

export const staffedOn = (plan: Plan, date: IsoDate, shift: Shift) =>
  new Set(plan.assignments.filter((a) => a.date === date && a.shift === shift && people.get(a.staffId)?.role !== "student").map((a) => a.staffId)).size

export { publishedPlan }
