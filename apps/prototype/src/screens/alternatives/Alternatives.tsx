import { Button, Link } from "@dna/web"
import { OVERVIEW } from "../../routes.ts"
import { useState } from "react"
import { alternativeA, CoverageBoard } from "./codex/CoverageBoard.tsx"
import { alternativeB, AlternativeB } from "./claude/AlternativeB.tsx"
import "./alternatives.css"

/** Deliverable 3, on its own page. */
export function AlternativesPage() {
  return <><nav className="ba-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav><Alternatives /></>
}

export function Alternatives() {
  const [direction, setDirection] = useState<"a" | "b">("a")
  const current = direction === "a" ? alternativeA : alternativeB
  return (
    <main className="ba-page">
      <header className="ba-intro"><span className="ba-eyebrow">Design exploration · two independent directions</span><h1>Three ways into the same problem.</h1><p>The roster starts from assignments. A coverage board starts from unresolved work. Open-shift offers start from nurses’ willingness to help.</p></header>
      <section className="ba-choice ba-choice-lead" aria-labelledby="ba-choice-title"><span className="ba-eyebrow">Why we chose the roster</span><h2 id="ba-choice-title">Change the plan with its surroundings visible.</h2><p>The brief stresses monthly impact and avoiding problems elsewhere. Meritxell can fill today’s afternoon gap, but must give up tomorrow morning to keep her rest, removing that shift’s spare. The roster keeps both shifts in view; the impact preview explains the consequence.</p><p><strong>A starting hypothesis, not a proven winner.</strong> We built the roster before fully developing these alternatives. This is a retrospective comparison, not a claim that user testing selected it.</p><details><summary>What would change our choice?</summary><p>If managers mainly lose track of unfinished work, lead with the coverage board. If finding willing cover takes most of their time, lead with open-shift offers. Test all three against comparable incidents, including interruptions and monthly consequences.</p></details></section>
      <aside className="ba-scenario"><strong>Low fidelity: test the mechanism</strong><p>Three rough frames per direction, with a few working transitions. Coverage board uses the Sunday-night shortage plus a labelled illustrative second need. Open-shift offers handles the first of three gaps from Sergi’s sick week.</p><span>Sample eligibility, ranking and re-checks. Separate sketch state; neither changes the main prototype. These are credible backups, not validated findings.</span></aside>
      <div className="ba-picker" role="group" aria-label="Choose an alternative">
        <section data-active={direction === "a" ? "" : undefined}><span>Alternative A · Codex</span><h2>{alternativeA.title}</h2><p>{alternativeA.premise}</p><Button label="Explore Coverage board" variant={direction === "a" ? "primary" : "secondary"} onPress={() => setDirection("a")} /></section>
        <section data-active={direction === "b" ? "" : undefined}><span>Alternative B · Claude</span><h2>{alternativeB.title}</h2><p>Publish a staffing need. Nurses respond; the manager reviews the best fit and applies cover.</p><Button label="Explore Open-shift offers" variant={direction === "b" ? "primary" : "secondary"} onPress={() => setDirection("b")} /></section>
      </div>
      <section className="ba-exploration" aria-label={current.title}>
        <div className="ba-reading"><strong>{direction === "a" ? "A · Codex" : "B · Claude"}</strong><span>Three-screen storyboard · switching directions resets that sketch</span></div>
        {direction === "a" ? <CoverageBoard /> : <AlternativeB />}
      </section>
      <section className="ba-assessment" aria-label="Design assessment"><div><h2>What it makes easier</h2><p>{current.strength}</p></div><div><h2>The tradeoff</h2><p>{current.tradeoff}</p></div><div><h2>What we would test</h2><p>{current.test}</p></div></section>
      <section className="ba-choice"><h2>Different priorities. The same monthly plan.</h2><p>The coverage board prioritises follow-up; offers change how willingness is discovered. The roster prioritises direct inspection of assignments. Each needs a way to understand monthly consequences before applying a change.</p><a href="/documents/alternatives">Read the comparison, evidence and design decisions →</a><a href="/prototype">Return to the chosen prototype →</a></section>
    </main>
  )
}
