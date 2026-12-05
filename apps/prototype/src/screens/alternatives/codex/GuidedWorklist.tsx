import { Button } from "@dna/web"
import { useRef, useState } from "react"
import "./guided-worklist.css"

export const alternativeA = {
  title: "Guided worklist",
  premise: "Start with the next decision, rather than the month. One incident becomes one action card.",
  strength: "Easy to resume after an interruption: what needs attention, the proposed action and the next step stay explicit.",
  tradeoff: "The recommendation gets most of the attention. A manager may miss a better option or an effect elsewhere in the month.",
  test: "After an interruption and a declined request, can the manager resume correctly and explain why moving Sofia costs a spare?",
}

type Phase = "queue" | "proposal" | "waiting" | "accepted" | "applied" | "left" | "attention"

/** A bounded interactive storyboard: scenario facts, not a second planning engine. */
export function GuidedWorklist() {
  const [phase, setPhase] = useState<Phase>("queue")
  const [nurse, setNurse] = useState<"Ainhoa" | "Jordi">("Ainhoa")
  const [compare, setCompare] = useState(false)
  const [declined, setDeclined] = useState<string[]>([])
  const decision = useRef<HTMLHeadingElement>(null)
  const response = useRef<HTMLHeadingElement>(null)
  const sent = phase === "waiting" || phase === "accepted" || phase === "applied"
  const done = phase === "applied"
  const left = phase === "left"
  const next = () => { setPhase("proposal"); decision.current?.focus({ preventScroll: true }) }
  const reset = () => { setPhase("queue"); setNurse("Ainhoa"); setDeclined([]); setCompare(false) }
  const no = () => {
    setDeclined((names) => [...names, nurse])
    if (nurse === "Ainhoa") { setNurse("Jordi"); next() }
    else setPhase("attention")
  }
  const stateLabel = done ? "Covered" : left ? "Left open" : phase === "waiting" ? "Waiting for an answer" : phase === "accepted" ? "Ready for review" : "Needs a decision"

  return (
    <div className="aw-direction">
      <div className="aw-controls"><span>Read left to right. Try a yes, or a decline followed by the next suggestion.</span><Button label="Reset worklist sketch" size="sm" onPress={reset} /></div>
      <div className="aw-storyboard">
        <section className="aw-stage" aria-labelledby="aw-queue-title">
          <header><span>01 · Start from the work</span><h3 id="aw-queue-title">What needs me next?</h3></header>
          <div className="aw-wireframe">
            <div className="aw-appbar"><strong>Bloc / Worklist</strong><span>Wed 10 Feb</span></div>
            <div className="aw-page">
              <h4>My next decisions</h4>
              <div className="aw-counts"><span><strong>{done || left || phase === "waiting" ? 0 : 1}</strong> to act on</span><span><strong>{phase === "waiting" ? 1 : 0}</strong> waiting</span></div>
              <article className="aw-card">
                <div className="aw-tags"><span>Soon</span><span>{stateLabel}</span></div>
                <h5>One fewer nurse this afternoon</h5>
                <p>Sergi cannot work · 15:00–23:00</p>
                <div className="aw-coverage"><strong>{done ? "5" : "4"} / 5</strong><span>nurses · minimum 4</span></div>
                <p>{done ? "Cover applied. The afternoon has its spare again." : "Minimum met, but no spare if another nurse is absent."}</p>
                {!sent && !left && phase !== "attention" && <Button label="Review next action" onPress={next} />}
                {phase === "waiting" && <p><strong>{nurse} has been asked.</strong><br />Answer by 10:20. The plan is unchanged.</p>}
                {phase === "accepted" && <Button label="Review the answer" onPress={() => response.current?.focus({ preventScroll: true })} />}
                {left && <p>Decision logged. This gap stays visible as the shift approaches.</p>}
                {phase === "attention" && <p>Both illustrated requests were declined. Review the remaining candidates in the full options list, or leave this margin gap open.</p>}
              </article>
              {left && <Button label="Reopen the gap" onPress={() => declined.length >= 2 ? setPhase("attention") : next()} />}
              <p className="aw-muted">Waiting requests leave the action queue, but stay in the worklist.</p>
            </div>
          </div>
          <p className="aw-annotation">The entry point is a queue, not a calendar. This card carries enough context to resume interrupted work.</p>
        </section>
        <section className="aw-stage" aria-labelledby="aw-decision-title">
          <header><span>02 · One suggested action</span><h3 id="aw-decision-title" tabIndex={-1} ref={decision}>What should I do?</h3></header>
          <div className="aw-wireframe">
            <div className="aw-appbar"><strong>Afternoon / 10 Feb</strong><span>Choose cover</span></div>
            <div className="aw-page">
              {declined.length > 0 && <p className="aw-note" role="status">{declined.join(" and ")} declined. {declined.length >= 2 ? "More options need review." : `${nurse} is next.`}</p>}
              <span className="aw-kicker">{declined.length >= 2 ? "Illustrated requests closed" : declined.length === 0 ? "Suggested next action" : "Next illustrated option"}</span>
              <h4>{declined.length >= 2 ? "Review other candidates" : `Ask ${nurse} for an extra shift`}</h4>
              <p>{nurse === "Ainhoa" ? "Furthest behind on her hours among the nurses with one extra shift this year." : "Next furthest behind on his hours; the same effect on this month."}</p>
              <div className="aw-card">
                <h5>If the cover is applied</h5>
                <dl className="aw-facts"><div><dt>Afternoon nurses</dt><dd>4 → 5</dd></div><div><dt>Shifts with no spare</dt><dd>6 → 5</dd></div><div><dt>Extra hours</dt><dd>+8 h</dd></div></dl>
                <p>Paid as hours still due. Other shifts stay unchanged.</p>
              </div>
              <Button label={compare ? "Hide comparison" : "Compare with moving Sofia"} size="sm" onPress={() => setCompare(!compare)} />
              {compare && <div className="aw-note"><h5>Sofia is already on the ward</h5><p>No extra hours, but the morning falls from 6 to 5 nurses and loses its spare. February still has 6 shifts with no spare.</p><strong>The convenient move costs resilience elsewhere.</strong></div>}
              <p className="aw-muted">Request: today 15:00–23:00, +8 h paid as hours still due. Answer by 10:20. The nurse can decline without a reason.</p>
              <div className="aw-actions">{declined.length < 2 && <Button label={`Send request to ${nurse}`} variant="primary" isDisabled={phase !== "proposal"} onPress={() => { setPhase("waiting"); response.current?.focus({ preventScroll: true }) }} />}<Button label="Leave this gap open" isDisabled={sent || left || phase === "queue"} onPress={() => { setPhase("left"); response.current?.focus({ preventScroll: true }) }} /></div>
              {phase === "queue" && <p className="aw-muted">Start with “Review next action” in screen 1.</p>}
            </div>
          </div>
          <p className="aw-annotation">The recommendation leads. A comparison is one action away, but the wider month is less visible than in the main design.</p>
        </section>
        <section className="aw-stage" aria-labelledby="aw-response-title">
          <header><span>03 · Return to the worklist</span><h3 id="aw-response-title" tabIndex={-1} ref={response}>What happens next?</h3></header>
          <div className="aw-wireframe">
            <div className="aw-appbar"><strong>Request / {nurse}</strong><span>{done ? "Applied" : "Follow up"}</span></div>
            <div className="aw-page" aria-live="polite">
              <h4>{done ? "Change applied" : phase === "accepted" ? `${nurse} said yes` : phase === "waiting" ? `Waiting for ${nurse}` : left ? "Gap left open" : "The answer returns here"}</h4>
              <p>{done ? "Plan version 2 · afternoon restored to 5 nurses. The nurse and shift team are notified." : phase === "accepted" ? "An agreement is ready. It still needs your review and an applied change." : phase === "waiting" ? "Answer by 10:20. Four nurses remain scheduled until cover is applied." : left ? "Four nurses remain scheduled. The minimum is met, and the decision is logged." : "Send the request from screen 2. A decline brings the next suggested action back to the queue."}</p>
              {phase === "accepted" && <div className="aw-card"><h5>Re-check before applying</h5><ul><li>The shift still needs cover.</li><li>{nurse} is still available.</li><li>Rest and monthly impact are unchanged.</li></ul><p className="aw-muted">Illustrated checks for this scenario.</p><Button label="Apply accepted cover" variant="primary" onPress={() => { setPhase("applied"); response.current?.focus({ preventScroll: true }) }} /></div>}
              {done && <dl className="aw-facts"><div><dt>Afternoon</dt><dd>5 / 5</dd></div><div><dt>No-spare shifts this month</dt><dd>5</dd></div></dl>}
              <div className="aw-note"><strong>Decline recovery</strong><p>Ainhoa says no → the gap returns to the action queue → Jordi is suggested. The roster stays unchanged throughout the request.</p></div>
            </div>
          </div>
          <div className="aw-simulation"><span>Sketch controls · simulate the nurse’s answer</span><div><Button label="Simulate yes" size="sm" isDisabled={phase !== "waiting"} onPress={() => { setPhase("accepted"); response.current?.focus({ preventScroll: true }) }} /><Button label="Simulate decline" size="sm" isDisabled={phase !== "waiting"} onPress={no} /></div></div>
          <p className="aw-annotation">Waiting and acceptance are explicit states. Only Apply closes this gap; a decline creates another action.</p>
        </section>
      </div>
      <details className="aw-stress"><summary>Stress case · Sunday night with no spare</summary><p>On 21 February, the same queue would put a shortage first: 2 nurses against a minimum of 3, priority Now. No ward option is allowed. The suggested action becomes asking agency nurses Ángela and Irene together after the manager approves each cost. Only one suitable acceptance is applied; the other request is withdrawn.</p><p>If neither covers it, the card stays actionable. At 23:00 it becomes “Started short”, with what was tried recorded. This variation is annotated here, rather than implemented as another flow.</p></details>
    </div>
  )
}
