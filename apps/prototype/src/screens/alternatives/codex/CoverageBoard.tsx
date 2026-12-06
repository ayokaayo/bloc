import { useState } from "react"
import { BlueprintFrame, BpButton, BpItem, BpRail } from "../Blueprint.tsx"

export const alternativeA = {
  title: "Coverage board",
  question: "What still needs my attention?",
  premise: "Start from unresolved staffing needs, not from nurses. Several gaps, waiting requests and deadlines live on one board, so nothing is lost after an interruption.",
  strength: "Picking up unfinished work. A waiting request stays visible and a missed deadline brings the need back.",
  tradeoff: "Individual working patterns are out of sight; the manager trusts the impact summary or opens the roster.",
  test: "With two disruptions and a timeout, do managers miss fewer follow-ups, and can they still explain the effect on other shifts?",
}

type Phase = "open" | "waiting" | "accepted" | "expired" | "applied"
type Need = "night" | "morning"
type View = "board" | "need" | "followup"
const time = (minutes: number) => `${(Math.floor(minutes / 60) % 24).toString().padStart(2, "0")}:${(minutes % 60).toString().padStart(2, "0")}`

/**
 * Scenario B (docs/scenarios.md): Sunday 21 February, 19:00, Montserrat's absence takes tonight to 2 of minimum 3;
 * only agency nurses Ángela and Irene are eligible. The Monday-morning training conflict is an illustrative second
 * need, added so switching tasks and resuming can be seen. Sample state, independent of the roster.
 */
export function CoverageBoard() {
  const [view, setView] = useState<View>("board")
  const [selected, setSelected] = useState<Need>("night")
  const [phase, setPhase] = useState<Phase>("open")
  const [clock, setClock] = useState(19 * 60)
  const [deadline, setDeadline] = useState(19 * 60 + 15)
  const [morningLeft, setMorningLeft] = useState(false)
  const [winner, setWinner] = useState<"Ángela" | "Irene">("Ángela")
  const [requestStart, setRequestStart] = useState(1380)
  const [history, setHistory] = useState<string[]>([])
  const running = clock >= 23 * 60 && phase !== "applied"
  const ended = clock >= 1860 && phase !== "applied"
  const coverStart = phase === "waiting" || phase === "accepted" || phase === "applied" ? requestStart : Math.max(clock, 1380)
  const hours = Math.max(0, (1860 - coverStart) / 60)
  const cost = (rate: number) => `€${(hours * rate).toLocaleString("en-IE", { maximumFractionDigits: 2, minimumFractionDigits: hours * rate % 1 ? 2 : 0 })}`
  const record = (event: string) => setHistory((items) => [...items, event])
  const open = (need: Need) => { setSelected(need); setView("need") }
  const reset = () => { setView("board"); setSelected("night"); setPhase("open"); setClock(1140); setDeadline(1155); setMorningLeft(false); setWinner("Ángela"); setRequestStart(1380); setHistory([]) }
  const ask = () => {
    setRequestStart(Math.max(clock, 1380)); setDeadline(Math.min(clock + 15, 1860)); setPhase("waiting")
    record(`${time(clock)} · Asked Ángela and Irene for ${time(Math.max(clock, 1380))}–07:00. One needed.`)
    setView("followup")
  }
  const expire = () => {
    setClock(deadline); setPhase("expired")
    record(`${time(deadline)} · No reply. Requests closed; the night needs you again.`)
    if (clock < 1380 && deadline >= 1380) record("23:00 · Shift started with 2 of minimum 3. Shortage recorded.")
    if (deadline >= 1860) record("07:00 · Night ended short. Kept in the record.")
    setView("board")
  }
  const startShift = () => {
    if (phase === "waiting") { setPhase("expired"); record(`${time(deadline)} · No reply. Requests closed before the shift.`) }
    setClock(1380)
    record("23:00 · Shift started with 2 of minimum 3. Shortage recorded; you can still ask.")
    setView("board")
  }
  const accept = (name: "Ángela" | "Irene") => { setWinner(name); setPhase("accepted"); record(`${time(clock)} · ${name} said yes. Not applied yet.`); setView("followup") }
  const apply = () => { setPhase("applied"); record(`${time(clock)} · ${winner} applied, ${time(requestStart)}–07:00. Other request withdrawn.`); setView("followup") }
  const toggleMorning = () => { setMorningLeft(!morningLeft); record(`${time(clock)} · Monday morning ${morningLeft ? "reopened" : "left open; minimum met"}.`) }

  const nightStatus = phase === "waiting" ? `Waiting · answer by ${time(deadline)}` : phase === "accepted" ? `${winner} said yes · review` : phase === "expired" ? "Timed out · needs you" : phase === "applied" ? `${winner} applied · no spare` : ended ? "Ended short" : running ? "Running short" : "No request sent"
  const toAct = Number(phase === "open" || phase === "expired" || phase === "accepted") + Number(!morningLeft)
  const waiting = phase === "waiting" ? 2 : 0

  // What the hint points at: one action at a time.
  let hint = "Open the night shortage."
  let next = "night-card"
  if (phase === "open" && view === "need" && selected === "night") { hint = "Approve the agency cost and ask both nurses."; next = "ask" }
  else if (phase === "waiting" && !morningLeft) {
    if (view === "need" && selected === "morning") { hint = "Leave the morning margin open: minimum is met."; next = "leave" }
    else { hint = "Don't wait idle: open the Monday morning margin."; next = "morning-card" }
  }
  else if (phase === "waiting") { hint = "Let the deadline pass (or simulate a yes) and see what comes back."; next = "deadline" }
  else if (phase === "expired" && !ended) {
    if (view === "need" && selected === "night") { hint = "Ask both again, with a fresh deadline."; next = "ask" }
    else { hint = "The night timed out and is back on the board. Open it."; next = "night-card" }
  }
  else if (phase === "accepted") { hint = view === "followup" ? "Review the yes and apply it." : "Open the follow-up: a yes is waiting."; next = view === "followup" ? "apply" : "followup" }
  else if (phase === "applied") { hint = "Done: the night is back to minimum. Reset to try a timeout instead."; next = "" }
  else if (ended) { hint = "The night ended short and stays in the record. Reset to try again."; next = "" }

  const step = view === "board" ? 0 : view === "need" ? 1 : 2

  return (
    <BlueprintFrame title={alternativeA.title} current={step} hint={hint} onReset={reset}
      steps={[{ label: "Pick a need" }, { label: "Act on it" }, { label: "Follow up", isDisabled: history.length === 0 }]}
      onStep={(i) => setView(i === 0 ? "board" : i === 1 ? "need" : "followup")}
      simulate={<>
        <BpButton tone="quiet" label="Ángela says yes" isDisabled={phase !== "waiting"} onPress={() => accept("Ángela")} />
        <BpButton tone="quiet" label="Irene says yes" isDisabled={phase !== "waiting"} onPress={() => accept("Irene")} />
        <BpButton tone="quiet" label={`Advance to deadline ${time(deadline)}`} isDisabled={phase !== "waiting"} next={next === "deadline"} onPress={expire} />
        <BpButton tone="quiet" label="Advance to 23:00" isDisabled={clock >= 1380 || phase === "applied"} onPress={startShift} />
      </>}>
      <div className="blu-bar"><strong>Coverage · Surgical ward</strong><span>{clock >= 1440 ? "Mon 22 Feb" : "Sun 21 Feb"} · {time(clock)}</span></div>
      <div className="blu-body" style={{ gridTemplateColumns: "auto minmax(0, 1fr) minmax(0, 1.6fr)" }}>
        <BpRail items={["Board", "Roster", "Requests"]} active="Board" />

        <div className="blu-col">
          <div className="blu-between"><h3>Needs</h3><span className="blu-meta blu-muted">{toAct} to act · {waiting} waiting</span></div>
          <BpItem label="Night shortage, 21 February" selected={view !== "board" && selected === "night" && view === "need"} next={next === "night-card"} onPress={() => open("night")}>
            <span className="blu-row"><span className="blu-tag" data-tone={phase === "applied" ? undefined : "alert"}>{phase === "applied" ? "Covered" : "Now · shortage"}</span></span>
            <span className="blu-between"><strong>Sun 21 · Night</strong><span className="blu-big">{phase === "applied" ? 3 : 2}<span className="blu-muted">/3</span></span></span>
            <span className="blu-muted">Montserrat sick · {nightStatus}</span>
          </BpItem>
          <BpItem label="Morning margin, 22 February" selected={view === "need" && selected === "morning"} next={next === "morning-card"} onPress={() => open("morning")}>
            <span className="blu-row"><span className="blu-tag">{morningLeft ? "Left open" : "Soon · margin"}</span></span>
            <span className="blu-between"><strong>Mon 22 · Morning</strong><span className="blu-big">5<span className="blu-muted">/6</span></span></span>
            <span className="blu-muted">Training conflict · {morningLeft ? "logged, spare still missing" : "minimum met, spare lost"}</span>
          </BpItem>
          {history.length > 0 && (
            <BpItem label="Follow-up" selected={view === "followup"} next={next === "followup"} onPress={() => setView("followup")}>
              <span className="blu-between"><strong>Follow-up</strong><span className="blu-meta blu-muted">{history.length} events</span></span>
              <span className="blu-muted">{history.at(-1)}</span>
            </BpItem>
          )}
          <p className="blu-meta blu-muted">Grouped by shift, not by nurse</p>
        </div>

        <div className="blu-col">
          {view === "board" && <div className="blu-empty"><p>Pick a need on the left.<br />Requests and replies come back to this board.</p></div>}

          {view === "need" && selected === "morning" && <>
            <h3>Mon 22 Feb · Morning, 07:00–15:00</h3>
            <p className="blu-muted">The training conflict takes the morning from 6 to 5. Minimum met, no spare.</p>
            <dl className="blu-facts"><div><dt>22 Feb morning</dt><dd>5 / min 5</dd></div><div><dt>Nurses moved</dt><dd>None</dd></div><div><dt>Tonight's request</dt><dd>Unaffected</dd></div></dl>
            <div className="blu-box" data-dashed><h4>If left open</h4><p>The missing spare stays visible on the board. No reason needed.</p></div>
            <BpButton tone={morningLeft ? "line" : "solid"} wide label={morningLeft ? "Reopen the morning" : "Leave margin open"} next={next === "leave"} onPress={toggleMorning} />
          </>}

          {view === "need" && selected === "night" && <>
            <h3>{phase === "applied" ? "Night back to minimum, no spare" : ended ? "The night ended short" : running ? "The night has started short" : "Sun 21 Feb · Night, 23:00–07:00"}</h3>
            <p className="blu-muted">No ward nurse passes the checks (Sunday rule, rest, leave). Two agency nurses are free.</p>
            <div className="blu-box">
              <div className="blu-between"><strong>1 · Ángela <span className="blu-tag">Best fit</span></strong><span>€38/h · {cost(38)}</span></div>
              <p className="blu-muted">14 shifts on this ward</p>
              <div className="blu-between"><strong>2 · Irene</strong><span>€34/h · {cost(34)}</span></div>
              <p className="blu-muted">New to this ward</p>
            </div>
            <dl className="blu-facts"><div><dt>21 Feb night</dt><dd>2 → 3</dd></div><div><dt>22 Feb morning</dt><dd>Stays 5</dd></div><div><dt>Agency hours</dt><dd>+{hours} h</dd></div></dl>
            {(phase === "open" || phase === "expired") && !ended && <BpButton tone="solid" wide label={phase === "open" ? "Approve cost and ask both" : "Ask both again"} next={next === "ask"} onPress={ask} />}
            {phase === "waiting" && <p className="blu-box" data-dashed>Both asked · answer by {time(deadline)}. Work on another need meanwhile.</p>}
            {phase === "accepted" && <BpButton tone="line" wide label="Go to follow-up" onPress={() => setView("followup")} />}
          </>}

          {view === "followup" && <>
            <h3>{phase === "applied" ? "Cover applied" : phase === "accepted" ? `${winner} said yes` : phase === "expired" ? "Night needs you again" : phase === "waiting" ? "Waiting for two replies" : "Follow-up"}</h3>
            <p className="blu-muted">{phase === "applied" ? "3 nurses tonight. Monday morning still has no spare." : phase === "accepted" ? "Still 2 nurses: a yes isn't a change until you apply it." : "The request stays here while you work on other needs."}</p>
            {phase === "accepted" && <div className="blu-box">
              <h4>Re-check before applying (sample)</h4>
              <ul><li>Night still needs one nurse</li><li>{winner} free {time(requestStart)}–07:00</li><li>Cost {cost(winner === "Ángela" ? 38 : 34)} at approved rate</li></ul>
              <BpButton tone="solid" wide label={`Apply ${winner}`} next={next === "apply"} onPress={apply} />
            </div>}
            <h4>Work remembered</h4>
            <ol className="blu-log">{history.map((event, i) => <li key={i}>{event}</li>)}</ol>
          </>}
        </div>
      </div>
    </BlueprintFrame>
  )
}
