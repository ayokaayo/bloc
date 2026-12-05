import type { Flow } from "./Panel.tsx"
import { OPTIONS } from "./options.ts"

/** This supporting preview follows just the first scenario's recommended nurse. */
export const PREVIEW_NURSE = "n13"
export type NurseRequestState = "none" | "pending" | "accepted" | "closed" | "assigned"

export function nurseRequestState(flow: Flow): NurseRequestState {
  if (flow.withdrawn) return "none"
  if (flow.chosen === PREVIEW_NURSE) {
    if (flow.outcome === "covered") return "assigned"
    if (!flow.outcome && flow.answer === "yes") return "accepted"
    if (!flow.outcome && flow.asked) return "pending"
  }
  // The demo groups declines and timeouts together, so do not claim a particular answer here.
  return flow.declined.includes(PREVIEW_NURSE) ? "closed" : "none"
}

/** A nurse's response changes the request only. Apply remains the manager's action. */
export function answerNurseRequest(flow: Flow, answer: "yes" | "no"): Flow {
  if (nurseRequestState(flow) !== "pending") return flow
  if (answer === "yes") return { ...flow, answer: "yes", step: "overview" }
  const declined = [...flow.declined, PREVIEW_NURSE]
  const next = OPTIONS.find((o) => !declined.includes(o.id))!
  return { ...flow, asked: false, answer: undefined, declined, chosen: next.id, step: "options" }
}
