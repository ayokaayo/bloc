import { addDays } from "./calendar.ts"
import { VACATION_DAYS } from "./contracts.ts"
import type { IsoDate, Plan, StaffMember } from "./types.ts"
import { ward } from "./ward.ts"

/** Leave booked ahead for 2027. Sick leave is not booked: it comes from incidents, in the plan's absences. */
export interface LeaveBooking {
  staffId: string
  kind: "vacation" | "maternity"
  from: IsoDate
  to: IsoDate
}

const d = (n: number, from: IsoDate) => addDays(from, n)

/**
 * Lucía (n03) is on 20 weeks of birth leave from 1 January, taken as one block (ET art. 48.4, as amended by
 * RDL 42/2026; rule L-BIRTH-20W). Biel (n22) asked for a week of vacation from 15 February, outside the summer
 * period by his own choice, so his entitlement stays at 30 days (rule C-VACATION). Every other ward nurse has a
 * summer block booked, staggered so the ward is never emptied, and some a week at Christmas.
 */
export const leaveBookings: LeaveBooking[] = [
  { staffId: "n03", kind: "maternity", from: "2027-01-01", to: d(20 * 7 - 1, "2027-01-01") },
  { staffId: "n22", kind: "vacation", from: "2027-02-15", to: "2027-02-21" },
  ...ward.staff
    .filter((s) => s.role === "nurse" && s.id !== "n03")
    .flatMap((s, i): LeaveBooking[] => {
      const summer = d((i * 7) % 84, "2027-06-14")
      const long = i % 3 === 0 ? 20 : 14
      return [
        { staffId: s.id, kind: "vacation", from: summer, to: d(long, summer) },
        ...(i % 4 === 1 ? [{ staffId: s.id, kind: "vacation" as const, from: "2027-12-24", to: "2027-12-30" }] : []),
      ]
    }),
]

const daysBetween = (from: IsoDate, to: IsoDate) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1

export interface LeaveStatus {
  /** Leave on the given day, if any, and its last day. */
  current?: { kind: "vacation" | "maternity" | "sick"; until: IsoDate }
  vacation: { entitlement: number; taken: number; booked: number; remaining: number }
}

/**
 * A person's leave on a day of 2027: what they are on now, and their vacation balance. Sick leave shows only as
 * "on leave": no count of sick days is kept, since it must never weigh on cover or fairness (F-NO-SICK-PENALTY).
 */
export function leaveStatus(plan: Plan, person: StaffMember, date: IsoDate): LeaveStatus {
  const mine = leaveBookings.filter((b) => b.staffId === person.id)
  const vacations = mine.filter((b) => b.kind === "vacation")
  const taken = vacations.reduce((n, b) => n + (b.from >= date ? 0 : daysBetween(b.from, b.to < date ? b.to : addDays(date, -1))), 0)
  const total = vacations.reduce((n, b) => n + daysBetween(b.from, b.to), 0)
  const sick = plan.absences.filter((a) => a.staffId === person.id && a.reason === "sick-leave").map((a) => a.date).sort()
  const booking = mine.find((b) => b.from <= date && date <= b.to)
  let current: LeaveStatus["current"]
  if (booking) current = { kind: booking.kind, until: booking.to }
  else if (sick.includes(date)) {
    let until = date
    while (sick.includes(addDays(until, 1))) until = addDays(until, 1)
    current = { kind: "sick", until }
  }
  return {
    ...(current ? { current } : {}),
    vacation: { entitlement: VACATION_DAYS, taken, booked: total - taken, remaining: VACATION_DAYS - total },
  }
}
