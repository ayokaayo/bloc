/** Shift codes as the ward uses them: Morning (Matí), Afternoon (Tarda), Night (Nit). */
export type Shift = "M" | "T" | "N"
export const SHIFTS: readonly Shift[] = ["M", "T", "N"]

/** An ISO date, such as 2027-01-14. */
export type IsoDate = string

export type Role = "nurse" | "student" | "float" | "agency"

export type ContractId = "rotating" | "night-only" | "float" | "agency" | "student"

export interface Contract {
  id: ContractId
  label: string
  /** The shifts of the nurse's usual pattern. Working another shift is allowed only as cover, with a soft warning. */
  pattern: readonly Shift[]
  /** Annual working hours. Undefined where the ward does not track them (float pool, agency, students). */
  annualHours?: number
}

export interface StaffFlags {
  /** No night shifts, ever (hard). */
  pregnant?: boolean
  /** Needs a senior nurse on the same shift (hard). */
  newGrad?: boolean
  /** Happy to work more weekends than the 1 in 2 rotation. */
  weekendVolunteer?: boolean
}

export interface StaffMember {
  id: string
  name: string
  role: Role
  contract: ContractId
  flags: StaffFlags
  /** Soft wishes the plan tries to honour. */
  preferences: { daysOff: IsoDate[]; preferredShift?: Shift }
}

export interface Ward {
  id: string
  name: string
  beds: number
  /** Ward nurses and students. */
  staff: StaffMember[]
  /** The hospital-wide float pool, shared with other wards. */
  floatPool: StaffMember[]
  /** Float nurses' days already taken by other wards. */
  floatUnavailable: Record<string, IsoDate[]>
  /** Hard floor per shift. */
  minimums: Record<Shift, number>
  /** What the base plan staffs to when hours allow. */
  targets: Record<Shift, number>
}

export interface Assignment {
  staffId: string
  date: IsoDate
  shift: Shift
  /** plan: the published base plan. cover: added while handling an incident. */
  source: "plan" | "cover"
}

export type AbsenceReason = "sick-leave" | "absence" | "training" | "annual-leave"

export interface Absence {
  staffId: string
  date: IsoDate
  reason: AbsenceReason
}

/** A change to one shift's minimum on one day, such as extra beds opened. */
export interface DemandOverride {
  date: IsoDate
  shift: Shift
  minimum: number
}

export interface Plan {
  /** The planned month, such as 2027-01. */
  month: string
  days: IsoDate[]
  assignments: Assignment[]
  absences: Absence[]
  demand: DemandOverride[]
}

export type Incident =
  | { id: string; kind: "sick-leave"; staffId: string; from: IsoDate; to: IsoDate; note?: string }
  | { id: string; kind: "absence"; staffId: string; date: IsoDate; note?: string }
  | { id: string; kind: "training"; staffId: string; date: IsoDate; note?: string }
  | { id: string; kind: "demand-change"; date: IsoDate; shift: Shift; minimum: number; note?: string }

export type RuleId =
  | "below-minimum"
  | "one-shift-per-day"
  | "unavailable"
  | "rest-12h"
  | "weekly-rest-36h"
  | "consecutive-nights"
  | "pregnant-no-nights"
  | "new-grad-unsupervised"
  | "annual-hours"
  | "outside-pattern"
  | "hours-over-target"
  | "weekend-fairness"
  | "request-ignored"
  | "external-cost"

export interface Violation {
  rule: RuleId
  severity: "hard" | "soft"
  message: string
  staffId?: string
  date?: IsoDate
  shift?: Shift
}

export interface CheckResult {
  hard: Violation[]
  soft: Violation[]
  /** Counting nurses against the minimum, per day and shift. */
  coverage: { date: IsoDate; shift: Shift; staffed: number; minimum: number }[]
}

export type CoverKind = "extra-shift" | "move" | "float" | "agency"

export interface CoverOption {
  kind: CoverKind
  staffId: string
  date: IsoDate
  shift: Shift
  /** For a move: the shift the nurse leaves. */
  fromShift?: Shift
  /** No hard violation is added by this option. */
  safe: boolean
  /** Hard violations this option adds to the plan. */
  hard: Violation[]
  /** Soft warnings this option adds to the plan. */
  soft: Violation[]
  /** Lower is better. */
  score: number
  /** The plan with this option applied. */
  plan: Plan
}
