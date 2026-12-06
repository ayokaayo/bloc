/**
 * The re-planning workflow at /flow (redrawn 2026-12-06).
 * The owner picked A (one flowchart, the five gap states placed where they begin) over swimlanes.
 * Both follow docs/workflow.md: a step is an action someone takes, a decision is the question being decided,
 * a state is a condition one gap stays in until an event or step moves it on, an event is something that happens at a moment,
 * and an end is where the flow stops for the plan (not a gap state).
 */

export type FlowKind = "step" | "decision" | "state" | "event" | "end" | "note"
export type Actor = "Bloc" | "Manager" | "Nurse app"
export type Side = "top" | "right" | "bottom" | "left"

export interface FlowNode {
  id: string
  kind: FlowKind
  title: string
  text?: string
  actor?: Actor
  /** Centre of the node, in canvas pixels. */
  x: number
  y: number
}

export interface FlowEdge {
  source: string
  target: string
  label?: string
  from?: Side
  to?: Side
  fromOffset?: number
  toOffset?: number
  /** main: the path most gaps take. loop: dashed, back to an earlier point. */
  style?: "main" | "plain" | "loop"
  tone?: "neutral" | "danger"
  /** Route through this y: above the lanes, or in its own channel between rows, so loops never share a line. */
  above?: number
}

export interface FlowVariant {
  id: "a"
  name: string
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export const SIZE: Record<FlowKind, { w: number; h: number }> = {
  step: { w: 232, h: 104 },
  decision: { w: 232, h: 104 },
  state: { w: 208, h: 60 },
  event: { w: 200, h: 52 },
  end: { w: 200, h: 52 },
  note: { w: 248, h: 104 },
}

/* ---------- A · one flowchart, states inline ---------- */

const ax = (c: number) => 120 + c * 300
const AY = { top: 70, r0: 250, r1: 470, r2: 650 }

export const variantA: FlowVariant = {
  id: "a",
  name: "A · One flowchart, states inline",
  nodes: [
    { id: "baseline", kind: "note", title: "February plan", text: "Published 20 Jan; every change is compared with it", x: ax(0), y: AY.top },
    { id: "reported", kind: "event", title: "Incident reported", text: "Nurse app, or the manager by hand", x: ax(0), y: AY.r0 },
    { id: "impact", kind: "step", actor: "Bloc", title: "See impact", text: "Every shift it touches, against what each needs now.", x: ax(1), y: AY.r0 },
    { id: "gap", kind: "decision", actor: "Bloc", title: "Is there a gap?", text: "Asked per shift: shortage, fit or lost margin.", x: ax(2), y: AY.r0 },
    { id: "open", kind: "state", title: "Open", text: "Needs cover", x: ax(3), y: AY.r0 },
    { id: "rank", kind: "step", actor: "Bloc", title: "Rank cover options", text: "Best fit first, with what it changes in the month.", x: ax(4), y: AY.r0 },
    { id: "pick", kind: "decision", actor: "Manager", title: "Which option to take?", text: "Ask the Best fit, another option, or leave it.", x: ax(5), y: AY.r0 },
    { id: "nothing", kind: "end", title: "Nothing to cover", text: "No gap, change logged", x: ax(2), y: AY.top },
    { id: "withdrawn", kind: "event", title: "Incident withdrawn", text: "Requests cancelled", x: ax(3), y: AY.top },
    { id: "left", kind: "state", title: "Left open", text: "Logged; a shortage needs a reason", x: ax(5), y: AY.top },
    { id: "short", kind: "state", title: "Started short", text: "Shortage still open at shift start", x: ax(6), y: AY.top },
    { id: "ask", kind: "step", actor: "Manager", title: "Ask nurse", text: "The shift, why them, what they're owed, a deadline.", x: ax(5), y: AY.r1 },
    { id: "waiting", kind: "state", title: "Waiting for an answer", text: "Still open on the roster", x: ax(4), y: AY.r1 },
    { id: "answer", kind: "decision", actor: "Nurse app", title: "What did the nurse answer?", text: "Yes, no, or nothing by the deadline.", x: ax(3), y: AY.r1 },
    { id: "fits", kind: "decision", actor: "Bloc", title: "Does it still fit the plan?", text: "The plan may have changed while waiting.", x: ax(2), y: AY.r1 },
    { id: "apply", kind: "step", actor: "Bloc", title: "Apply change", text: "New plan version; nurse and team told.", x: ax(1), y: AY.r1 },
    { id: "covered", kind: "state", title: "Covered", text: "The shift has what it needs", x: ax(0), y: AY.r1 },
    { id: "done", kind: "end", title: "Plan up to date", text: "No gap left unresolved", x: ax(0), y: AY.r2 },
  ],
  edges: [
    { source: "reported", target: "impact", style: "main" },
    { source: "impact", target: "gap", style: "main" },
    { source: "gap", target: "open", label: "Yes", style: "main" },
    { source: "gap", target: "nothing", label: "No", from: "top", to: "bottom" },
    { source: "open", target: "rank", style: "main" },
    { source: "open", target: "withdrawn", label: "Nurse can work", from: "top", to: "bottom" },
    { source: "rank", target: "pick", style: "main" },
    { source: "pick", target: "left", label: "Leave it", from: "top", to: "bottom" },
    { source: "left", target: "short", label: "Shift starts", from: "right", to: "left", tone: "danger" },
    { source: "left", target: "rank", label: "Reopen", from: "left", to: "top", style: "loop" },
    { source: "pick", target: "ask", label: "Ask a nurse", from: "bottom", to: "top", style: "main" },
    { source: "waiting", target: "short", label: "Shift starts", from: "bottom", to: "bottom", style: "plain", tone: "danger", above: 570 },
    { source: "ask", target: "waiting", from: "left", to: "right", style: "main" },
    { source: "waiting", target: "answer", from: "left", to: "right", style: "main" },
    { source: "answer", target: "fits", label: "Yes", from: "left", to: "right", style: "main" },
    { source: "answer", target: "rank", label: "No, or no answer", from: "top", to: "bottom", toOffset: 65, style: "loop", tone: "danger", above: 392 },
    { source: "fits", target: "rank", label: "No longer fits", from: "top", to: "bottom", toOffset: 30, style: "loop", tone: "danger", above: 364 },
    { source: "fits", target: "apply", label: "Yes", from: "left", to: "right", style: "main" },
    { source: "apply", target: "covered", from: "left", to: "right", style: "main" },
    { source: "apply", target: "gap", label: "Re-check affected shifts", from: "top", to: "bottom", style: "loop", above: 336 },
    { source: "covered", target: "done", from: "bottom", to: "top", style: "main" },
  ],
}
