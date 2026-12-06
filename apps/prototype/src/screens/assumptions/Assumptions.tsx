import { Icon, Link } from "@dna/web"
import { OVERVIEW } from "../../routes.ts"
import "./assumptions.css"

/** Deliverable 4. The same five as docs/assumptions.md: keep them in step. */
const ASSUMPTIONS = [
  {
    claim: "Managers re-plan at a desk; nurses use their phone.",
    detail: "Absences arrive from the nurse's app, and nurses answer cover requests there.",
    ifWrong: "The manager's side needs a phone-first flow, and absences still arrive by call and must be typed in.",
    ask: [{ who: "Ward managers", q: "Where are you when a sick call comes in?" }, { who: "Nurses", q: "Would you answer a cover request from an app?" }],
  },
  {
    claim: "Minimums are hospital policy, and one spare nurse per shift is the aim.",
    detail: "No binding nurse-to-patient ratio applies, so 5, 4 and 3 nurses are the hospital's floor and one above is a goal.",
    ifWrong: "Gaps, priorities and the \"leave it open\" option are measured against the wrong line.",
    ask: [{ who: "Nursing management", q: "Who sets the minimums, and is one spare per shift what you plan for?" }],
  },
  {
    claim: "Losing the spare is a choice, not an emergency.",
    detail: "When a shift drops to its minimum, the manager decides whether to cover it, and leaving it open needs no reason.",
    ifWrong: "Margin gaps become mandatory work and \"leave it open\" needs a reason or approval.",
    ask: [{ who: "Ward managers", q: "When a shift is down to its minimum, do you look for cover or wait?" }],
  },
  {
    claim: "Sundays off and confirmed vacation can't be given up, and short-notice changes are always a request.",
    detail: "Bloc blocks the first, and any change inside 5 days becomes a request the nurse can refuse.",
    ifWrong: "More nurses become eligible, and some cover could be assigned rather than asked.",
    ask: [{ who: "HR", q: "Can a nurse agree to a third Sunday in four, and can short-notice cover ever be required?" }],
  },
  {
    claim: "One manager handles every incident and approves agency cost on the spot.",
    detail: "The brief speaks of managers only, so Bloc has a single role that also books agency nurses.",
    ifWrong: "Agency options need an approval step and a second role, and out-of-hours incidents need a hand-off.",
    ask: [{ who: "Nursing management", q: "Who handles a sick call at 19:00 on a Sunday, and who must approve agency cost?" }],
  },
]

export function AssumptionsPage() {
  return (
    <>
      <nav className="as-back" aria-label="Back"><Link label="Overview" href={OVERVIEW} iconStart="arrow-left" style="label.md" /></nav>
      <main className="as-page">
        <header className="as-intro">
          <span className="as-eyebrow">Deliverable 4 · Five assumptions</span>
          <h1>Assumptions and questions</h1>
          <p>Mostly desk research, plus one informal conversation with a former ward nurse. No manager was interviewed.<br />These five assumptions shape the design: if one is wrong, the design changes.</p>
        </header>
        <ol className="as-list">
          {ASSUMPTIONS.map((a, i) => (
            <li key={a.claim} className="as-card">
              <div className="as-claim">
                <span className="as-n">{String(i + 1).padStart(2, "0")}</span>
                <h2>{a.claim}</h2>
                <p>{a.detail}</p>
                <p className="as-wrong"><span className="as-icon" data-tone="warning"><Icon name="alert-triangle" size="md" color="warning" /></span><span><strong>If wrong:</strong> {a.ifWrong}</span></p>
              </div>
              <div className="as-ask">
                <span className="as-ask-label"><span className="as-icon" data-tone="info"><Icon name="chat" size="md" color="info" /></span>What we'd ask</span>
                {a.ask.map((q) => <div key={q.who}><span className="as-who">{q.who}</span><p>{q.q}</p></div>)}
              </div>
            </li>
          ))}
        </ol>
        <footer className="as-foot">
          <Link label="Data and rules notes behind the mock ward" href="/documents/data-notes" iconEnd="arrow-right" style="label.md" />
        </footer>
      </main>
    </>
  )
}
