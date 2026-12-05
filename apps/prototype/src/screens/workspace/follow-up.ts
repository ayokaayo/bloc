import { applyExtraCover, history, type CoverShift, type Plan } from "@bloc/domain"
import { newGaps, person, shortName, dayLabel, SHIFT_NAME } from "./model.ts"

export type FollowUpPhase = "options" | "ask" | "waiting" | "review" | "covered" | "left"
export interface FollowUp {
  gap: CoverShift
  phase: FollowUpPhase
  staffId: string | undefined
  declined: string[]
  log: string[]
  version: number | undefined
}
// Follow-ups happen after the first morning decision. Remaining-hours sourcing is outside this slice.
export const canOfferWholeShift = (gap: CoverShift) => gap.date > "2027-02-10" || (gap.date === "2027-02-10" && gap.shift !== "M")
export const responseHours = (gap: CoverShift) => gap.date === "2027-02-10" ? 2 : 12
export const gapKey = (gap: CoverShift) => `${gap.date}:${gap.shift}`
export const gapLabel = (gap: CoverShift) => `${SHIFT_NAME[gap.shift]}, ${dayLabel(gap.date)}`
export const followUpFor = (items: FollowUp[], gap: CoverShift) => items.find(d => gapKey(d.gap) === gapKey(gap))
export const settled = (d: FollowUp) => d.phase === "covered" || d.phase === "left"
export const pending = (items: FollowUp[]) => items.find(d => d.phase === "waiting" || d.phase === "review")
export const startFollowUp = (gap: CoverShift, previouslyLeft = false): FollowUp => ({ gap, phase: previouslyLeft ? "left" : "options", staffId: undefined, declined: [], log: previouslyLeft ? ["Left open at 08:16 at minimum staffing. No reason required for a margin gap."] : [], version: undefined })

/** Applied records are immutable. Rebuilding the plan retains every confirmed assignment. */
export function applyFollowUps(base: Plan, items: FollowUp[]): Plan {
  return items.reduce((plan, d) => d.phase === "covered" && d.staffId ? {
    ...plan, assignments: [...plan.assignments, { staffId: d.staffId, ...d.gap, source: "cover" as const }],
  } : plan, base)
}

export type FollowUpAction =
  | { type: "select"; staffId: string }
  | { type: "send" }
  | { type: "yes" }
  | { type: "no" | "timeout" | "withdraw" }
  | { type: "apply"; version: number }
  | { type: "leave" }
  | { type: "reopen" }
  | { type: "back" }

/** Request answers never mutate the plan. Apply rechecks the selected nurse against all prior covers. */
export function transitionFollowUp(d: FollowUp, action: FollowUpAction, plan: Plan): FollowUp {
  const nurse = d.staffId ? shortName(person(d.staffId)) : "Nurse"
  const note = (text: string) => [...d.log, text]
  if (action.type === "select" && d.phase === "options" && canOfferWholeShift(d.gap) && !d.declined.includes(action.staffId)) return { ...d, staffId: action.staffId, phase: "ask" }
  if (action.type === "back" && d.phase === "ask") return { ...d, phase: "options", staffId: undefined }
  if (action.type === "send" && d.phase === "ask" && d.staffId && canOfferWholeShift(d.gap) && applyExtraCover(plan, d.gap, d.staffId, history))
    return { ...d, phase: "waiting", log: note(`${nurse} asked for ${gapLabel(d.gap)}; ${responseHours(d.gap)}-hour response window.`) }
  if (action.type === "yes" && d.phase === "waiting") return { ...d, phase: "review", log: note(`${nurse} agreed. Assignment still pending manager review.`) }
  if (["no", "timeout", "withdraw"].includes(action.type) && (d.phase === "waiting" || d.phase === "review"))
    return { ...d, phase: "options", staffId: undefined, declined: action.type === "withdraw" ? d.declined : [...d.declined, d.staffId!], log: note(action.type === "withdraw" ? "Request withdrawn; no assignment made." : action.type === "timeout" ? `${nurse} did not answer by the deadline; the request expired.` : `${nurse} declined; no reason required.`) }
  if (action.type === "apply" && d.phase === "review" && d.staffId) {
    if (!applyExtraCover(plan, d.gap, d.staffId, history))
      return { ...d, phase: "options", staffId: undefined, log: note("The plan changed: this cover no longer fits. Review the remaining options.") }
    return { ...d, phase: "covered", version: action.version, log: note(`${nurse} assigned to ${gapLabel(d.gap)}. Plan version ${action.version}; nurse and shift team notified. +8 h logged as hours still due.`) }
  }
  if (action.type === "leave" && d.phase === "options" && newGaps(plan).some(g => gapKey(g) === gapKey(d.gap) && g.kind === "margin"))
    return { ...d, phase: "left", staffId: undefined, log: note(`${gapLabel(d.gap)} deliberately left open at minimum staffing. No reason required for a margin gap.`) }
  if (action.type === "reopen" && d.phase === "left") return { ...d, phase: "options", log: note("Reopened to find cover.") }
  return d
}
