import { Icon, Link } from "@dna/web"
import type { ComponentProps } from "react"
import { OVERVIEW } from "../../routes.ts"
import "./assumptions.css"

/** Deliverable 4. The same five as docs/assumptions.md: keep them in step. */
const ASSUMPTIONS = [
  {
    claim: "We built the scenario ourselves.",
    detail: "The ward, its staffing numbers and the incidents are ours, made from data we considered reasonable. The legal framing was sourced and used as a reference.",
    ifWrong: "The context is easy to adjust, but the conclusions would likely be different.",
    ask: [{ who: "Nursing management and IT", q: "How is this context stored and kept current, when staff, rules and demand change so often?" }],
  },
  {
    claim: "Management work is done on a desktop. Nurses use a mobile phone or direct messages.",
    detail: "Absences and time-off requests arrive entirely through an app, and nurses answer cover requests there too.",
    ifWrong: "The manager's side needs a phone-first flow, and absences still arrive by call or message and must be typed in.",
    ask: [{ who: "Ward managers", q: "Where are you normally when a sick-leave call comes in?" }, { who: "Nurses", q: "How do you receive cover requests today, and what would be the ideal channel?" }],
  },
  {
    claim: "Staffing levels and minimums are hospital policy.",
    detail: "The numbers in this study are made up, planned for one spare nurse per shift.",
    ifWrong: "Gaps, priorities and the \"leave it open\" option are measured against the wrong line.",
    ask: [{ who: "Nursing management", q: "How are staffing levels and minimums normally set, and by whom?" }],
  },
  {
    claim: "Losing the spare is a choice, not an emergency.",
    detail: "When a shift drops to its minimum, the manager decides whether to cover it, and leaving it open needs no reason.",
    ifWrong: "Margin gaps become mandatory work and \"leave it open\" needs a reason or approval.",
    ask: [{ who: "Ward managers", q: "Are minimums a hard limit or a reference?" }, { who: "Nurses", q: "The last time your shift ran at its minimum, what did you have to leave undone?" }],
  },
  {
    claim: "One manager handles every incident and approves agency cost on the spot.",
    detail: "Only managers are mentioned in the brief, so we assumed no further approval is needed.",
    ifWrong: "Agency options need an approval step and a second role, and out-of-hours incidents need a hand-off.",
    ask: [{ who: "Nursing management", q: "Who handles a sick call at 19:00 on a Sunday, and who must approve agency cost?" }],
  },
]

/** The owner's own view (2026-12-06); the walkthrough covers it too. */
const GOT_WRONG: { icon: ComponentProps<typeof Icon>["name"]; title: string; text: string }[] = [
  { icon: "list-checks", title: "Bulk approvals don't scale", text: "Covering a few days works. A long absence means approving many people, one decision at a time, and that multiplies into a very time-consuming process." },
  { icon: "calendar", title: "Too much rests on the roster", text: "The Incidents page helps, but the heavy lifting still happens in a crowded interface." },
  { icon: "brain", title: "Cognitive load is high", text: "Managers make important decisions in a rush, while other things compete for their attention. The design doesn't do enough to lighten that." },
  { icon: "mobile", title: "No mobile experience", text: "It's a big limitation, and there wasn't time to design it." },
  { icon: "lightbulb", title: "Few other directions explored", text: "Other starting points could have steered the project elsewhere, such as nurses picking up open shifts themselves, the system filling gaps on its own with the manager reviewing only exceptions, or planning ahead for likely absences." },
]

export function AssumptionsPage() {
  return (
    <>
      <nav className="as-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav>
      <main className="as-page">
        <header className="as-intro">
          <span className="as-eyebrow">Deliverable 4 · Assumptions</span>
          <h1>Assumptions, questions and improvements</h1>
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
            <p>Where this design falls short, and what I'd look at first with more time.</p>
          </header>
          <ul>
            {GOT_WRONG.map((w) => <li key={w.title}><span className="as-icon" data-tone="warning"><Icon name={w.icon} size="lg" color="warning" /></span><strong>{w.title}</strong><p>{w.text}</p></li>)}
          </ul>
        </section>
        <footer className="as-foot">
          <Link label="Data and rules notes behind the mock ward" href="/documents/data-notes" iconEnd="arrow-right" style="label.md" />
        </footer>
      </main>
    </>
  )
}
