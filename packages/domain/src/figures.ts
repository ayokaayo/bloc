import { checkPlan, minimumFor, staffOn, timeline } from "./check.ts"
import type { Plan, Ward } from "./types.ts"
import { SHIFTS } from "./types.ts"
import { ward as defaultWard } from "./ward.ts"

/**
 * A plan's headline figures, the same for any version of it: published, after an incident, or after a cover
 * choice. Comparing two versions shows the effect of a change on the month. Arithmetic only, never a forecast.
 */
export interface Figures {
  /** Shifts below their minimum. */
  belowMinimum: number
  /** Shifts exactly at their minimum: no spare nurse left. */
  noSpare: number
  /** Shifts below the target the plan aims for. */
  belowTarget: number
  /** Rules broken in the plan's days, other than minimums, by rule ID. */
  ruleBreaks: Record<string, number>
  /** Shifts added as cover by ward nurses. */
  extraShifts: number
  /** Shifts covered from outside the ward: float pool or agency. */
  outsideShifts: number
}

/** Figures for `plan`. Pass the months before it as `history` so rules that span a month end are judged. */
export function figures(plan: Plan, history: Plan[] = [], w: Ward = defaultWard): Figures {
  const t = timeline(...history, plan)
  const days = new Set(plan.days)
  const out: Figures = { belowMinimum: 0, noSpare: 0, belowTarget: 0, ruleBreaks: {}, extraShifts: 0, outsideShifts: 0 }
  for (const date of plan.days) {
    for (const shift of SHIFTS) {
      const n = staffOn(t, date, shift, w).length
      const min = minimumFor(t, date, shift, w)
      if (n < min) out.belowMinimum++
      else if (n === min) out.noSpare++
      if (n < w.targets[shift]) out.belowTarget++
    }
  }
  for (const v of checkPlan(t, w)) {
    if (!days.has(v.date) || v.rule === "H-MIN-STAFF") continue
    out.ruleBreaks[v.rule] = (out.ruleBreaks[v.rule] ?? 0) + 1
  }
  const ward = new Set(w.staff.map((s) => s.id))
  for (const a of plan.assignments) {
    if (a.source !== "cover") continue
    if (ward.has(a.staffId)) out.extraShifts++
    else out.outsideShifts++
  }
  return out
}
