import { Icon, Link } from "@dna/web"
import { OVERVIEW } from "../../routes.ts"
import "../assumptions/assumptions.css"
import "./ai-tools.css"

/** The brief asks which AI-assisted tools were used. Same three as docs/ai-tools.md. */
const TOOLS = [
  { name: "Claude Code", icon: "terminal", tone: "warning", use: "Set up the scenario, researched the legal framing and gathered the context." },
  { name: "Codex", icon: "code", tone: "info", use: "Ran adversarial reviews and generated the staff portraits." },
  { name: "DNA", icon: "dna", tone: "success", use: "My own design harness and prototyping tool. Every screen is built from it." },
] as const

export function AiToolsPage() {
  return (
    <>
      <nav className="as-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav>
      <main className="as-page">
        <header className="as-intro">
          <span className="as-eyebrow">Tools</span>
          <h1>AI tools used</h1>
        </header>
        <ul className="ai-list">
          {TOOLS.map((t) => (
            <li key={t.name} className="ai-card">
              <span className="ai-icon" data-tone={t.tone}><Icon name={t.icon} size="lg" color={t.tone} /></span>
              <h2>{t.name}</h2>
              <p>{t.use}</p>
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
