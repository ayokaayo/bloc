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
  route?: "outside" | "merge"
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
    description: "Codex and Claude side by side, with a recommended v1 and examples of how each handles changing circumstances.",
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
