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
  // Three phases, each two columns wide: report and assess, find cover, ask and apply. Follows docs/workflow.md.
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
    title: "Incident reported",
    description: "Who is away, from when and until when. For example, Sergi cannot do Wednesday afternoon.",
    position: { x: col(1), y: row(0) },
  },
  {
    id: "impact",
    kind: "flow",
    group: "flow",
    title: "Impact assessed",
    description: "The plan now against the baseline: which shifts lost nurses, their priority (P1 to P4), and which are at risk.",
    position: { x: col(1), y: row(1) },
  },
  {
    id: "gap",
    kind: "decision",
    group: "flow",
    title: "Is there a gap?",
    description: "Shortage: below minimum. Fit: a new graduate without a senior. Margin: the spare nurse is gone. None: absorbed.",
    position: { x: col(1), y: row(2) },
  },
  {
    id: "noGap",
    kind: "state",
    group: "flow",
    title: "No gap",
    description: "The loss is absorbed above target. Logged, nothing else to do.",
    position: { x: col(0), y: row(2) },
  },
  {
    id: "restore",
    kind: "decision",
    group: "flow",
    title: "Restore or monitor?",
    description: "The shift is still safe but has no spare. The supervisor decides whether to get the spare back.",
    position: { x: col(1), y: row(3) },
  },
  {
    id: "monitored",
    kind: "state",
    group: "flow",
    title: "Margin monitored",
    description: "Logged as a choice. Its priority rises as the shift nears; a second loss makes it a shortage.",
    position: { x: col(0), y: row(3) },
  },
  {
    id: "options",
    kind: "flow",
    group: "flow",
    title: "Cover options ranked",
    description: "Blocked options counted, not shown. The first is marked Best fit, with What it changes in the month.",
    position: { x: col(2), y: row(0) },
  },
  {
    id: "clean",
    kind: "decision",
    group: "flow",
    title: "Any option without a block?",
    description: "Can anyone cover inside the rules? Yes: the supervisor picks. No: escalate outside the ward.",
    position: { x: col(2), y: row(1) },
  },
  {
    id: "escalated",
    kind: "flow",
    group: "flow",
    title: "Escalated",
    description: "Agency nurses from a short list, each needing management's approval. Every escalation has an owner.",
    position: { x: col(2), y: row(2) },
  },
  {
    id: "short",
    kind: "state",
    group: "flow",
    title: "Shift starts short",
    description: "No cover 1 h before the start. Management is told and what was tried is logged. Clinical measures are out of scope.",
    position: { x: col(2), y: row(3) },
  },
  {
    id: "pick",
    kind: "decision",
    group: "flow",
    title: "Supervisor picks",
    description: "Ask the nurse, after a reason or an approval where a rule needs one. Or leave the gap.",
    position: { x: col(3), y: row(0) },
  },
  {
    id: "left",
    kind: "state",
    group: "flow",
    title: "Gap left with a reason",
    description: "Run short on purpose, with an owner and a time to look again. Below minimum, management is told.",
    position: { x: col(3), y: row(1) },
  },
  {
    id: "request",
    kind: "flow",
    group: "flow",
    title: "Request sent",
    description: "The shift, why them, what they are owed and a deadline (P1 15 min, P2 2 h, P3 12 h). The gap is still open.",
    position: { x: col(4), y: row(0) },
  },
  {
    id: "answer",
    kind: "decision",
    group: "flow",
    title: "Nurse answers?",
    description: "Accepted: re-check it. Declined, expired or withdrawn: back to the options, recalculated.",
    position: { x: col(4), y: row(1) },
  },
  {
    id: "recheck",
    kind: "decision",
    group: "flow",
    title: "Still fits the plan?",
    description: "The plan may have changed while waiting. No: the nurse is told and the next option is offered.",
    position: { x: col(4), y: row(2) },
  },
  {
    id: "applied",
    kind: "state",
    group: "flow",
    title: "Change applied",
    description: "A new version of the plan. The gap closes here, not when the nurse says yes.",
    position: { x: col(4), y: row(3) },
  },
  {
    id: "notified",
    kind: "flow",
    group: "flow",
    title: "Nurse and team notified",
    description: "Who agreed, what they are owed and why, logged once.",
    position: { x: col(5), y: row(3) },
  },
  {
    id: "resolved",
    kind: "state",
    group: "flow",
    title: "Resolved",
    description: "Done, unless a sick leave's end is uncertain: shifts past the estimate stay at risk until it is confirmed.",
    position: { x: col(5), y: row(2) },
  },

  // Prototype screens: linked from phase headings, with full descriptions in the index.
  {
    id: "screen-incident",
    kind: "screen",
    group: "screen",
    eyebrow: "Moment 1",
    title: "Report an incident",
    description: "Log an absence and see at once which shifts it leaves open across the month.",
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
    title: "Alternative direction A",
    description: "Low fidelity exploration, to be decided.",
    status: draft,
    links: [{ label: "Read", href: doc("alternatives.md") }],
    position: { x: col(0), y: row(3) },
  },
  {
    id: "alt-b",
    kind: "alternative",
    group: "alternative",
    eyebrow: "Direction B",
    title: "Alternative direction B",
    description: "Low fidelity exploration, to be decided.",
    status: draft,
    links: [{ label: "Read", href: doc("alternatives.md") }],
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
  { id: "gap-noGap", source: "gap", target: "noGap", label: "None", from: "left", to: "right" },
  { id: "gap-restore", source: "gap", target: "restore", label: "Margin", style: "main", from: "bottom", to: "top" },
  { id: "gap-options", source: "gap", target: "options", label: "Shortage or fit", route: "ward", toOffset: 30 },
  { id: "restore-monitored", source: "restore", target: "monitored", label: "Monitor", from: "left", to: "right" },
  { id: "restore-options", source: "restore", target: "options", label: "Restore", style: "main", route: "merge", toOffset: 70 },
  { id: "options-clean", source: "options", target: "clean", style: "main", from: "bottom", to: "top" },
  { id: "clean-pick", source: "clean", target: "pick", label: "Yes", style: "main", route: "ward", toOffset: 30 },
  { id: "clean-escalated", source: "clean", target: "escalated", label: "No", from: "bottom", to: "top" },
  { id: "escalated-pick", source: "escalated", target: "pick", label: "Outside", route: "merge", toOffset: 70 },
  { id: "escalated-short", source: "escalated", target: "short", label: "No cover in time", labelTone: "danger", from: "bottom", to: "top" },
  { id: "pick-request", source: "pick", target: "request", label: "Ask the nurse", style: "main" },
  { id: "pick-left", source: "pick", target: "left", label: "Leave it", from: "bottom", to: "top" },
  { id: "request-answer", source: "request", target: "answer", style: "main", from: "bottom", to: "top" },
  { id: "answer-recheck", source: "answer", target: "recheck", label: "Accepted", style: "main", from: "bottom", to: "top" },
  { id: "answer-options", source: "answer", target: "options", label: "Declined or expired", labelTone: "danger", style: "alternative", from: "right", to: "top", route: "outside" },
  { id: "recheck-applied", source: "recheck", target: "applied", label: "Yes", style: "main", from: "bottom", to: "top" },
  { id: "recheck-options", source: "recheck", target: "options", label: "No longer fits", labelTone: "danger", style: "alternative", from: "right", to: "top", route: "outside" },
  { id: "applied-notified", source: "applied", target: "notified", style: "main" },
  { id: "notified-resolved", source: "notified", target: "resolved", style: "main", from: "top", to: "bottom" },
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
