import { Icon, Link, Tabs } from "@dna/web"
import type { ReactNode } from "react"
import { OVERVIEW } from "../../routes.ts"
import { alternativeA, CoverageBoard } from "./codex/CoverageBoard.tsx"
import { alternativeB, AlternativeB } from "./claude/AlternativeB.tsx"
import "./alternatives.css"

/** Deliverable 3, on its own page. */
export function AlternativesPage() {
  return <><nav className="ba-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav><Alternatives /></>
}

type Alternative = typeof alternativeA

export function Alternatives() {
  return (
    <main className="ba-page">
      <header className="ba-intro">
        <span className="ba-eyebrow">Deliverable 3 · Low fidelity</span>
        <h1>Two alternative directions</h1>
      </header>
      <section className="ba-verdict" aria-label="Conclusion">
        <p><strong>The roster stays the main direction.</strong> Keeping surrounding shifts in view shows monthly impact before applying a change. These two clickable sketches test different starting points: tracking unfinished work, or finding willing cover.</p>
        <Link label="Full comparison and evidence" href="/documents/alternatives" external style="label.md" />
      </section>
      <Tabs label="Alternative" variant="line" tabs={[{ id: "a", label: "A · Coverage board" }, { id: "b", label: "B · Open-shift offers" }]}>
        <Direction alt={alternativeA}><CoverageBoard /></Direction>
        <Direction alt={alternativeB}><AlternativeB /></Direction>
      </Tabs>
    </main>
  )
}

function Direction({ alt, children }: { alt: Alternative; children: ReactNode }) {
  return (
    <section className="ba-direction" aria-label={alt.title}>
      <div className="ba-lead">
        <h2>{alt.question}</h2>
        <p>{alt.premise}</p>
      </div>
      {children}
      <dl className="ba-points" aria-label="Conclusions">
        <div><dt><span className="ba-icon" data-tone="success"><Icon name="check-circle" size="md" color="success" /></span>Improvement opportunity</dt><dd>{alt.strength}</dd></div>
        <div><dt><span className="ba-icon" data-tone="warning"><Icon name="alert-triangle" size="md" color="warning" /></span>Tradeoff</dt><dd>{alt.tradeoff}</dd></div>
        <div><dt><span className="ba-icon" data-tone="info"><Icon name="search" size="md" color="info" /></span>What we'd test</dt><dd>{alt.test}</dd></div>
      </dl>
    </section>
  )
}
