import { checkPlan, history, minimumFor, SHIFTS, staffOn, timeline, ward, type IsoDate, type Plan, type Shift } from "@bloc/domain"
import type { FigureKey } from "./glyphs.tsx"

/** A shift on a day, such as 2027-02-10:T. */
export type ShiftKey = `${IsoDate}:${Shift}`

/**
 * The shifts behind each of the month's figures, so a figure can light up its dates on the roster. Counted the
 * same way as figures() in the domain, so the highlighted shifts always add up to the number in the box.
 */
export function figureShifts(plan: Plan): Record<FigureKey, Set<ShiftKey>> {
  const t = timeline(...history, plan)
  const out: Record<FigureKey, Set<ShiftKey>> = {
    belowMinimum: new Set(),
    noSpare: new Set(),
    belowTarget: new Set(),
    rules: new Set(),
    extra: new Set(),
    agency: new Set(),
  }
  for (const date of plan.days) {
    for (const shift of SHIFTS) {
      const k: ShiftKey = `${date}:${shift}`
      const n = staffOn(t, date, shift).length
      const min = minimumFor(t, date, shift)
      if (n < min) out.belowMinimum.add(k)
      else if (n === min) out.noSpare.add(k)
      if (n < ward.targets[shift]) out.belowTarget.add(k)
    }
  }
  const days = new Set(plan.days)
  for (const v of checkPlan(t)) {
    if (!days.has(v.date) || v.rule === "H-MIN-STAFF") continue
    for (const shift of v.shift ? [v.shift] : SHIFTS) out.rules.add(`${v.date}:${shift}`)
  }
  const wardIds = new Set(ward.staff.map((s) => s.id))
  for (const a of plan.assignments) {
    if (a.source !== "cover") continue
    out[wardIds.has(a.staffId) ? "extra" : "agency"].add(`${a.date}:${a.shift}`)
  }
  return out
}
