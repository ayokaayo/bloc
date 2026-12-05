import brief from "../../../../../docs/brief.md?raw"
import model from "../../../../../docs/model.md?raw"
import scenarios from "../../../../../docs/scenarios.md?raw"
import context from "../../../../../CONTEXT.md?raw"
import assumptions from "../../../../../docs/assumptions.md?raw"
import rules from "../../../../../docs/rules.md?raw"
import incidents from "../../../../../docs/research/incidents.md?raw"
import competitors from "../../../../../docs/research/competitors.md?raw"
import ranking from "../../../../../docs/research/cover-ranking.md?raw"
import journey from "../../../../../docs/research/journey.md?raw"
import walkthrough from "../../../../../docs/walkthrough.md?raw"
import alternatives from "../../../../../docs/alternatives.md?raw"
import repository from "../../../../../docs/repository.md?raw"
import { edges, nodes } from "../../canvas/graph.ts"

export interface Document {
  slug: string
  title: string
  description: string
  category: "Project" | "Research"
  status: "Reference" | "Working assumptions" | "Desk research" | "Draft"
  source: string
  text: string
}

const phaseIds = [
  { title: "Report and assess", ids: ["plan", "incident", "impact", "gap"] },
  { title: "Choose cover", ids: ["options", "pick", "left", "short"] },
  { title: "Ask and apply", ids: ["request", "answer", "recheck", "applied", "whole"] },
]
const titleOf = (id: string) => nodes.find(n => n.id === id)?.title ?? id
const workflow = `# Workflow

The existing main canvas, presented as a readable reference. Steps and branches below come directly from the same graph configuration. The approved workflow has five steps and four decisions. New incidents or updates can enter at any time. At shift start, an unresolved shortage or fit gap is recorded regardless of which request step it is in; cover can still be sought during the shift. See [the workflow details](workflow.md) and [the model](model.md) for the full definitions. The three prototype moments are implemented as states of the manager workspace; cover ranking and re-check explanations remain scenario samples.

${phaseIds.map(phase => `## ${phase.title}\n\n| Step or state | What happens |\n| --- | --- |\n${phase.ids.map(id => { const n = nodes.find(n => n.id === id)!; return `| **${n.title}** | ${n.description ?? "Decision: follow the matching branch below."} |` }).join("\n")}`).join("\n\n")}

## Decision branches

| From | Condition | Continue to |
| --- | --- | --- |
${edges.filter(e => e.label).map(e => `| ${titleOf(e.source)} | ${e.label} | ${titleOf(e.target)} |`).join("\n")}

## Prototype moments

| Moment | Screen | Current state |
| --- | --- | --- |
| Report an incident | [Open screen](/prototype/incident) | Interactive scenario |
| Choose cover | [Open screen](/prototype/cover) | Interactive scenario |
| Review and apply | [Open screen](/prototype/review) | Interactive scenario |

[Open the canvas](/flow) · [Read the manager journey](/documents/journey)
`

// Keep the full source wording; only organise its bullet list into a table.
const assumptionRows = [...assumptions.split("## Data and rules notes")[0]!.matchAll(/^- \*\*(.+?)\*\* (.+)$/gm)].map(([, topic, body]) => {
  const question = body?.match(/Question(?: for HR)?: ([\s\S]+)/)
  const basis = question ? body!.slice(0, question.index).trim() : body!
  return `| **${topic}** | ${basis} | ${question?.[1] ?? "Not specified in this note."} |`
})
const assumptionTable = `# Assumptions and questions\n\nWorking assumptions behind the mock ward and its February plan. Five design assumptions lead the source document; the additional rows below provide supporting data and rule notes. Statements marked verified below retain the wording of the source research; 2027 carry-over and local policies remain assumptions.\n\n## Assumption register\n\n| Topic | Current basis | Open question |\n| --- | --- | --- |\n${assumptionRows.join("\n")}\n\n## Supporting data notes\n\n${assumptions.split("## Data and rules notes")[1]?.trim() ?? ""}\n\n## Related research\n\n[Rules and evidence](/documents/rules) · [Manager journey](/documents/journey) · [Cover ranking](/documents/cover-ranking)`

export const documents: Document[] = [
  { slug: "brief", title: "Brief and context", description: "The problem, the expected delivery and the ward we are designing for.", category: "Project", status: "Reference", source: "docs/brief.md", text: brief + "\n\n## Ward context\n\n[Read the domain context](/documents/context) for staffing, shift minimums, rules and scope." },
  { slug: "context", title: "Domain context", description: "The surgical ward, staffing patterns and constraints used by the prototype.", category: "Project", status: "Working assumptions", source: "CONTEXT.md", text: context },
  { slug: "model", title: "Re-planning model", description: "Gap definitions, rule enforcement, cover comparison and request behaviour.", category: "Project", status: "Working assumptions", source: "docs/model.md", text: model },
  { slug: "scenarios", title: "Scenarios", description: "The afternoon absence and Sunday-night shortage used to examine the design.", category: "Project", status: "Reference", source: "docs/scenarios.md", text: scenarios },
  { slug: "workflow", title: "Workflow", description: "The current canvas as steps, states and decision tables.", category: "Project", status: "Reference", source: "apps/prototype/src/canvas/graph.ts", text: workflow },
  { slug: "assumptions", title: "Assumptions and questions", description: "What the mock data assumes, what the research supports and what still needs an answer.", category: "Project", status: "Working assumptions", source: "docs/assumptions.md", text: assumptionTable },
  { slug: "alternatives", title: "Alternatives", description: "Two other directions at low fidelity, against the roster workspace.", category: "Project", status: "Reference", source: "docs/alternatives.md", text: alternatives },
  { slug: "walkthrough", title: "Walkthrough", description: "A four-to-five-minute review outline, grounded in what the prototype currently shows.", category: "Project", status: "Draft", source: "docs/walkthrough.md", text: walkthrough },
  { slug: "repository", title: "Repository", description: "How the prototype is organised, how to run it and what is implemented.", category: "Project", status: "Reference", source: "docs/repository.md", text: repository },
  { slug: "rules", title: "Rules and evidence", description: "Five rule tiers, with source references and verified or assumed status.", category: "Research", status: "Desk research", source: "docs/rules.md", text: rules },
  { slug: "incidents", title: "Incident taxonomy", description: "Incident types, timing and their effects on the roster.", category: "Research", status: "Desk research", source: "docs/research/incidents.md", text: incidents },
  { slug: "competitors", title: "Competitor research", description: "Existing approaches compared against the manager’s work.", category: "Research", status: "Desk research", source: "docs/research/competitors.md", text: competitors },
  { slug: "cover-ranking", title: "Cover ranking", description: "Candidate bands, rule checks, ranking factors and request handling.", category: "Research", status: "Desk research", source: "docs/research/cover-ranking.md", text: ranking },
  { slug: "journey", title: "Manager journey", description: "The manager’s morning, the approved decisions and the three prototype moments.", category: "Research", status: "Desk research", source: "docs/research/journey.md", text: journey },
]

/** Resolve repository-relative document links without losing external source citations. */
export function localDocumentLinks(text: string): string {
  return text.replace(/\]\(([^\s)]+\.md)(#[^)]*)?\)/g, (original: string, href: string, hash = "") => {
    if (/^https?:/.test(href)) return original
    const file = href.split("/").at(-1)
    const target = documents.find(d => d.source.split("/").at(-1) === file)
    return target ? `](/documents/${target.slug}${hash})` : `](https://github.com/ayokaayo/bloc/blob/main/${href.startsWith("../") ? href.slice(3) : "docs/" + href}${hash})`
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
