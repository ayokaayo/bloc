/** Shift codes as the ward uses them: Morning (Matí), Afternoon (Tarda), Night (Nit). Each is 8h. */
export type Shift = "M" | "T" | "N"
export const SHIFTS: readonly Shift[] = ["M", "T", "N"]

/** An ISO date, such as 2027-01-14. */
export type IsoDate = string

/** nurse: a ward nurse who counts towards minimums. student: never counts. agency: outside cover for gaps. */
export type Role = "nurse" | "student" | "agency"

export type ContractId = "rotating" | "night-only" | "agency" | "student"

export interface Contract {
  id: ContractId
  label: string
  /** The shifts of the usual pattern. */
  pattern: readonly Shift[]
  /** Annual working hours, where the ward tracks them. */
  annualHours?: number
}

/**
 * A work restriction set by occupational health (rule L-PREGNANCY, L-NIGHT-HEALTH). The plan checks the
 * restriction, never its reason. mornings-only: no work after 22:00, so no afternoons (to 23:00) or nights.
 */
export type Restriction = "no-nights" | "mornings-only"

export interface StaffFlags {
  restriction?: Restriction
  /** Needs a senior nurse on the same shift. */
  newGrad?: boolean
  /** Happy to work more weekends than the 1 in 2 rotation. */
  weekendVolunteer?: boolean
}

export type LanguageCode = "ca" | "es" | "eu" | "en" | "tl" | "fr" | "it" | "ro" | "ar"

/** Background facts about a person. */
export interface StaffProfile {
  /** The nurse's home specialty, such as Surgical or ICU. For agency nurses, their usual field. */
  specialty: string
  /** Years working as a nurse. */
  yearsExperience: number
  languages: LanguageCode[]
}

/**
 * What the ward needs to know about an agency nurse, in place of the hours, weekends and extra shifts that only
 * mean something for its own staff. Rates and response times are illustrative, not market data.
 */
export interface AgencyTerms {
  /** What the agency charges per hour, in euros. */
  hourlyRate: number
  /** How long they usually take to confirm a request, in minutes. A Now request waits 15. */
  confirmsInMinutes: number
  /** Shifts worked on this ward in the last 12 months: how well they know it. */
  shiftsOnWard: number
  /** Whether they take night shifts. Some agency nurses work days only. */
  nights: boolean
}

export interface StaffMember {
  id: string
  name: string
  role: Role
  contract: ContractId
  flags: StaffFlags
  profile: StaffProfile
  /** Soft wishes the plan tries to honour. */
  preferences: {
    daysOff: IsoDate[]
    preferredShift?: Shift
    /** Happy to be called for an extra shift on a day off. */
    openToExtraShifts: boolean
  }
  /** Agency nurses only. */
  agency?: AgencyTerms
}

export interface Ward {
  id: string
  name: string
  beds: number
  /** Ward nurses and students. */
  staff: StaffMember[]
  /** The agency nurses the hospital can book: a short, finite list, so outside cover can run out. */
  agency: StaffMember[]
  /** Days each agency nurse is already booked by another client. */
  agencyBooked: Record<string, IsoDate[]>
  /** Floor per shift. */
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

export type AbsenceReason = "sick-leave" | "absence" | "training" | "annual-leave" | "maternity"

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

/**
 * Something that disrupts the plan. Only the shape: how incidents are handled waits for research.
 * No diagnosis or family detail is stored: what matters to the plan is who is away, and when.
 */
export type Incident =
  | { id: string; kind: "sick-leave"; staffId: string; from: IsoDate; to: IsoDate }
  | { id: string; kind: "absence"; staffId: string; date: IsoDate }
  | { id: string; kind: "training"; staffId: string; date: IsoDate }
  | { id: string; kind: "demand-change"; date: IsoDate; shift: Shift; minimum: number }
