import { interval } from "./calendar.ts"
import { minimumFor, staffOn, timeline } from "./check.ts"
import type { Moment } from "./status.ts"
import type { IsoDate, Plan, Shift, Ward } from "./types.ts"
import { SHIFTS } from "./types.ts"
import { ward as defaultWard } from "./ward.ts"

/**
 * What is wrong with a shift, from docs/model.md:
 * - shortage: below its minimum (H-MIN-STAFF). Always a gap.
 * - fit: enough nurses, but a new graduate has no senior (H-SENIOR-NEWGRAD). Always a gap.
 * - margin: still at or above the minimum, but below target and below what was published. An incident took
 *   the spare nurse. A gap the supervisor can restore or choose to monitor.
 * A shift published at its minimum is tight, not a gap: nothing has changed since it was planned.
 */
export type GapKind = "shortage" | "fit" | "margin"

/** P1 act now, P2 today, P3 this week, P4 monitor. */
export type Priority = "P1" | "P2" | "P3" | "P4"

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

const SOON = 12
const DAYS_3 = 72

/** Priority comes from what is wrong and how soon the shift starts, never from the incident's type. */
export function priorityOf(kind: GapKind, hoursToStart: number): Priority {
  if (kind === "margin") return hoursToStart <= SOON ? "P2" : hoursToStart <= DAYS_3 ? "P3" : "P4"
  return hoursToStart <= SOON ? "P1" : hoursToStart <= DAYS_3 ? "P2" : "P3"
}

const ORDER: Record<Priority, number> = { P1: 0, P2: 1, P3: 2, P4: 3 }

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
      const target = w.targets[shift]
      const grads = on.filter((id) => people.get(id)?.flags.newGrad).length
      const seniors = on.filter((id) => { const p = people.get(id); return p !== undefined && !p.flags.newGrad && p.role !== "agency" }).length
      const kind: GapKind | undefined =
        on.length < minimum ? "shortage" : grads > 0 && seniors === 0 ? "fit" : on.length < target && on.length < staffOn(before, date, shift, w).length ? "margin" : undefined
      if (!kind) continue
      const hoursToStart = start - nowHour
      gaps.push({ date, shift, kind, staffed: on.length, minimum, target, hoursToStart, priority: priorityOf(kind, hoursToStart) })
    }
  })
  return gaps.sort((a, b) => ORDER[a.priority] - ORDER[b.priority] || a.hoursToStart - b.hoursToStart)
}
