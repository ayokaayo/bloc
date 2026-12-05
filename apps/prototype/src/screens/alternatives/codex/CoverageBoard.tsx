import { Button } from "@dna/web"
import { useRef, useState } from "react"
import "./coverage-board.css"

export const alternativeA = {
  title: "Coverage board",
  premise: "Start from staffing needs. Keep several gaps, outstanding requests and follow-up deadlines in one place.",
  strength: "Resume unfinished work after an interruption. A waiting request stays visible, and a missed deadline brings the need back for attention.",
  tradeoff: "Individual working patterns are less visible. The manager depends on an accurate impact summary and may need to open the roster for context.",
  test: "With two disruptions and a request timeout, does the manager miss fewer gaps and resume correctly? Can they still explain the effect on other shifts?",
}

type Phase = "open" | "waiting" | "accepted" | "expired" | "applied"
type Need = "night" | "morning"
const time = (minutes: number) => `${(Math.floor(minutes / 60) % 24).toString().padStart(2, "0")}:${(minutes % 60).toString().padStart(2, "0")}`

/** A bounded operational storyboard, deliberately independent of the roster's state. */
export function CoverageBoard() {
  const [selected, setSelected] = useState<Need>("night")
  const [phase, setPhase] = useState<Phase>("open")
  const [clock, setClock] = useState(19 * 60)
  const [deadline, setDeadline] = useState(19 * 60 + 15)
  const [morningLeft, setMorningLeft] = useState(false)
  const [winner, setWinner] = useState<"Ángela" | "Irene">("Ángela")
  const [requestStart, setRequestStart] = useState(1380)
  const [history, setHistory] = useState<string[]>([])
  const decision = useRef<HTMLHeadingElement>(null)
  const followup = useRef<HTMLHeadingElement>(null)
  const board = useRef<HTMLHeadingElement>(null)
  const running = clock >= 23 * 60 && phase !== "applied"
  const ended = clock >= 1860 && phase !== "applied"
  const nightAction = !ended && phase !== "waiting" && phase !== "applied"
  const repliesPending = clock >= deadline ? 0 : phase === "waiting" ? 2 : phase === "accepted" ? 1 : 0
  const coverStart = phase === "waiting" || phase === "accepted" || phase === "applied" ? requestStart : Math.max(clock, 1380)
  const hours = Math.max(0, (1860 - coverStart) / 60)
  const cost = (rate: number) => `€${(hours * rate).toLocaleString("en-IE", { maximumFractionDigits: 2, minimumFractionDigits: hours * rate % 1 ? 2 : 0 })}`
  const record = (event: string) => setHistory((items) => [...items, event])
  const open = (need: Need) => { setSelected(need); decision.current?.focus({ preventScroll: true }) }
  const reset = () => { setSelected("night"); setPhase("open"); setClock(1140); setDeadline(1155); setMorningLeft(false); setWinner("Ángela"); setRequestStart(1380); setHistory([]); board.current?.focus({ preventScroll: true }) }
  const ask = () => {
    setRequestStart(Math.max(clock, 1380)); setDeadline(Math.min(clock + 15, 1860)); setPhase("waiting")
    record(`${time(clock)} · Ángela and Irene asked; ${time(Math.max(clock, 1380))}–07:00 at the approved hourly rates. One nurse needed.`)
    followup.current?.focus({ preventScroll: true })
  }
  const expire = () => {
    setClock(deadline); setPhase("expired")
    record(`${time(deadline)} · Neither replied. Requests closed; the shortage still needs attention.`)
    if (clock < 1380 && deadline >= 1380) record("23:00 · Shift started with 2 nurses, minimum 3. Unresolved shortage recorded; sourcing continues.")
    if (deadline >= 1860) record("07:00 · Night shift ended with an unresolved shortage. Keep the record; no remaining night hours to fill.")
    board.current?.focus({ preventScroll: true })
  }
  const startShift = () => {
    if (phase === "waiting") { setPhase("expired"); record(`${time(deadline)} · Neither replied. Requests closed before shift start.`) }
    if (phase === "accepted" && clock < deadline) record(`${time(deadline)} · The other request expired. The timely agreement still needs review.`)
    setClock(1380)
    record("23:00 · Shift started with 2 nurses, minimum 3. Unresolved shortage recorded; sourcing continues.")
    board.current?.focus({ preventScroll: true })
  }
  const accept = (name: "Ángela" | "Irene") => { setWinner(name); setPhase("accepted"); record(`${time(clock)} · ${name} agreed. Cover has not been applied.`); followup.current?.focus({ preventScroll: true }) }
  const apply = () => { setPhase("applied"); record(`${time(clock)} · ${winner} applied for ${time(requestStart)}–07:00. ${clock < deadline ? "Other request withdrawn" : "Other request already expired"}; nurse and shift team notified.`); followup.current?.focus({ preventScroll: true }) }

  return (
    <div className="aw-direction">
      <div className="aw-controls"><span>Try: ask for night cover → review the morning → advance to the deadline → resume the night.</span><Button label="Reset coverage sketch" size="sm" onPress={reset} /></div>
      <p className="aw-annotation">Scenario B: Sunday 21 February. The second need is an illustrative training incident on Monday 22 February, added to test interruption and recovery. Figures and checks are scenario samples.</p>
      <div className="aw-storyboard">
        <section className="aw-stage" aria-labelledby="aw-board-title">
          <header><span>01 · All unresolved work</span><h3 id="aw-board-title" ref={board} tabIndex={-1}>Which shift needs me?</h3></header>
          <div className="aw-wireframe"><div className="aw-appbar"><strong>Coverage / Surgical ward</strong><span>{clock >= 1440 ? "Mon 22 Feb" : "Sun 21 Feb"} · {time(clock)}</span></div><div className="aw-page">
            <div className="aw-counts" aria-live="polite"><span>{Number(nightAction) + Number(!morningLeft)} to act on</span><span>{repliesPending} {repliesPending === 1 ? "reply" : "replies"} pending</span><span>{Number(phase !== "applied") + 1} unresolved</span></div>
            <article className="aw-card" data-need="night" data-selected={selected === "night" || undefined}>
              <div className="aw-tags"><span>{phase === "applied" ? "Previous shortage" : ended ? "Recorded shortage" : "Now · shortage"}</span><span>{phase === "applied" ? "Minimum restored" : ended ? "Ended short" : running ? "Running short" : "Below minimum"}</span></div>
              <h4>21 February · Night</h4><p>21 Feb · 23:00–07:00<br />Montserrat’s sick leave</p><div className="aw-coverage"><strong>{phase === "applied" ? 3 : 2} / 3</strong><span>nurses / minimum · target 4</span></div>
              <p><strong>{phase === "waiting" ? `Waiting · answer by ${time(deadline)}` : phase === "accepted" ? `${winner} said yes · review needed` : phase === "expired" ? "Timed out · follow up" : phase === "applied" ? `${winner} applied from ${time(requestStart)} · no spare` : "No request sent"}</strong></p>
              {phase === "applied" && clock >= 1380 && <p>Earlier shortage remains logged; cover does not change the past.</p>}
              <Button label="Review night shortage" size="sm" onPress={() => open("night")} />
            </article>
            <article className="aw-card" data-need="morning" data-selected={selected === "morning" || undefined}>
              <div className="aw-tags"><span>Soon · margin</span><span>{morningLeft ? "Left open" : "Needs a decision"}</span></div><h4>22 February · Morning</h4><p>22 Feb · 07:00–15:00<br />Illustrative training conflict</p><div className="aw-coverage"><strong>5 / 6</strong><span>nurses / target · minimum 5</span></div><p>{morningLeft ? "Decision logged. The missing spare remains visible." : "Minimum met, but one spare lost."}</p><Button label="Review morning margin" size="sm" onPress={() => open("morning")} />
            </article>
            <p className="aw-muted">Waiting describes the request. It does not mean the shift is covered.</p>
          </div></div><p className="aw-annotation">Needs are grouped by affected shift, not by nurse. A single absence may create several needs; several incidents may affect one shift.</p>
        </section>
        <section className="aw-stage" aria-labelledby="aw-decision-title">
          <header><span>02 · Work on one need</span><h3 id="aw-decision-title" ref={decision} tabIndex={-1}>What changes if I act?</h3></header>
          <div className="aw-wireframe aw-decision"><div className="aw-appbar"><strong>{selected === "night" ? "Night / 21 Feb" : "Morning / 22 Feb"}</strong><span>Month consequences</span></div><div className="aw-page">
            {selected === "morning" && <><h4>The morning still meets minimum</h4><p>The illustrative training conflict takes 22 February morning from 6 nurses to 5. There is no spare, but no shortage.</p><div className="aw-note"><h5>If left open</h5><p>22 Feb morning stays 5 / minimum 5. No nurse is moved and no extra hours are added. Tonight’s request is unaffected.</p></div><Button label={morningLeft ? "Reopen morning decision" : "Leave morning margin open"} onPress={() => { setMorningLeft(!morningLeft); record(`${time(clock)} · 22 Feb morning margin ${morningLeft ? "reopened" : "left open; minimum met"}.`); decision.current?.focus({ preventScroll: true }) }} /><p className="aw-muted">This frame illustrates logging a margin decision. Finding morning cover is outside this sketch.</p></>}
            {selected === "night" && <>
              <h4>{phase === "applied" ? "Minimum restored, no spare" : ended ? "The night ended short" : running ? "The shift has started short" : "Ask the two eligible agency nurses"}</h4>
              <p>No ward option passes the sample checks: the Sunday rule, rest or confirmed leave blocks them. Ángela and Irene are the two eligible agency options.</p>
              <div className="aw-card"><h5>Ángela · best fit</h5><p>14 shifts on this ward · €38/h<br />{hours} hours · {cost(38)} if applied</p><h5>Irene</h5><p>New to this ward · €34/h<br />{hours} hours · {cost(34)} if applied</p></div>
              <div className="aw-note"><h5>Cover from {time(coverStart)} to 07:00</h5><dl className="aw-facts"><div><dt>21 Feb night</dt><dd>2 → 3 nurses</dd></div><div><dt>22 Feb morning</dt><dd>Stays at 5</dd></div><div><dt>Agency hours</dt><dd>+{hours} h</dd></div></dl><p>No ward nurse is moved. The covered hours return to minimum; the morning’s missing spare stays unresolved. Earlier uncovered hours remain in the record.</p></div>
              {phase === "expired" && <p role="status">Deadline {time(deadline)} passed with no reply. Previous requests are closed; a late yes would need a fresh availability check and request.</p>}
              {(phase === "open" || phase === "expired") && !ended && <Button label={phase === "open" ? "Approve costs and ask both" : "Ask both again"} variant="primary" onPress={ask} />}
              {phase === "waiting" && <p>Both asked · due {time(deadline)}. Work on another need while you wait.</p>}
              {phase === "accepted" && <Button label="Review accepted cover" onPress={() => followup.current?.focus({ preventScroll: true })} />}
              {running && <p>{ended ? "The night shift has ended. The shortage stays in the record; there are no remaining hours to cover." : "The shortage is logged at 23:00. These nurses have not declined: a fresh request can still seek cover for the remaining hours. No clinical response is prescribed here."}</p>}
            </>}
          </div></div><p className="aw-annotation">The affected dates and consequences stay explicit. Full individual working patterns remain a reason to consult the roster.</p>
        </section>
        <section className="aw-stage" aria-labelledby="aw-followup-title">
          <header><span>03 · Resume and follow up</span><h3 id="aw-followup-title" ref={followup} tabIndex={-1}>What comes back to me?</h3></header>
          <div className="aw-wireframe"><div className="aw-appbar"><strong>Night request / Follow-up</strong><span>{time(clock)}</span></div><div className="aw-page">
            <div aria-live="polite"><h4>{phase === "applied" ? "Cover applied" : phase === "accepted" ? `${winner} is ready for review` : ended ? "Unresolved at shift end" : running ? "Unresolved at shift start" : phase === "expired" ? "Night shortage needs attention again" : phase === "waiting" ? "Waiting for two replies" : "Requests and decisions return here"}</h4><p>{phase === "applied" ? "Three nurses are scheduled. The morning still has no spare." : phase === "accepted" ? "Two nurses are still scheduled. A yes is not an applied change." : "Keep the night request visible while working on the morning need."}</p></div>
            {phase === "accepted" && <div className="aw-card"><h5>Review before applying</h5><ul><li>The night still needs one nurse.</li><li>{winner} is available for {time(requestStart)}–07:00.</li><li>Agency cost: {cost(winner === "Ángela" ? 38 : 34)}, at the approved rate.</li><li>The morning’s margin remains open.</li></ul><p className="aw-muted">Illustrated re-checks, not a live rules engine.</p><Button label={`Apply ${winner}’s cover`} variant="primary" onPress={apply} /></div>}
            <div className="aw-history"><h5>Work remembered</h5>{history.length ? <ol>{history.map((event, index) => <li key={index}>{event}</li>)}</ol> : <p>No requests or decisions yet.</p>}</div>
          </div></div>
          <div className="aw-simulation"><span>Sketch controls · clock advances only here</span><div><Button label="Simulate Ángela says yes" size="sm" isDisabled={phase !== "waiting"} onPress={() => accept("Ángela")} /><Button label="Simulate Irene says yes" size="sm" isDisabled={phase !== "waiting"} onPress={() => accept("Irene")} /><Button label="Advance to deadline" size="sm" isDisabled={phase !== "waiting"} onPress={expire} /><Button label="Advance to shift start" size="sm" isDisabled={clock >= 1380 || phase === "applied"} onPress={startShift} /></div></div>
          <p className="aw-annotation">Try a timeout while viewing the morning need. The night returns for attention without erasing that other decision.</p>
        </section>
      </div>
    </div>
  )
}
