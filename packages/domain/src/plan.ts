import data from "./data/plan-2027-01.json" with { type: "json" }
import type { Plan } from "./types.ts"

/**
 * The published base plan for January 2027: every shift at or above its minimum, no hard rule broken.
 * Fixed data. It was produced once by a draft planner kept out of this repo until research decides how
 * planning and re-planning should work.
 */
export const basePlan: Plan = data as Plan
