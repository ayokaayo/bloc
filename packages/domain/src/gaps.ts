import { interval } from "./calendar.ts"
import { minimumFor, staffOn, timeline } from "./check.ts"
import type { Moment } from "./status.ts"
import type { IsoDate, Plan, Shift, Ward } from "./types.ts"
import { SHIFTS } from "./types.ts"
import { ward as defaultWard } from "./ward.ts"

/**
 * What is wrong with a shift, from docs/model.md, measured against what the shift needs now:
 * - shortage: below its minimum (H-MIN-STAFF). Always a gap.
 * - fit: enough nurses, but a new graduate has no senior (H-SENIOR-NEWGRAD). Always a gap.
 * - margin: still at or above the minimum, but below target and with less spare than when published. An
 *   incident took a nurse, or raised the need. A gap the manager can cover or leave open.
 * A demand change moves a shift's minimum, and its target with it.
 * A shift published at its minimum is tight, not a gap: nothing has changed since it was planned.
 */
export type GapKind = "shortage" | "fit" | "margin"

/** When to act, not when the shift is. Most urgent first. */
export const PRIORITIES = ["now", "soon", "this-week", "later"] as const
export type Priority = (typeof PRIORITIES)[number]

export interface Gap {
  date: IsoDate
  shift: Shift
  kind: GapKind
  staffed: number
  minimum: number
  target: number
  /** Hours from now to the shift's start. Negative while it is under way. */
  hoursToStart: number
  priority: Priority
}

const HALF_DAY = 12
const DAYS_3 = 72

/** Priority comes from what is wrong and how soon the shift starts, never from the incident's type. */
export function priorityOf(kind: GapKind, hoursToStart: number): Priority {
  if (kind === "margin") return hoursToStart <= HALF_DAY ? "soon" : hoursToStart <= DAYS_3 ? "this-week" : "later"
  return hoursToStart <= HALF_DAY ? "now" : hoursToStart <= DAYS_3 ? "soon" : "this-week"
}


/**
 * The open gaps in `current` at a moment, against the plan as `published`: shifts not yet over, most urgent
 * first. `history` holds the months before, as for checkPlan.
 */
export function gapsAt(current: Plan, published: Plan, now: Moment, history: Plan[] = [], w: Ward = defaultWard): Gap[] {
  const t = timeline(...history, current)
  const before = timeline(...history, published)
  const people = new Map([...w.staff, ...w.agency].map((s) => [s.id, s]))
  const nowHour = current.days.indexOf(now.date) * 24 + now.hour
  const gaps: Gap[] = []
  current.days.forEach((date, d) => {
    for (const shift of SHIFTS) {
      const { start, end } = interval(d, shift)
      if (end <= nowHour) continue
      const on = staffOn(t, date, shift, w)
      const minimum = minimumFor(t, date, shift, w)
      const target = w.targets[shift] + minimum - w.minimums[shift]
      const spareWhenPublished = staffOn(before, date, shift, w).length - minimumFor(before, date, shift, w)
      const grads = on.filter((id) => people.get(id)?.flags.newGrad).length
      const seniors = on.filter((id) => { const p = people.get(id); return p !== undefined && !p.flags.newGrad && p.role !== "agency" }).length
      const kind: GapKind | undefined =
        on.length < minimum ? "shortage" : grads > 0 && seniors === 0 ? "fit" : on.length < target && on.length - minimum < spareWhenPublished ? "margin" : undefined
      if (!kind) continue
      const hoursToStart = start - nowHour
      gaps.push({ date, shift, kind, staffed: on.length, minimum, target, hoursToStart, priority: priorityOf(kind, hoursToStart) })
    }
  })
  return gaps.sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || a.hoursToStart - b.hoursToStart)
}
