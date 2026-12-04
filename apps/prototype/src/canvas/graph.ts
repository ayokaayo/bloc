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
  // Three phases: report and assess (two columns), find cover, review and apply.
  {
    id: "plan",
    kind: "state",
    group: "flow",
    title: "Monthly plan published",
    description: "The monthly roster is shared by the 20th of the previous month. Each shift has enough nurses.",
    position: { x: col(0), y: row(0) },
  },
  {
    id: "incident",
    kind: "flow",
    group: "flow",
    title: "Incident reported",
    description: "The supervisor records what happened, who is affected and when. For example, a nurse calls in sick.",
    position: { x: col(1), y: row(0) },
  },
  {
    id: "impact",
    kind: "flow",
    group: "flow",
    title: "Impact assessed",
    description: "Check the affected shifts for missing nurses and risks to rest time, working hours or night shifts.",
    position: { x: col(1), y: row(1) },
  },
  {
    id: "gap",
    kind: "decision",
    group: "flow",
    title: "Any shift below minimum?",
    description: "Does any shift have too few nurses? Yes: find cover. No: keep the current plan.",
    position: { x: col(1), y: row(2) },
  },
  {
    id: "logged",
    kind: "state",
    group: "flow",
    title: "Plan still valid",
    description: "Every shift still has enough nurses. Keep the roster and save a record of the incident.",
    position: { x: col(0), y: row(2) },
  },
  {
    id: "options",
    kind: "flow",
    group: "flow",
    title: "Cover options ranked",
    description: "Compare swaps and extra shifts within the ward. Put safe options first, then consider fairness and cost.",
    position: { x: col(2), y: row(0) },
  },
  {
    id: "inWard",
    kind: "decision",
    group: "flow",
    title: "Safe option in the ward?",
    description: "Can a ward nurse cover without breaking the rules? Yes: preview the change. No: look outside the ward.",
    position: { x: col(2), y: row(1) },
  },
  {
    id: "escalate",
    kind: "flow",
    group: "flow",
    title: "Float pool, then agency",
    description: "Ask the hospital float pool for cover first. If no one is available, request an agency nurse.",
    position: { x: col(2), y: row(2) },
  },
  {
    id: "preview",
    kind: "flow",
    group: "flow",
    title: "Change previewed",
    description: "Compare the current and proposed roster. See every nurse and day affected before applying the change.",
    position: { x: col(3), y: row(0) },
  },
  {
    id: "violations",
    kind: "decision",
    group: "flow",
    title: "New violations?",
    description: "Does the change break any scheduling rules? Yes: review the cover options again. No: apply the change.",
    position: { x: col(3), y: row(1) },
  },
  {
    id: "updated",
    kind: "state",
    group: "flow",
    title: "Plan updated",
    description: "Apply the change, notify the affected nurses and save a record of what changed and why.",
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
    description: "The 30 nurses, students and float pool, with rest, hours and weekends at any moment of the February plan.",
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
  { id: "inWard-preview", source: "inWard", target: "preview", label: "Yes", style: "main", route: "ward", toOffset: 30 },
  { id: "inWard-escalate", source: "inWard", target: "escalate", label: "No", from: "bottom", to: "top" },
  { id: "escalate-preview", source: "escalate", target: "preview", label: "Cover found", style: "main", route: "merge", toOffset: 70 },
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
