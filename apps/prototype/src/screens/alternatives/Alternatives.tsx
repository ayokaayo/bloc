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
        <p>The same incidents as the prototype, approached from a different starting point.<br />Both sketches are clickable.</p>
      </header>
      <section className="ba-verdict" aria-label="Conclusion">
        <p><strong>The roster stays the main direction.</strong> It keeps a change's surroundings in view, so the manager sees the monthly impact before applying it, which is what the brief stresses. The two alternatives below test different bets: that tracking unfinished work is the hard part, or that finding willing cover is.</p>
        <Link label="Full comparison and evidence" href="/documents/alternatives" iconEnd="arrow-right" style="label.md" />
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
        <div><dt><span className="ba-icon" data-tone="success"><Icon name="check-circle" size="md" color="success" /></span>Makes easier</dt><dd>{alt.strength}</dd></div>
        <div><dt><span className="ba-icon" data-tone="warning"><Icon name="alert-triangle" size="md" color="warning" /></span>Tradeoff</dt><dd>{alt.tradeoff}</dd></div>
        <div><dt><span className="ba-icon" data-tone="info"><Icon name="search" size="md" color="info" /></span>What we'd test</dt><dd>{alt.test}</dd></div>
      </dl>
    </section>
  )
}
