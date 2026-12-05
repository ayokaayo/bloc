import type { CoverShift, IsoDate, Plan } from "@bloc/domain"
import type { Flow } from "./Panel.tsx"
import { applyOption, GAP, OPTIONS } from "./options.ts"
import { gapKey } from "./follow-up.ts"
import { withCover } from "./model.ts"

export interface CoverPreview {
  affectedId: string
  candidateId: string
  target: CoverShift
  dates: IsoDate[]
  after: Plan
  status: "Proposed cover" | "Waiting for an answer" | "Agreed · awaiting Apply"
}

/** A read-only view of one possible change. It never replaces the workspace's actual plan. */
export function coverPreview(flow: Flow, plan: Plan): CoverPreview | undefined {
  if (flow.view !== "roster" || flow.withdrawn) return undefined
  const chosen = OPTIONS.find(o => o.id === flow.chosen)!
  if (flow.activeFollowUp) {
    const d = flow.followUps.find(d => gapKey(d.gap) === flow.activeFollowUp)
    if (!d?.staffId || !["ask", "waiting", "review"].includes(d.phase)) return undefined
    const source = chosen?.gives ?? (chosen?.from ? { date: GAP.date, shift: chosen.from } : undefined)
    return {
      affectedId: flow.outcome === "covered" && source && gapKey(source) === gapKey(d.gap) ? chosen.staffId! : flow.draft.staffId,
      candidateId: d.staffId, target: d.gap, dates: [d.gap.date], after: withCover(plan, d.staffId, d.gap.date, d.gap.shift),
      status: d.phase === "waiting" ? "Waiting for an answer" : d.phase === "review" ? "Agreed · awaiting Apply" : "Proposed cover",
    }
  }
  if (flow.outcome || !chosen?.staffId || !(["options", "ask", "waiting", "recheck"].includes(flow.step) || (flow.step === "overview" && (flow.asked || flow.answer)))) return undefined
  return {
    affectedId: flow.draft.staffId, candidateId: chosen.staffId, target: GAP,
    dates: [...new Set([GAP.date, ...(chosen.gives ? [chosen.gives.date] : [])])].sort(),
    after: applyOption(plan, chosen),
    status: flow.answer ? "Agreed · awaiting Apply" : flow.asked ? "Waiting for an answer" : "Proposed cover",
  }
}
