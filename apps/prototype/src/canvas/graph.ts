/**
 * The presentation graph: every node and edge on the home canvas, and every entry on the index page.
 * Add a node here and it shows on both. A node with a `route` gets its own page in the app.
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
  route?: "outside" | "merge" | "feedback-right" | "feedback-left"
  /** Which side of each node the edge leaves and joins. Defaults to right to left. */
  from?: Side
  to?: Side
}

export type Side = "top" | "right" | "bottom" | "left"

export const REPO_URL = "https://github.com/ayokaayo/bloc"
const doc = (file: string) => `${REPO_URL}/blob/main/docs/${file}`

const col = (n: number) => n * 480
const row = (n: number) => n * 256

const draft = { label: "Placeholder", tone: "neutral" } as const

export const nodes: GraphNode[] = [
  // Three phases: report and assess (two columns), find cover, review and apply.
  {
    id: "plan",
    kind: "state",
    group: "flow",
    title: "Monthly plan published",
    description: "Base roster for the month, published by the 20th. Every shift meets its minimum.",
    position: { x: col(0), y: row(0) },
  },
  {
    id: "incident",
    kind: "flow",
    group: "flow",
    title: "Incident reported",
    description: "Sick leave, absence, demand change, training or a conflict, logged by the supervisor.",
    position: { x: col(1), y: row(0) },
  },
  {
    id: "impact",
    kind: "flow",
    group: "flow",
    title: "Impact assessed",
    description: "Which shifts fall below minimum, and which rest, hours or night rules are now at risk.",
    position: { x: col(1), y: row(1) },
  },
  {
    id: "gap",
    kind: "decision",
    group: "flow",
    title: "Any shift below minimum?",
    position: { x: col(1), y: row(2) },
  },
  {
    id: "logged",
    kind: "state",
    group: "flow",
    title: "Plan still valid",
    description: "The incident is recorded. No cover needed.",
    position: { x: col(0), y: row(2) },
  },
  {
    id: "options",
    kind: "flow",
    group: "flow",
    title: "Cover options ranked",
    description: "Swaps and extra shifts inside the ward first, ranked by rule safety, fairness and cost.",
    position: { x: col(2), y: row(0) },
  },
  {
    id: "inWard",
    kind: "decision",
    group: "flow",
    title: "Safe option in the ward?",
    position: { x: col(2), y: row(1) },
  },
  {
    id: "escalate",
    kind: "flow",
    group: "flow",
    title: "Float pool, then agency",
    description: "Request a hospital float nurse. If none is free, book an agency nurse.",
    position: { x: col(2), y: row(2) },
  },
  {
    id: "preview",
    kind: "flow",
    group: "flow",
    title: "Change previewed",
    description: "Side by side diff of the month, with every nurse and day the change touches.",
    position: { x: col(3), y: row(0) },
  },
  {
    id: "violations",
    kind: "decision",
    group: "flow",
    title: "New violations?",
    position: { x: col(3), y: row(1) },
  },
  {
    id: "updated",
    kind: "state",
    group: "flow",
    title: "Plan updated",
    description: "Change applied, affected nurses notified, audit trail kept.",
    position: { x: col(3), y: row(2) },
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
    id: "doc-comparison",
    kind: "doc",
    group: "doc",
    title: "Process comparison",
    description: "The current flow beside the simplified proposal, with the merged steps and new waiting states visible.",
    route: "/compare",
    position: { x: col(0), y: row(4) },
  },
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
    title: "Ward and nurses",
    description: "The 30 nurses, students and float pool, with rest, hours and weekends at any moment of the January plan.",
    route: "/nurses",
    position: { x: col(2), y: row(3) },
  },
  {
    id: "doc-brief",
    kind: "doc",
    group: "doc",
    title: "Brief and context",
    description: "The exercise brief and the ward we designed for.",
    links: [{ label: "Brief", href: doc("brief.md") }, { label: "Domain", href: `${REPO_URL}/blob/main/CONTEXT.md` }],
    position: { x: col(3), y: row(3) },
  },
  {
    id: "doc-workflow",
    kind: "doc",
    group: "doc",
    title: "Workflow",
    description: "The re-planning flow on this canvas, written out with its states and branches.",
    links: [{ label: "Read", href: doc("workflow.md") }],
    position: { x: col(4), y: row(3) },
  },
  {
    id: "doc-assumptions",
    kind: "doc",
    group: "doc",
    title: "Assumptions and questions",
    description: "What we assumed for lack of context, and what we would ask stakeholders.",
    links: [{ label: "Read", href: doc("assumptions.md") }],
    position: { x: col(5), y: row(3) },
  },
  {
    id: "doc-walkthrough",
    kind: "doc",
    group: "doc",
    title: "Walkthrough",
    description: "Reasoning, what we would do with more time, and what we got wrong.",
    links: [{ label: "Read", href: doc("walkthrough.md") }],
    position: { x: col(6), y: row(3) },
  },
  {
    id: "doc-repo",
    kind: "doc",
    group: "doc",
    title: "Repository",
    description: "Source for this site, the prototype and the rules engine.",
    links: [{ label: "GitHub", href: REPO_URL }],
    position: { x: col(7), y: row(3) },
  },
]

/** Phase headings link to the same prototype entries shown in the index. */
export const phases = [
  { id: "assess", title: "01 · Report & assess", prototype: "screen-incident", position: { x: col(0), y: -128 } },
  { id: "cover", title: "02 · Find cover", prototype: "screen-cover", position: { x: col(2), y: -128 } },
  { id: "apply", title: "03 · Review & apply", prototype: "screen-review", position: { x: col(3), y: -128 } },
]

export const edges: GraphEdge[] = [
  { id: "plan-incident", source: "plan", target: "incident", style: "main" },
  { id: "incident-impact", source: "incident", target: "impact", style: "main", from: "bottom", to: "top" },
  { id: "impact-gap", source: "impact", target: "gap", style: "main", from: "bottom", to: "top" },
  { id: "gap-options", source: "gap", target: "options", label: "Yes", style: "main" },
  { id: "gap-logged", source: "gap", target: "logged", label: "No", from: "left", to: "right" },
  { id: "options-inWard", source: "options", target: "inWard", style: "main", from: "bottom", to: "top" },
  { id: "inWard-preview", source: "inWard", target: "preview", label: "Yes", style: "main" },
  { id: "inWard-escalate", source: "inWard", target: "escalate", label: "No", from: "bottom", to: "top" },
  { id: "escalate-preview", source: "escalate", target: "preview", route: "merge" },
  { id: "preview-violations", source: "preview", target: "violations", style: "main", from: "bottom", to: "top" },
  { id: "violations-updated", source: "violations", target: "updated", label: "No", style: "main", from: "bottom", to: "top" },
  { id: "violations-options", source: "violations", target: "options", label: "Yes · re-rank", labelTone: "danger", style: "alternative", from: "right", to: "top", route: "outside" },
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

/** Comparison layouts preserve the existing flow's labels and every connection. */
const currentRows: Record<string, [number, number]> = {
  plan: [0, 0], incident: [0, 1], impact: [0, 2], gap: [0, 3], logged: [1, 3],
  options: [0, 4], inWard: [0, 5], escalate: [1, 5], preview: [0, 6], violations: [0, 7], updated: [0, 8],
}
export const currentComparisonNodes: GraphNode[] = nodes.filter(n => n.group === "flow").map(n => {
  const [column, row] = currentRows[n.id]!
  return { ...n, position: { x: column * 480, y: row * 160 } }
})
export const currentComparisonEdges: GraphEdge[] = edges.map(({ route: _route, ...edge }) => ({
  ...edge,
  ...(edge.id === "violations-options" ? { route: "feedback-right" as const } : {}),
  from: edge.id === "gap-logged" || edge.id === "inWard-escalate" || edge.id === "violations-options" ? "right" : "bottom",
  to: edge.id === "gap-logged" || edge.id === "inWard-escalate" ? "left" : edge.id === "violations-options" || edge.id === "escalate-preview" ? "right" : "top",
}))

export const proposedComparisonNodes: GraphNode[] = [
  { id: "understand", kind: "flow", group: "flow", eyebrow: "Moment 1 · Plan + incident + impact", title: "Understand what needs attention", position: { x: 0, y: 0 } },
  { id: "record", kind: "state", group: "flow", eyebrow: "Outcome", title: "Record: no action / monitor", position: { x: 480, y: 0 } },
  { id: "resolve", kind: "flow", group: "flow", eyebrow: "Moment 2 · Options + ward + escalation", title: "Choose & preview one response", position: { x: 0, y: 320 } },
  { id: "waiting", kind: "state", group: "flow", eyebrow: "Explicit state · Owner + deadline", title: "Await required agreements", position: { x: 0, y: 640 } },
  { id: "unresolved", kind: "state", group: "flow", eyebrow: "Explicit state · Still owned", title: "Unresolved · Escalate / monitor", position: { x: 480, y: 320 } },
  { id: "apply", kind: "flow", group: "flow", eyebrow: "Moment 3 · Final checks + approval", title: "Recheck, then supervisor Apply", position: { x: 0, y: 960 } },
  { id: "done", kind: "state", group: "flow", eyebrow: "Outcome", title: "Roster + decision record updated", position: { x: 0, y: 1280 } },
]
export const proposedComparisonEdges: GraphEdge[] = [
  { id: "p-action", source: "understand", target: "resolve", label: "Action needed", from: "bottom", to: "top", style: "main" },
  { id: "p-record", source: "understand", target: "record", label: "No action now" },
  { id: "p-ask", source: "resolve", target: "waiting", label: "Ask / record agreement", from: "bottom", to: "top", style: "main" },
  { id: "p-unresolved", source: "resolve", target: "unresolved", label: "No feasible option" },
  { id: "p-resume", source: "unresolved", target: "resolve", label: "New option", from: "bottom", to: "right", style: "alternative" },
  { id: "p-agreed", source: "waiting", target: "apply", label: "All requirements met", from: "bottom", to: "top", style: "main" },
  { id: "p-declined", source: "waiting", target: "resolve", label: "Declined / expired", route: "feedback-left", from: "left", to: "left", style: "alternative" },
  { id: "p-stale", source: "apply", target: "resolve", label: "Conditions changed", route: "feedback-right", from: "right", to: "right", style: "alternative", labelTone: "danger" },
  { id: "p-done", source: "apply", target: "done", label: "Checks pass · Apply", from: "bottom", to: "top", style: "main" },
]
