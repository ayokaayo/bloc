import { Button } from "@dna/web"
import { useState } from "react"
import { alternativeA, GuidedWorklist } from "./codex/GuidedWorklist.tsx"
import { alternativeB, AlternativeB } from "./claude/AlternativeB.tsx"
import "./alternatives.css"

/** A comparison of interaction models. The sketches have their own bounded, disposable state. */
export function Alternatives() {
  const [direction, setDirection] = useState<"a" | "b">("a")
  const current = direction === "a" ? alternativeA : alternativeB
  return (
    <main className="ba-page">
      <header className="ba-intro"><span className="ba-eyebrow">Design exploration · two independent directions</span><h1>Same incident. Different ways to decide.</h1><p>The chosen prototype starts from the roster. These alternatives explore starting from the next action or from the outcome of each choice.</p></header>
      <aside className="ba-scenario"><strong>The shared task</strong><p>Sergi cannot work the afternoon of 10 February. Staffing falls from 5 to 4, still at the minimum. Covering with Ainhoa restores the spare; moving Sofia costs the morning its spare.</p><span>Low fidelity: rough screens, a few working transitions and scenario facts. These sketches do not change the main prototype.</span></aside>
      <div className="ba-picker" role="group" aria-label="Choose an alternative">
        <section data-active={direction === "a" ? "" : undefined}><span>Alternative A · Codex</span><h2>{alternativeA.title}</h2><p>{alternativeA.premise}</p><Button label="Explore Guided worklist" variant={direction === "a" ? "primary" : "secondary"} onPress={() => setDirection("a")} /></section>
        <section data-active={direction === "b" ? "" : undefined}><span>Alternative B · Claude</span><h2>{alternativeB.title}</h2><p>Compare the month after each possible change. Pursue one draft while the live plan stays separate.</p><Button label="Explore Plan futures" variant={direction === "b" ? "primary" : "secondary"} onPress={() => setDirection("b")} /></section>
      </div>
      <section className="ba-exploration" aria-label={current.title}>
        <div className="ba-reading"><strong>{direction === "a" ? "A · Codex" : "B · Claude"}</strong><span>Three-screen storyboard · switching directions resets that sketch</span></div>
        {direction === "a" ? <GuidedWorklist /> : <AlternativeB />}
      </section>
      <section className="ba-assessment" aria-label="Design assessment"><div><h2>What it makes easier</h2><p>{current.strength}</p></div><div><h2>The tradeoff</h2><p>{current.tradeoff}</p></div><div><h2>What we would test</h2><p>{current.test}</p></div></section>
      <section className="ba-choice"><span className="ba-eyebrow">Why the roster workspace remains the main direction</span><h2>The incident and the month need to stay together.</h2><p>The worklist makes the next action clear. Plan futures makes tradeoffs explicit. We kept the roster workspace because the manager can inspect the surrounding shifts while deciding, without opening another view or tracking multiple drafts. That is a design hypothesis to test with managers, not a research finding.</p><a href="/prototype">Return to the chosen prototype →</a></section>
    </main>
  )
}
