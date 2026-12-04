import incidents from "./data/incidents-2027-01.json" with { type: "json" }
import january from "./data/plan-2027-01.json" with { type: "json" }
import february from "./data/plan-2027-02.json" with { type: "json" }
import type { Incident, Plan } from "./types.ts"

/**
 * Fixed data, built by packages/domain/scripts/generate.ts. Run `pnpm --filter @bloc/domain generate` to
 * rebuild it; the script stops if any rule checkPlan knows is broken over the two months.
 */

/** January 2027 as it was worked: the published plan, its incidents as absences, and the cover found (source "cover"). */
export const januaryPlan: Plan = january as Plan

/** What happened in January, already handled in januaryPlan. No diagnoses or family details are kept. */
export const incidentLog: Incident[] = incidents as Incident[]

/**
 * February 2027 as published by 20 January: the baseline every change is compared against. Frozen, so a
 * re-plan always works on a copy and the published version stays as it was.
 */
export const publishedPlan: Plan = freeze(february as Plan)

function freeze(p: Plan): Plan {
  for (const list of [p.days, p.assignments, p.absences, p.demand] as object[][]) {
    list.forEach((x) => Object.freeze(x))
    Object.freeze(list)
  }
  return Object.freeze(p)
}

/** The plan the screens show: February as published, with nothing changed yet. */
export const basePlan: Plan = publishedPlan

/** The months before basePlan, for rules and counts that run across a month end. */
export const history: Plan[] = [januaryPlan]
