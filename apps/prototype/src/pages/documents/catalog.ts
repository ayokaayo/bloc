import brief from "../../../../../docs/brief.md?raw"
import model from "../../../../../docs/model.md?raw"
import scenarios from "../../../../../docs/scenarios.md?raw"
import context from "../../../../../CONTEXT.md?raw"
import assumptions from "../../../../../docs/assumptions.md?raw"
import dataNotes from "../../../../../docs/data-notes.md?raw"
import rules from "../../../../../docs/rules.md?raw"
import incidents from "../../../../../docs/research/incidents.md?raw"
import competitors from "../../../../../docs/research/competitors.md?raw"
import ranking from "../../../../../docs/research/cover-ranking.md?raw"
import journey from "../../../../../docs/research/journey.md?raw"
import walkthrough from "../../../../../docs/walkthrough.md?raw"
import alternatives from "../../../../../docs/alternatives.md?raw"
import repository from "../../../../../docs/repository.md?raw"
import { variantA } from "../../canvas/flowModel.ts"

export interface Document {
  slug: string
  title: string
  description: string
  category: "Project" | "Research"
  status: "Reference" | "Working assumptions" | "Desk research" | "Draft"
  source: string
  text: string
}

const { nodes, edges } = variantA
const titleOf = (id: string) => nodes.find(n => n.id === id)?.title ?? id
const rowsOf = (kind: string, who = true) => nodes.filter(n => n.kind === kind).map(n => `| **${n.title}** |${who ? ` ${n.actor ?? ""} |` : ""} ${n.text ?? ""} |`).join("\n")
const workflow = `# Workflow

The diagram at [/flow](/flow), as a readable reference, built from the same configuration (\`canvas/flowModel.ts\`). A step is an action someone takes, a decision is the question being decided, a state is a condition one gap stays in until an event or step moves it on, an event is something that happens at a moment, and an end is where the flow stops for the plan. Every change is compared with the February plan as published on 20 January. See [the workflow details](workflow.md) and [the model](model.md) for the full definitions.

## Events

| Event | Meaning |
| --- | --- |
${rowsOf("event", false)}

## Ends

| End | Meaning |
| --- | --- |
${rowsOf("end", false)}

## Steps

| Step | Who | What happens |
| --- | --- | --- |
${rowsOf("step")}

## Decisions

| Decision | Who | What is decided |
| --- | --- | --- |
${rowsOf("decision")}

## States of a gap

| State | Meaning |
| --- | --- |
${rowsOf("state", false)}

Any shortage still open or waiting for an answer when its shift starts is recorded as started short. Cover can still be applied during the shift.

## Branches

| From | Condition | Continue to |
| --- | --- | --- |
${edges.filter(e => e.label).map(e => `| ${titleOf(e.source)} | ${e.label} | ${titleOf(e.target)} |`).join("\n")}

## Prototype moments

| Moment | Screen | Current state |
| --- | --- | --- |
| Report an incident | [Open screen](/prototype?step=report) | Interactive scenario |
| Choose cover | [Open screen](/prototype?step=options) | Interactive scenario |
| Review and apply | [Open screen](/prototype?step=recheck) | Interactive scenario |

[Open the diagram](/flow) · [Read the manager journey](/documents/journey)
`

export const documents: Document[] = [
  { slug: "brief", title: "Brief and context", description: "The problem, the expected delivery and the ward we are designing for.", category: "Project", status: "Reference", source: "docs/brief.md", text: brief + "\n\n## Ward context\n\n[Read the domain context](/documents/context) for staffing, shift minimums, rules and scope." },
  { slug: "context", title: "Domain context", description: "The surgical ward, staffing patterns and constraints used by the prototype.", category: "Project", status: "Working assumptions", source: "CONTEXT.md", text: context },
  { slug: "model", title: "Re-planning model", description: "Gap definitions, rule enforcement, cover comparison and request behaviour.", category: "Project", status: "Working assumptions", source: "docs/model.md", text: model },
  { slug: "scenarios", title: "Scenarios", description: "The afternoon absence and Sunday-night shortage used to examine the design.", category: "Project", status: "Reference", source: "docs/scenarios.md", text: scenarios },
  { slug: "workflow", title: "Workflow", description: "The workflow diagram as events, steps, decisions and states.", category: "Project", status: "Reference", source: "apps/prototype/src/canvas/flowModel.ts", text: workflow },
  { slug: "assumptions", title: "Assumptions, questions and improvements", description: "What the mock data assumes, what the research supports and what still needs an answer.", category: "Project", status: "Working assumptions", source: "docs/assumptions.md", text: assumptions },
  { slug: "data-notes", title: "Data and rules notes", description: "How the mock ward and its February plan were set up, and what is verified or assumed.", category: "Project", status: "Working assumptions", source: "docs/data-notes.md", text: dataNotes },
  { slug: "alternatives", title: "Alternatives", description: "Two other directions at low fidelity, against the roster workspace.", category: "Project", status: "Reference", source: "docs/alternatives.md", text: alternatives },
  { slug: "walkthrough", title: "Walkthrough", description: "A four-to-five-minute review outline, grounded in what the prototype currently shows.", category: "Project", status: "Draft", source: "docs/walkthrough.md", text: walkthrough },
  { slug: "repository", title: "Repository", description: "How the prototype is organised, how to run it and what is implemented.", category: "Project", status: "Reference", source: "docs/repository.md", text: repository },
  { slug: "rules", title: "Rules and evidence", description: "Five rule tiers, with source references and verified or assumed status.", category: "Research", status: "Desk research", source: "docs/rules.md", text: rules },
  { slug: "incidents", title: "Incident taxonomy", description: "Incident types, timing and their effects on the roster.", category: "Research", status: "Desk research", source: "docs/research/incidents.md", text: incidents },
  { slug: "competitors", title: "Competitor research", description: "Existing approaches compared against the manager’s work.", category: "Research", status: "Desk research", source: "docs/research/competitors.md", text: competitors },
  { slug: "cover-ranking", title: "Cover ranking", description: "Candidate bands, rule checks, ranking factors and request handling.", category: "Research", status: "Desk research", source: "docs/research/cover-ranking.md", text: ranking },
  { slug: "journey", title: "Manager journey", description: "The manager’s morning, the approved decisions and the three prototype moments.", category: "Research", status: "Desk research", source: "docs/research/journey.md", text: journey },
]

/** Point repository-relative document links at the site's own pages; links to files the site doesn't show become plain text. */
export function localDocumentLinks(text: string): string {
  return text.replace(/\[([^\]]*)\]\(([^\s)]+\.md)(#[^)]*)?\)/g, (original: string, label: string, href: string, hash = "") => {
    if (/^https?:/.test(href)) return original
    const file = href.split("/").at(-1)
    const target = documents.find(d => d.source.split("/").at(-1) === file)
    return target ? `[${label}](/documents/${target.slug}${hash})` : label
  })
}

export const sectionId = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-")
export function sectionsOf(text: string) {
  const body = localDocumentLinks(text.replace(/^# .+\n+/, ""))
  const sections = body.split(/^## /m)
  return { introduction: sections[0] ?? "", sections: sections.slice(1).map(section => {
    const end = section.indexOf("\n")
    const title = end < 0 ? section : section.slice(0, end)
    return { title, id: sectionId(title), text: end < 0 ? "" : section.slice(end).trim() }
  }) }
}
