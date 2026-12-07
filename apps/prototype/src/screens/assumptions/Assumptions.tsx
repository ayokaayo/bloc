import { Icon, Link } from "@dna/web"
import type { ComponentProps } from "react"
import { OVERVIEW } from "../../routes.ts"
import "./assumptions.css"

/** Deliverable 4. The same five as docs/assumptions.md: keep them in step. */
const ASSUMPTIONS = [
  {
    claim: "We built the scenario ourselves.",
    detail: "Ward size, staffing numbers and incidents are plausible estimates. Spanish and Catalan labour law was sourced as a reference.",
    ifWrong: "Easy to swap the data, though the conclusions could shift.",
    ask: [{ who: "Nursing management and IT", q: "How is this context stored and kept current, when staff, rules and demand change so often?" }],
  },
  {
    claim: "Managers work on desktop, and nurses answer on their phone.",
    detail: "Absences arrive through the nurse app, and cover requests are answered there too.",
    ifWrong: "Managers need a phone-first flow, and calls or messages must still be typed in by hand.",
    ask: [{ who: "Ward managers", q: "Where are you normally when a sick-leave call comes in?" }, { who: "Nurses", q: "How do you receive cover requests today, and what would be the ideal channel?" }],
  },
  {
    claim: "Staffing levels and minimums are hospital policy.",
    detail: "The base plan staffs one spare nurse above each shift's minimum.",
    ifWrong: "Gaps, priorities and \"leave it open\" are measured against the wrong line.",
    ask: [{ who: "Nursing management", q: "How are staffing levels and minimums normally set, and by whom?" }],
  },
  {
    claim: "Losing the spare is a choice, not an emergency.",
    detail: "At minimum staffing, covering or leaving it open is the manager's call, with no reason required.",
    ifWrong: "Margin gaps become mandatory work and leaving them open needs a reason or approval.",
    ask: [{ who: "Ward managers", q: "Are minimums a hard limit or a reference?" }, { who: "Nurses", q: "The last time your shift ran at its minimum, what did you have to leave undone?" }],
  },
  {
    claim: "One manager handles every incident and approves agency cost.",
    detail: "No second approval role or out-of-hours hand-off is modelled.",
    ifWrong: "Agency options need a second approver, and nights or weekends need a hand-off.",
    ask: [{ who: "Nursing management", q: "Who handles a sick call at 19:00 on a Sunday, and who must approve agency cost?" }],
  },
]

export const GOT_WRONG: { icon: ComponentProps<typeof Icon>["name"]; title: string; text: string }[] = [
  { icon: "list-checks", title: "Bulk approvals don't scale", text: "Shift-by-shift cover works for a few days, while long absences multiply into tedious one-by-one approvals." },
  { icon: "calendar", title: "Too much rests on the roster", text: "The Incidents view helps, but most decisions still happen inside a dense grid." },
  { icon: "brain", title: "Cognitive load is high", text: "Managers decide under time pressure, and the interface still asks them to parse a lot at once." },
  { icon: "mobile", title: "No mobile experience", text: "A major gap for managers on the ward floor, left out due to time." },
  { icon: "lightbulb", title: "Few other directions explored", text: "Self-pick shifts, exception-only auto-fill, or predictive staffing could have led somewhere stronger." },
]

export function AssumptionsPage() {
  return (
    <>
      <nav className="as-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav>
      <main className="as-page">
        <header className="as-intro">
          <span className="as-eyebrow">Deliverable 4 · Assumptions</span>
          <h1>Assumptions and questions</h1>
          <p>These decisions rest mostly on desk research and informal conversations with registered nurses.</p>
        </header>
        <ol className="as-list">
          {ASSUMPTIONS.map((a, i) => (
            <li key={a.claim} className="as-card">
              <div className="as-claim">
                <span className="as-n">Assumption {i + 1}</span>
                <h2>{a.claim}</h2>
                <p>{a.detail}</p>
                <div className="as-wrong">
                  <span className="as-icon" data-tone="warning"><Icon name="alert-triangle" size="md" color="warning" /></span>
                  <div><span className="as-label" data-tone="warning">If wrong</span><p>{a.ifWrong}</p></div>
                </div>
              </div>
              <div className="as-ask">
                <span className="as-ask-label"><span className="as-icon" data-tone="info"><Icon name="chat" size="md" color="info" /></span><span className="as-label" data-tone="info">What we'd ask</span></span>
                {a.ask.map((q) => <figure key={q.who} className="as-q"><blockquote>{q.q}</blockquote><figcaption>{q.who}</figcaption></figure>)}
              </div>
            </li>
          ))}
        </ol>
        <section className="as-reflect" aria-labelledby="as-reflect-title">
          <header>
            <h2 id="as-reflect-title">What I think I got wrong <span aria-hidden>🥲</span></h2>
            <p>Where this design falls short and what I would tackle first with more time.</p>
          </header>
          <ul>
            {GOT_WRONG.map((w) => <li key={w.title}><span className="as-icon" data-tone="warning"><Icon name={w.icon} size="lg" color="warning" /></span><strong>{w.title}</strong><p>{w.text}</p></li>)}
          </ul>
        </section>
      </main>
    </>
  )
}
