import { addDays } from "./calendar.ts"
import type { Absence, AbsenceReason, Assignment, Incident, IsoDate, Plan } from "./types.ts"

/** The plan after an incident, and the assignments it took out. The plan passed in is not changed. */
export function applyIncident(plan: Plan, incident: Incident): { plan: Plan; removed: Assignment[] } {
  if (incident.kind === "demand-change") {
    const demand = [...plan.demand.filter((d) => !(d.date === incident.date && d.shift === incident.shift)), { date: incident.date, shift: incident.shift, minimum: incident.minimum }]
    return { plan: { ...plan, demand }, removed: [] }
  }
  const dates: IsoDate[] = []
  const from = incident.kind === "sick-leave" ? incident.from : incident.date
  const to = incident.kind === "sick-leave" ? incident.to : incident.date
  for (let d = from; d <= to; d = addDays(d, 1)) if (plan.days.includes(d)) dates.push(d)
  const reason: AbsenceReason = incident.kind
  const absences: Absence[] = dates.map((date) => ({ staffId: incident.staffId, date, reason }))
  const hit = (a: Assignment) => a.staffId === incident.staffId && dates.includes(a.date)
  return {
    plan: { ...plan, assignments: plan.assignments.filter((a) => !hit(a)), absences: [...plan.absences, ...absences] },
    removed: plan.assignments.filter(hit),
  }
}
