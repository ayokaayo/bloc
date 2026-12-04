import incidents from "./data/incidents-2027-01.json" with { type: "json" }
import data from "./data/plan-2027-01.json" with { type: "json" }
import type { Incident, Plan } from "./types.ts"

/**
 * The January 2027 plan as it stands on the morning of the 12th: the published plan, with the incidents of
 * the first eleven days recorded as absences and covered by extra shifts (source "cover"). Every shift is at or
 * above its minimum and no hard rule is broken.
 * Fixed data. It was produced once by a draft planner kept out of this repo until research decides how
 * planning and re-planning should work.
 */
export const basePlan: Plan = data as Plan

/** What happened from 1 to 11 January, already handled in basePlan. */
export const incidentLog: Incident[] = incidents as Incident[]
