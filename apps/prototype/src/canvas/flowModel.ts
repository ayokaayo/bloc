/**
 * The re-planning workflow, drawn two ways for the owner to compare (2026-12-06).
 * A: one flowchart, the five gap states placed where they begin.
 * B: swimlanes by who acts (Bloc, Manager, Nurse), with the life of a gap as a strip below.
 * Both follow docs/workflow.md: a step is an action someone takes, a decision is the question being decided,
 * a state is a condition a gap stays in until an event moves it on, and an event starts or ends the flow.
 */

export type FlowKind = "step" | "decision" | "state" | "event" | "note" | "lane" | "heading"
export type Actor = "Bloc" | "Manager" | "Nurse"
export type Side = "top" | "right" | "bottom" | "left"

export interface FlowNode {
  id: string
  kind: FlowKind
  title: string
  text?: string
  actor?: Actor
  /** Centre of the node, in canvas pixels. Lanes and headings use x, y as their top-left corner. */
  x: number
  y: number
  /** Lanes only. */
  w?: number
  h?: number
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
  id: "a" | "b"
  name: string
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export const SIZE: Record<"step" | "decision" | "state" | "event" | "note", { w: number; h: number }> = {
  step: { w: 232, h: 104 },
  decision: { w: 232, h: 104 },
  state: { w: 208, h: 60 },
  event: { w: 200, h: 52 },
  note: { w: 220, h: 56 },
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
    { id: "open", kind: "state", title: "Open", text: "Options waiting for the manager", x: ax(3), y: AY.r0 },
    { id: "rank", kind: "step", actor: "Bloc", title: "Rank cover options", text: "Best fit first, with what it changes in the month.", x: ax(4), y: AY.r0 },
    { id: "pick", kind: "decision", actor: "Manager", title: "Which option to take?", text: "Ask the Best fit, another option, or leave it.", x: ax(5), y: AY.r0 },
    { id: "nothing", kind: "event", title: "Nothing to cover", text: "Change logged", x: ax(2), y: AY.top },
    { id: "withdrawn", kind: "event", title: "Incident withdrawn", text: "Requests cancelled", x: ax(3), y: AY.top },
    { id: "left", kind: "state", title: "Left open", text: "Logged; a shortage needs a reason", x: ax(5), y: AY.top },
    { id: "short", kind: "state", title: "Running with a gap", text: "Shortage or fit at shift start", x: ax(6), y: AY.top },
    { id: "ask", kind: "step", actor: "Manager", title: "Ask nurse", text: "The shift, why them, what they're owed, a deadline.", x: ax(5), y: AY.r1 },
    { id: "waiting", kind: "state", title: "Waiting for an answer", text: "Still open on the roster", x: ax(4), y: AY.r1 },
    { id: "answer", kind: "decision", actor: "Nurse", title: "What did the nurse answer?", text: "Yes, no, or nothing by the deadline.", x: ax(3), y: AY.r1 },
    { id: "fits", kind: "decision", actor: "Bloc", title: "Does it still fit the plan?", text: "The plan may have changed while waiting.", x: ax(2), y: AY.r1 },
    { id: "apply", kind: "step", actor: "Bloc", title: "Apply change", text: "New plan version; nurse and team told.", x: ax(1), y: AY.r1 },
    { id: "covered", kind: "state", title: "Covered", text: "The shift has what it needs", x: ax(0), y: AY.r1 },
    { id: "done", kind: "event", title: "Plan up to date", text: "No gap left unresolved", x: ax(0), y: AY.r2 },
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

/* ---------- B · swimlanes, plus the life of a gap ---------- */

const bx = (c: number) => 300 + c * 300
const LANE = { bloc: { y: 0, h: 320 }, manager: { y: 320, h: 300 }, nurse: { y: 620, h: 200 } }
const BY = { blocTop: 80, bloc: 220, manager: 420, managerLow: 550, nurse: 720 }
const STRIP = { head: 900, r0: 1010, r1: 1140 }
const LANE_W = bx(9) + 180

export const variantB: FlowVariant = {
  id: "b",
  name: "B · Swimlanes, plus the life of a gap",
  nodes: [
    { id: "lane-bloc", kind: "lane", title: "Bloc", x: 0, y: LANE.bloc.y, w: LANE_W, h: LANE.bloc.h },
    { id: "lane-manager", kind: "lane", title: "Manager", x: 0, y: LANE.manager.y, w: LANE_W, h: LANE.manager.h },
    { id: "lane-nurse", kind: "lane", title: "Nurse", x: 0, y: LANE.nurse.y, w: LANE_W, h: LANE.nurse.h },
    { id: "baseline", kind: "note", title: "February plan", text: "Published 20 Jan; every change is compared with it", x: bx(0), y: BY.blocTop },
    { id: "reported", kind: "event", title: "Incident reported", text: "From the nurse app", x: bx(0), y: BY.nurse },
    { id: "impact", kind: "step", title: "See impact", text: "Every shift it touches, against what each needs now.", x: bx(1), y: BY.bloc },
    { id: "gap", kind: "decision", title: "Is there a gap?", text: "Asked per shift: shortage, fit or lost margin.", x: bx(2), y: BY.bloc },
    { id: "nothing", kind: "event", title: "Nothing to cover", text: "Change logged", x: bx(2), y: BY.blocTop },
    { id: "rank", kind: "step", title: "Rank cover options", text: "Best fit first, with what it changes in the month.", x: bx(3), y: BY.bloc },
    { id: "pick", kind: "decision", title: "Which option to take?", text: "Ask the Best fit, another option, or leave it.", x: bx(4), y: BY.manager },
    { id: "leave", kind: "event", title: "Gap left open", text: "Logged; reopen any time", x: bx(4), y: BY.managerLow },
    { id: "ask", kind: "step", title: "Ask nurse", text: "The shift, why them, what they're owed, a deadline.", x: bx(5), y: BY.manager },
    { id: "answer", kind: "decision", title: "What did the nurse answer?", text: "Yes, no, or nothing by the deadline.", x: bx(6), y: BY.nurse },
    { id: "fits", kind: "decision", title: "Does it still fit the plan?", text: "The plan may have changed while waiting.", x: bx(7), y: BY.bloc },
    { id: "apply", kind: "step", title: "Apply change", text: "New plan version; nurse and team told.", x: bx(8), y: BY.bloc },
    { id: "done", kind: "event", title: "Plan up to date", text: "No gap left unresolved", x: bx(9), y: BY.bloc },

    { id: "strip-head", kind: "heading", title: "Life of a gap", text: "The states a gap moves through. Each arrow names the step or event that moves it.", x: 0, y: STRIP.head },
    { id: "s-found", kind: "event", title: "Gap found", text: "Is there a gap? Yes", x: bx(0), y: STRIP.r0 },
    { id: "s-open", kind: "state", title: "Open", text: "Options waiting for the manager", x: bx(1) + 60, y: STRIP.r0 },
    { id: "s-waiting", kind: "state", title: "Waiting for an answer", text: "Still open on the roster", x: bx(3) + 60, y: STRIP.r0 },
    { id: "s-covered", kind: "state", title: "Covered", text: "The shift has what it needs", x: bx(5) + 60, y: STRIP.r0 },
    { id: "s-left", kind: "state", title: "Left open", text: "Logged; a shortage needs a reason", x: bx(1) + 60, y: STRIP.r1 },
    { id: "s-short", kind: "state", title: "Running with a gap", text: "Shortage or fit at shift start", x: bx(3) + 60, y: STRIP.r1 },
  ],
  edges: [
    { source: "reported", target: "impact", from: "top", to: "left", style: "main" },
    { source: "impact", target: "gap", style: "main" },
    { source: "gap", target: "rank", label: "Yes", style: "main" },
    { source: "gap", target: "nothing", label: "No", from: "top", to: "bottom" },
    { source: "rank", target: "pick", from: "right", to: "top", style: "main" },
    { source: "pick", target: "leave", label: "Leave it", from: "bottom", to: "top" },
    { source: "pick", target: "ask", label: "Ask", style: "main" },
    { source: "ask", target: "answer", from: "right", to: "top", style: "main" },
    { source: "answer", target: "fits", label: "Yes", from: "right", to: "bottom", style: "main" },
    { source: "answer", target: "rank", label: "No, or no answer", from: "bottom", to: "bottom", toOffset: 70, style: "loop", tone: "danger" },
    { source: "fits", target: "rank", label: "No longer fits", from: "top", to: "top", toOffset: 70, style: "loop", tone: "danger", above: -40 },
    { source: "fits", target: "apply", label: "Yes", style: "main" },
    { source: "apply", target: "gap", label: "Re-check affected shifts", from: "top", to: "top", toOffset: 70, style: "loop", above: -90 },
    { source: "apply", target: "done", style: "main" },

    { source: "s-found", target: "s-open", style: "main" },
    { source: "s-open", target: "s-waiting", label: "Ask nurse", fromOffset: 35, toOffset: 35, style: "main" },
    { source: "s-waiting", target: "s-open", label: "No, no answer, or no longer fits", from: "left", to: "right", fromOffset: 70, toOffset: 70, style: "loop", tone: "danger" },
    { source: "s-waiting", target: "s-covered", label: "Apply change", style: "main" },
    { source: "s-open", target: "s-left", label: "Leave it", from: "bottom", to: "top", fromOffset: 35, toOffset: 35 },
    { source: "s-left", target: "s-open", label: "Reopen", from: "top", to: "bottom", fromOffset: 70, toOffset: 70, style: "loop" },
    { source: "s-left", target: "s-short", label: "Shift starts", tone: "danger" },
    { source: "s-waiting", target: "s-short", label: "Shift starts", from: "bottom", to: "top", tone: "danger" },
  ],
}
