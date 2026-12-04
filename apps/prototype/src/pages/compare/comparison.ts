export type Scenario = "accepted" | "changed" | "declined"

interface Step {
  event: string
  actor: string
  title: string
  description: string
  approval?: boolean
}

export interface Proposal {
  id: string
  name: string
  stance: string
  structure: string
  recommended?: boolean
  steps: Step[]
  strength: string
  cost: string
  situations: Record<Scenario, { title: string; description: string }>
}

/** A comparison of independent proposals, not an approved workflow or an implemented rules engine. */
export const proposals: Proposal[] = [
  {
    id: "codex",
    name: "Codex",
    stance: "Approve at the end",
    structure: "Three human moments: understand, resolve, confirm.",
    steps: [
      { event: "01 · Impact", actor: "Supervisor + system", title: "Understand the change", description: "Record the facts. See affected shifts, lost margin and uncertainty together." },
      { event: "02 · Response", actor: "Supervisor", title: "Choose and preview", description: "One response list, with consequences, consent and approval requirements." },
      { event: "03 · Commitment", actor: "Nurse / approver", title: "Secure agreement", description: "Track the answer, owner and deadline. A candidate is not yet a commitment." },
      { event: "04 · Commit", actor: "Supervisor + system", title: "Recheck, then Apply", description: "Revalidate against the current roster. The supervisor confirms the exact change.", approval: true },
    ],
    strength: "Clear authority at the final decision; fewer rules for automatic application.",
    cost: "The supervisor must return after agreement to apply the change.",
    situations: {
      accepted: { title: "Ready for the supervisor", description: "The agreement is recorded. Recheck the live plan and ask the supervisor to Apply." },
      changed: { title: "Block the stale proposal", description: "Return to the response list. Renew agreement if the shift or compensation changes." },
      declined: { title: "Choose the next response", description: "Return to the same issue panel. Keep its owner and deadline; record the declined offer." },
    },
  },
  {
    id: "claude",
    name: "Claude",
    stance: "Authorise before asking",
    structure: "Two system loops: sense changes, resolve staffing needs.",
    steps: [
      { event: "01 · Impact", actor: "System", title: "Sense and reassess", description: "A fact changes. Reassess the month and update the queue of staffing needs." },
      { event: "02 · Response", actor: "Supervisor", title: "Authorise and ask", description: "Approve the exact change, compensation and required reasons before sending.", approval: true },
      { event: "03 · Commitment", actor: "Nurse / approver", title: "Wait for the answer", description: "Use one request mechanism for nurses, coordinators and management." },
      { event: "04 · Commit", actor: "System", title: "Recheck and auto-apply", description: "Apply an accepted offer only within its authorisation. Material changes return to the supervisor." },
    ],
    strength: "One fewer supervisor interruption after an accepted, unchanged offer.",
    cost: "Needs precise pre-authorisation, cancellation handling and rules for material changes.",
    situations: {
      accepted: { title: "Apply within prior authority", description: "Recheck the accepted change. Apply automatically only if its authorised terms still hold." },
      changed: { title: "Return material changes", description: "A changed re-check must satisfy the agreed authorisation policy; otherwise return to the supervisor." },
      declined: { title: "Use the authorised queue", description: "Ask the next pre-authorised option, if one exists. Otherwise return the need to its supervisor." },
    },
  },
  {
    id: "verdict",
    name: "My verdict",
    stance: "Simplify the work; keep Apply",
    structure: "Two loops underneath. Three human moments in one panel.",
    recommended: true,
    steps: [
      { event: "01 · Impact", actor: "Supervisor + system", title: "See the impact immediately", description: "Keep the roster visible. Group related shifts without duplicating their staffing needs." },
      { event: "02 · Response", actor: "Supervisor", title: "Pick one explained response", description: "Preview consequences before contact. Ward, float and agency use the same path." },
      { event: "03 · Commitment", actor: "Nurse / approver", title: "Track every required agreement", description: "Record phone or message responses in one history, with an owner and deadline." },
      { event: "04 · Commit", actor: "Supervisor + system", title: "Recheck, then Apply once", description: "Keep an explicit supervisor decision for v1. The plan and its decision record change together.", approval: true },
    ],
    strength: "Claude’s coherent system model with an explicit, testable approval boundary.",
    cost: "One final action remains. Automatic application is deferred until authority is validated.",
    situations: {
      accepted: { title: "Show Ready to apply", description: "Keep the reviewed proposal in the same panel. Recheck before the supervisor applies it once." },
      changed: { title: "Revalidate, never silently adapt", description: "Keep the issue open. Show what changed and renew any affected consent or approval." },
      declined: { title: "One loop, no new workflow", description: "Return to the response list with the same owner and history. No automatic broadcast in v1." },
    },
  },
]

export const scenarios: { value: Scenario; label: string }[] = [
  { value: "accepted", label: "The nurse accepts" },
  { value: "changed", label: "The roster changes while waiting" },
  { value: "declined", label: "The offer is declined or expires" },
]

export const safeguards = [
  { title: "One staffing need, one owner", description: "Several incidents may affect the same shift. A handoff is complete only when the next owner accepts it." },
  { title: "Unresolved stays visible", description: "No change, monitoring and an accepted staffing exception are distinct outcomes. Escalated does not mean covered." },
  { title: "One check, one decision history", description: "Reuse the same checks before asking and before applying. Preserve every required consent, reason and approval." },
]
