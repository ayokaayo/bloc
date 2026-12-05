/**
 * The presentation graph: every node and edge on the home canvas, and the project’s routes and references.
 * Flow nodes appear on the canvas. The project overview links to usable destinations.
 */

export type NodeKind = "screen" | "flow" | "decision" | "state" | "doc" | "alternative"
export type NodeGroup = "flow" | "screen" | "alternative" | "doc"
type Tone = "neutral" | "accent" | "danger" | "success" | "warning" | "info"

export interface GraphNode {
  id: string
  kind: NodeKind
  group: NodeGroup
  title: string
  eyebrow?: string
  description?: string
  status?: { label: string; tone: Tone }
  /** An app route, such as /prototype/incident. It becomes the node's first link. */
  route?: string
  /** More links, such as a doc on GitHub. At most 3 links in all. */
  links?: { label: string; href: string }[]
  /** Top-left corner on the canvas. Flow cards share a 480 × 256 layout grid. */
  position: { x: number; y: number }
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  label?: string
  /** main: the happy path. alternative: dashed, optional or a link to a screen. */
  style?: "main" | "default" | "alternative"
  labelTone?: "neutral" | "danger"
  /** Use an outside feedback loop or a separate lane for converging cover paths. */
  route?: "outside" | "ward" | "merge"
  /** Which side of each node the edge leaves and joins. Defaults to right to left. */
  from?: Side
  to?: Side
  /** Target position along the side, in percent. Separate entries keep arrows distinct. */
  toOffset?: number
}

export type Side = "top" | "right" | "bottom" | "left"

export const REPO_URL = "https://github.com/ayokaayo/bloc"
const doc = (file: string) => `${REPO_URL}/blob/main/docs/${file}`

const col = (n: number) => n * 480
const row = (n: number) => n * 256

const draft = { label: "Placeholder", tone: "neutral" } as const

export const nodes: GraphNode[] = [
  // Three phases, each two columns wide: report and assess, choose cover, ask and apply. Follows docs/workflow.md.
  {
    id: "plan",
    kind: "state",
    group: "flow",
    title: "Monthly plan published",
    description: "February's roster, shared by 20 January. Frozen as the baseline every change is compared with.",
    position: { x: col(0), y: row(0) },
  },
  {
    id: "incident",
    kind: "flow",
    group: "flow",
    title: "1 · Report incident",
    description: "What changed: a nurse cannot work, or demand changed. Updates enter here too, even while other gaps are open.",
    position: { x: col(1), y: row(0) },
  },
  {
    id: "impact",
    kind: "flow",
    group: "flow",
    title: "2 · See impact",
    description: "Every shift it touches, against what each needs now: gaps by priority (Now to Later), at-risk shifts, the month's figures.",
    position: { x: col(1), y: row(1) },
  },
  {
    id: "gap",
    kind: "decision",
    group: "flow",
    title: "Is there a gap?",
    description: "Asked for each shift touched. Shortage: below minimum. Fit: a new graduate without a senior. Margin: the spare is gone.",
    position: { x: col(1), y: row(2) },
  },
  {
    id: "options",
    kind: "flow",
    group: "flow",
    title: "3 · Rank cover options",
    description: "Best fit first, with What it changes in the month. Ward and agency nurses in one list; blocked ones counted, not shown.",
    position: { x: col(2), y: row(0) },
  },
  {
    id: "short",
    kind: "state",
    group: "flow",
    title: "Shift running with a gap",
    description: "At the start or during the shift: shortage or fit still unresolved. Logged; cover can still be sought and applied.",
    position: { x: col(2), y: row(1) },
  },
  {
    id: "pick",
    kind: "decision",
    group: "flow",
    title: "Which option to take?",
    description: "Ask the Best fit or another option, or leave the gap open. An agency nurse's cost, or a rule's reason, is approved here.",
    position: { x: col(3), y: row(0) },
  },
  {
    id: "left",
    kind: "state",
    group: "flow",
    title: "Gap left open",
    description: "Logged; shortage or fit needs a reason. Reopen as the shift nears. A lost margin can remain until the shift ends.",
    position: { x: col(3), y: row(1) },
  },
  {
    id: "request",
    kind: "flow",
    group: "flow",
    title: "4 · Ask nurse",
    description: "Ask for the cover still needed, with a future deadline. The gap stays open; apply suitable yeses only while cover is needed.",
    position: { x: col(4), y: row(0) },
  },
  {
    id: "answer",
    kind: "decision",
    group: "flow",
    title: "What did the nurse answer?",
    description: "Yes: re-check it. No, or nothing by the deadline: back to the options, recalculated.",
    position: { x: col(4), y: row(1) },
  },
  {
    id: "recheck",
    kind: "decision",
    group: "flow",
    title: "Does it still fit the plan?",
    description: "The plan may have changed while waiting. No: the nurse is told and the next option is offered.",
    position: { x: col(4), y: row(2) },
  },
  {
    id: "applied",
    kind: "flow",
    group: "flow",
    title: "5 · Apply change",
    description: "Update the roster and tell the team. Re-check every affected shift: partial cover or a move may leave gaps to handle.",
    position: { x: col(4), y: row(3) },
  },
  {
    id: "whole",
    kind: "state",
    group: "flow",
    title: "Shift has what it needs",
    description: "This shift has no gap. Other gaps stay visible. New incidents or updates can enter at any time; unneeded requests are withdrawn.",
    position: { x: col(4), y: row(4) },
  },

  // Prototype screens: linked from phase headings, with full descriptions in the index.
  {
    id: "screen-incident",
    kind: "screen",
    group: "screen",
    eyebrow: "Moment 1",
    title: "Report an incident",
    description: "Log what changed and see at once which shifts it leaves open across the month.",
    status: draft,
    route: "/prototype/incident",
    position: { x: col(1), y: row(0) - 60 },
  },
  {
    id: "screen-cover",
    kind: "screen",
    group: "screen",
    eyebrow: "Moment 2",
    title: "Choose cover",
    description: "Ranked cover options, each with why it is safe and what it costs the rest of the plan.",
    status: draft,
    route: "/prototype/cover",
    position: { x: col(4), y: row(0) - 60 },
  },
  {
    id: "screen-review",
    kind: "screen",
    group: "screen",
    eyebrow: "Moment 3",
    title: "Review and apply",
    description: "Preview the change on the roster, check nothing else breaks, then apply.",
    status: draft,
    route: "/prototype/review",
    position: { x: col(6), y: row(0) - 60 },
  },

  // Alternative directions and reference documents live in the index.
  {
    id: "alt-a",
    kind: "alternative",
    group: "alternative",
    eyebrow: "Direction A",
    title: "Coverage board · Codex",
    description: "Low fidelity: manage several staffing needs, replies and follow-up deadlines.",
    status: draft,
    links: [{ label: "Explore", href: "/prototype/alternatives" }],
    position: { x: col(0), y: row(3) },
  },
  {
    id: "alt-b",
    kind: "alternative",
    group: "alternative",
    eyebrow: "Direction B",
    title: "Open-shift offers · Claude",
    description: "Low fidelity: nurses respond to an extra shift; the manager reviews and applies cover.",
    status: draft,
    links: [{ label: "Explore", href: "/prototype/alternatives" }],
    position: { x: col(1), y: row(3) },
  },
  {
    id: "nurses",
    kind: "doc",
    group: "doc",
    title: "Staff Sheet",
    description: "The 30 nurses, students and agency nurses, with rest, hours and weekends at any moment of the February plan.",
    route: "/nurses",
    position: { x: col(2), y: row(3) },
  },
  {
    id: "doc-brief",
    kind: "doc",
    group: "doc",
    title: "Brief and context",
    description: "The exercise brief and the ward we designed for.",
    route: "/documents/brief",
    position: { x: col(3), y: row(3) },
  },
  {
    id: "doc-workflow",
    kind: "doc",
    group: "doc",
    title: "Workflow",
    description: "The re-planning flow on this canvas, written out with its states and branches.",
    route: "/documents/workflow",
    position: { x: col(4), y: row(3) },
  },
  {
    id: "doc-assumptions",
    kind: "doc",
    group: "doc",
    title: "Assumptions and questions",
    description: "What we assumed for lack of context, and what we would ask stakeholders.",
    route: "/documents/assumptions",
    position: { x: col(5), y: row(3) },
  },
  {
    id: "doc-walkthrough",
    kind: "doc",
    group: "doc",
    title: "Walkthrough",
    description: "Reasoning, what we would do with more time, and what we got wrong.",
    route: "/documents/walkthrough",
    position: { x: col(6), y: row(3) },
  },
  {
    id: "doc-repo",
    kind: "doc",
    group: "doc",
    title: "Repository",
    description: "Project structure, setup, quality checks and links to the source.",
    route: "/documents/repository",
    position: { x: col(7), y: row(3) },
  },
]

/** Phase headings link to the same prototype entries shown in the index. */
export const phases = [
  { id: "assess", title: "01 · Report & assess", prototype: "screen-incident", position: { x: col(0), y: -128 } },
  { id: "cover", title: "02 · Choose cover", prototype: "screen-cover", position: { x: col(2), y: -128 } },
  { id: "apply", title: "03 · Ask & apply", prototype: "screen-review", position: { x: col(4), y: -128 } },
]

export const edges: GraphEdge[] = [
  { id: "plan-incident", source: "plan", target: "incident", style: "main" },
  { id: "incident-impact", source: "incident", target: "impact", style: "main", from: "bottom", to: "top" },
  { id: "impact-gap", source: "impact", target: "gap", style: "main", from: "bottom", to: "top" },
  { id: "gap-whole", source: "gap", target: "whole", label: "No gap", from: "bottom", to: "left" },
  { id: "gap-options", source: "gap", target: "options", label: "Yes", style: "main", route: "ward" },
  { id: "options-pick", source: "options", target: "pick", style: "main" },
  { id: "options-short", source: "options", target: "short", label: "Shift under way, shortage or fit", labelTone: "danger", from: "bottom", to: "top" },
  { id: "pick-request", source: "pick", target: "request", label: "Ask a nurse", style: "main" },
  { id: "pick-left", source: "pick", target: "left", label: "Leave it", from: "bottom", to: "top" },
  { id: "left-short", source: "left", target: "short", label: "Shortage or fit", labelTone: "danger", from: "left", to: "right" },
  { id: "left-options", source: "left", target: "options", label: "Reopen", style: "alternative", from: "right", to: "top", route: "outside", toOffset: 75 },
  { id: "request-answer", source: "request", target: "answer", style: "main", from: "bottom", to: "top" },
  { id: "answer-recheck", source: "answer", target: "recheck", label: "Yes", style: "main", from: "bottom", to: "top" },
  { id: "answer-options", source: "answer", target: "options", label: "No, or no answer", labelTone: "danger", style: "alternative", from: "right", to: "top", route: "outside" },
  { id: "recheck-applied", source: "recheck", target: "applied", label: "Yes", style: "main", from: "bottom", to: "top" },
  { id: "recheck-options", source: "recheck", target: "options", label: "No longer fits", labelTone: "danger", style: "alternative", from: "right", to: "top", route: "outside" },
  { id: "applied-gap", source: "applied", target: "gap", label: "Re-check affected shifts", style: "alternative", from: "bottom", to: "left", toOffset: 75 },
]

export const GROUPS: { id: NodeGroup; title: string }[] = [
  { id: "screen", title: "Prototype" },
  { id: "flow", title: "Re-planning flow" },
  { id: "alternative", title: "Alternative directions" },
  { id: "doc", title: "Documents" },
]

/** A node's links, its route first. */
export function linksOf(node: GraphNode): { label: string; href: string }[] {
  return [...(node.route ? [{ label: "Open", href: node.route }] : []), ...(node.links ?? [])].slice(0, 3)
}
