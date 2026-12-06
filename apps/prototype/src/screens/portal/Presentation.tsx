import { Button, Link } from "@dna/web"
import { useEffect, useState } from "react"
import { BlocLogo } from "./BlocLogo.tsx"
import "./portal.css"

const STOPS = [
  { id: "context", title: "The problem", time: "25 sec", href: "", note: "Managers plan a month ahead, then absorb incidents every day. Introduce the surgical ward and the goal: cover the shift without quietly damaging the rest of the month." },
  { id: "workflow", title: "The workflow", time: "20 sec", href: "/flow", note: "Follow Report → Impact → Options → Ask → Apply. Point out the decline loop and the option to leave a margin gap open. A nurse’s yes is not an applied change." },
  { id: "prototype", title: "The live prototype", time: "2 min 25 sec", href: "/prototype", note: "Restart demo. Sergi’s sick week opens three gaps: no-spare shifts 5 → 8. See impact → Find cover → Ask Ainhoa → Send request. Open Ainhoa’s phone, view her request and accept. Back to manager → Check and apply → Apply change. Spend about 20 seconds on the phone handoff. Applying today’s cover takes no-spare shifts to 7; two later gaps remain with Find cover actions. Point out cover or leave-open for each; do not repeat both flows. Compare Meritxell’s lost Thursday spare if time allows." },
  { id: "alternatives", title: "Two alternatives", time: "25 sec", href: "/alternatives", note: "The roster keeps monthly consequences in context: Meritxell’s cover costs tomorrow morning its spare. Coverage board tests tracking unfinished work; open-shift offers test finding willing cover. This comparison came after building the roster, not from user testing." },
  { id: "assumptions", title: "What needs validation", time: "20 sec", href: "/assumptions", note: "Pick one or two of the five assumptions: would nurses answer in the app, and when would a manager choose to leave a shift at its minimum? These are questions for the hospital, not established findings." },
  { id: "reflection", title: "What I learned", time: "25 sec", href: "", note: "Close on the tradeoffs. The early workflow was too elaborate; ranking weights looked more precise than their evidence. Call out long absences: individual shifts work here, but a coverage package across the affected period is the next direction. Explain where AI accelerated the work and where human validation is still needed." },
] as const
const stopAtHash = () => Math.max(0, STOPS.findIndex((s) => `#${s.id}` === window.location.hash))

/** Keeps visited resources mounted so a live demo survives moving to another presentation stop. */
export function Presentation() {
  const [index, setIndex] = useState(stopAtHash)
  const [visited, setVisited] = useState(() => new Set([stopAtHash()]))
  const [notes, setNotes] = useState(false)
  const stop = STOPS[index]!
  const go = (next: number) => {
    if (next < 0 || next >= STOPS.length) return
    setIndex(next)
    setVisited((seen) => new Set([...seen, next]))
    window.history.replaceState(null, "", `#${STOPS[next]!.id}`)
  }
  useEffect(() => {
    const update = () => { const next = stopAtHash(); setIndex(next); setVisited((seen) => new Set([...seen, next])) }
    window.addEventListener("hashchange", update)
    return () => window.removeEventListener("hashchange", update)
  }, [])
  return (
    <div className="bp-presentation">
      <header className="bp-presenter"><a className="bp-brand" href="/" aria-label="Bloc home"><BlocLogo size="sm" /></a><div className="bp-current"><strong>{index + 1} / {STOPS.length} · {stop.title}</strong><span>4–5 minutes · this part {stop.time}</span></div><div className="bp-presenter-actions"><Button label={notes ? "Hide speaker notes" : "Speaker notes"} size="sm" onPress={() => setNotes(!notes)} /><Button label="Previous" size="sm" isDisabled={index === 0} onPress={() => go(index - 1)} />{index < STOPS.length - 1 ? <Button label="Next" variant="primary" iconEnd="arrow-right" size="sm" onPress={() => go(index + 1)} /> : <Link label="Overview" href="/" style="label.sm" />}</div></header>
      <nav className="bp-stops" aria-label="Walkthrough chapters">{STOPS.map((s, i) => <button key={s.id} type="button" aria-current={index === i ? "step" : undefined} onClick={() => go(i)}><span>{i + 1}</span>{s.title}</button>)}</nav>
      {notes && <aside className="bp-speaker-notes" aria-label="Speaker notes"><p>{stop.note}</p>{stop.href && <Link label="Open this resource in a separate tab" href={stop.href} external style="label.sm" />}</aside>}
      <main className="bp-presentation-stage">
        {index === 0 && <section className="bp-slide"><span className="bp-eyebrow">The brief</span><h1>A month planned ahead.<br />A new incident every day.</h1><p className="bp-slide-lead">Help a nurse manager find cover, understand the monthly impact and adjust the roster without creating another problem.</p><div className="bp-slide-grid"><article><span>01</span><h2>See what changed</h2><p>An absence, a conflict or a change in demand interrupts the published plan.</p></article><article><span>02</span><h2>Make the tradeoff visible</h2><p>The easiest available nurse may leave another shift without its spare.</p></article><article><span>03</span><h2>Keep the decision clear</h2><p>A manager reviews the impact. A nurse agrees. Only then is the change applied.</p></article></div><p className="bp-slide-foot">Illustrative setting: one surgical ward · 32 beds · February 2027</p></section>}
        {STOPS.map((s, i) => s.href && visited.has(i) ? <iframe key={s.id} title={s.title} src={s.href} hidden={index !== i} /> : null)}
        {index === 5 && <section className="bp-slide"><span className="bp-eyebrow">Reflection & next steps</span><h1>Keep the reasoning visible.<br />Keep the prototype focused.</h1><div className="bp-slide-grid"><article><h2>What changed</h2><p>The workflow became five steps. Arbitrary weights became an explicit comparison order. The first alternatives were too close to the chosen flow, so we revisited the work itself.</p></article><article><h2>What I would test next</h2><p>Compare where managers struggle: monthly consequences, unfinished work or finding willing cover. Test the three directions with comparable incidents and interruptions.</p></article><article><h2>What time left out</h2><p>Bulk cover for long absences, direct staffing edits and broader sourcing. This demo resolves shifts individually, while a coverage package would need combined checks and each nurse’s consent. The first-shift ranking remains sampled.</p></article></div><div className="bp-ai-note"><h2>AI helped create and challenge the work.</h2><p>Claude Code orchestrated the agents and generated the mock data, context, scenario and research, all reviewed manually. Codex ran adversarial reviews, generated the portraits, and built one alternative and layout variants. DNA provided every component and UX pattern. Antigravity with Gemini Neon joined as a last-minute experiment for the brand mark, floating hero, final trim and adversarial collaboration with Claude. Desk research and prototypes still need validation with hospital staff.</p><Link label="Read the full reflection and tool record" href="/documents/walkthrough" external style="label.sm" /></div></section>}
      </main>
    </div>
  )
}
