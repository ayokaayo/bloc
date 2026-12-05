import { useState } from "react"
import { Button } from "@dna/web"
import "./alternative-b.css"

export const alternativeB = {
  title: "Plan futures",
  premise:
    "An incident forks the month into draft futures, one per way out, compared side by side on the same month figures. The manager pursues a future; it carries its own request and only merges into the live plan as a new version after a re-check.",
  strength:
    "The cost of each choice is visible as a whole month, so the move from the morning loses on screen rather than in a reason line, and the live plan never pretends a pending ask is cover.",
  tradeoff:
    "Comparing futures is slower than following one suggestion, and the drafts and merge vocabulary may feel abstract to a manager on a ward at 07:00.",
  test:
    "Give managers scenario A: do they reject the morning move without being told, read the live afternoon as still at minimum with no spare while the ask waits, and pursue Jordi unprompted after a no?",
}

type FutureId = "open" | "sofia" | "ainhoa" | "jordi"
type Status = "draft" | "waiting" | "yes" | "checked" | "applied" | "declined" | "left"

interface Future {
  id: FutureId
  name: string
  action: string
  afternoon: number
  morning: number
  noSpare: number
  note: string
}

const LIVE = { afternoon: 4, morning: 6, noSpare: 6 }
const FUTURES: Record<FutureId, Future> = {
  open: { id: "open", name: "Leave it open", action: "No one asked", ...LIVE, note: "Logged as open; priority rises as 15:00 nears." },
  sofia: { id: "sofia", name: "Move Sofia", action: "Sofia, morning to afternoon", afternoon: 5, morning: 5, noSpare: 6, note: "This morning loses its spare. No hours cost." },
  ainhoa: { id: "ainhoa", name: "Ainhoa extra shift", action: "Ask Ainhoa, +8 h", afternoon: 5, morning: 6, noSpare: 5, note: "Best fit: furthest behind on hours (112 of 132 h), 1 extra shift this year." },
  jordi: { id: "jordi", name: "Jordi extra shift", action: "Ask Jordi, +8 h", afternoon: 5, morning: 6, noSpare: 5, note: "Same month effect. 120 of 132 h, 1 extra shift this year." },
}
const FIRST_FORK: FutureId[] = ["open", "sofia", "ainhoa"]
const NEXT_AFTER_NO: Partial<Record<FutureId, FutureId>> = { ainhoa: "jordi" }

function Figures({ f, base }: { f: { afternoon: number; morning: number; noSpare: number }; base?: boolean }) {
  const delta = (v: number, live: number) => (base || v === live ? "" : v > live ? " ↑" : " ↓")
  return (
    <dl className="ac-figs">
      <div><dt>Wed afternoon</dt><dd>{f.afternoon} / 5{delta(f.afternoon, LIVE.afternoon)}</dd></div>
      <div><dt>Wed morning</dt><dd>{f.morning} / 6{delta(f.morning, LIVE.morning)}</dd></div>
      <div><dt>No-spare shifts, Feb</dt><dd>{f.noSpare}{delta(f.noSpare, LIVE.noSpare)}</dd></div>
    </dl>
  )
}

const STATUS_COPY: Record<Status, string> = {
  draft: "Draft, nothing sent",
  waiting: "Waiting for an answer until 10:20. Not cover yet.",
  yes: "Said yes. Not applied: the plan may have changed since 08:20.",
  checked: "Re-checked against the live plan: still fits.",
  applied: "Merged. Live plan is now version 2.",
  declined: "Declined. This future is closed.",
  left: "Gap logged as open on the live plan.",
}

// What the step 1 button says for the future currently pursued: the actual outcome, not "Pursuing".
const OUTCOME_LABEL: Record<Status, string> = {
  draft: "Draft",
  waiting: "Asked, waiting",
  yes: "Said yes, not applied",
  checked: "Re-checked, not applied",
  applied: "Applied as version 2",
  declined: "Closed",
  left: "Left open, logged",
}

const firstName = (f: Future) => (f.id === "open" ? "" : f.name.split(" ")[f.id === "sofia" ? 1 : 0])

function AppliedSummary({ f }: { f: Future }) {
  if (f.id === "sofia") {
    return (
      <>
        <p className="ac-small">Version 2 applied: Sofia moved from Wed morning to Wed afternoon. Team told. A move, not an extra shift: no hours added or owed.</p>
        <div className="ac-lane" data-open-gap>
          <p><strong>Still open: Wed morning margin gap</strong></p>
          <p className="ac-small">The move took this morning's spare. Wed morning is now 5 of 6, at minimum with no spare. This is a new gap on the live plan, not solved by this future.</p>
          <p className="ac-small">Next task: fork futures for Wed morning (extra shift or leave open).</p>
        </div>
      </>
    )
  }
  return (
    <p className="ac-small">Version 2 applied: {firstName(f)} works Wed afternoon as an extra shift. Team told; +8 h logged as hours still due to {firstName(f)}.</p>
  )
}

export function AlternativeB() {
  const [forks, setForks] = useState<FutureId[]>(FIRST_FORK)
  const [pursued, setPursued] = useState<FutureId | null>(null)
  const [status, setStatus] = useState<Status>("draft")
  const [closed, setClosed] = useState<FutureId[]>([])

  const reset = () => { setForks(FIRST_FORK); setPursued(null); setStatus("draft"); setClosed([]) }
  const pursue = (id: FutureId) => { setPursued(id); setStatus(id === "open" ? "left" : "waiting") }
  const decline = () => {
    if (!pursued) return
    setClosed([...closed, pursued])
    setStatus("declined")
    const next = NEXT_AFTER_NO[pursued]
    if (next && !forks.includes(next)) setForks([...forks, next])
  }
  const current = pursued ? FUTURES[pursued] : null
  const live = status === "applied" && current ? current : LIVE
  const nextFork = pursued ? NEXT_AFTER_NO[pursued] : undefined

  return (
    <section className="ac-direction" aria-labelledby="ac-title">
      <header className="ac-head">
        <h2 id="ac-title">Alternative B · {alternativeB.title}</h2>
        <p className="ac-note">{alternativeB.premise}</p>
        <Button label="Reset storyboard" variant="tertiary" size="sm" onPress={reset} />
      </header>

      <ol className="ac-board">
        <li className="ac-stage">
          <h3>1 · The incident forks the month</h3>
          <p className="ac-note">Rationale: no ranked list and no single next step. Every way out is a whole-month draft with the same three figures, so the morning cost of moving Sofia shows as a number.</p>
          <div className="ac-frame">
            <h4>Sergi out · Wed 10 Feb afternoon · margin gap, Soon</h4>
            <div className="ac-futures">
              {forks.map((id) => {
                const f = FUTURES[id]
                const isClosed = closed.includes(id)
                return (
                  <article key={id} className="ac-future" data-closed={isClosed || undefined}>
                    <h5>{f.name}{id === "ainhoa" && <span className="ac-tag">Best fit</span>}{id === "jordi" && <span className="ac-tag">Next</span>}</h5>
                    <p className="ac-small">{f.action}</p>
                    <Figures f={f} />
                    <p className="ac-small">{f.note}</p>
                    <Button
                      label={isClosed ? "Closed" : pursued === id && status !== "declined" ? OUTCOME_LABEL[status] : id === "open" ? "Keep live plan" : "Pursue this future"}
                      variant={id === "ainhoa" || id === "jordi" ? "primary" : "secondary"}
                      size="sm"
                      isDisabled={isClosed || (pursued !== null && status !== "declined")}
                      onPress={() => pursue(id)}
                    />
                  </article>
                )
              })}
            </div>
          </div>
        </li>

        <li className="ac-stage">
          <h3>2 · Live plan and the pursued future, apart</h3>
          <p className="ac-note">Rationale: a sent ask lives on the draft, never on the live plan. Waiting is drawn as a separate lane, so it cannot be read as covered.</p>
          <div className="ac-frame" aria-live="polite">
            <h4>Live plan · version {status === "applied" ? 2 : 1}</h4>
            <Figures f={live} base />
            <p className="ac-small">
              {status !== "applied"
                ? "Wed afternoon still 4 of 5: at minimum, no spare. Margin gap open."
                : pursued === "sofia"
                  ? "Wed afternoon back to 5 of 5. Wed morning now 5 of 6: at minimum, no spare. New margin gap open."
                  : "Wed afternoon back to 5 of 5, spare restored."}
            </p>
            <h4>Pursued future</h4>
            {current ? (
              <div className="ac-lane">
                <p><strong>{current.name}</strong></p>
                <p className="ac-small">{STATUS_COPY[status]}</p>
                {status === "waiting" && (
                  <div className="ac-sketch" role="group" aria-label="Sketch only: simulated nurse reply">
                    <p className="ac-sketch-label">Sketch only · simulates {firstName(current)}'s reply. Not a manager action.</p>
                    <div className="ac-row">
                      <Button label={`Simulate ${firstName(current)}'s yes`} variant="tertiary" size="sm" onPress={() => setStatus("yes")} />
                      <Button label={`Simulate ${firstName(current)}'s no`} variant="tertiary" size="sm" onPress={decline} />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="ac-small">None yet. Pursue a future in step 1.</p>
            )}
          </div>
        </li>

        <li className="ac-stage">
          <h3>3 · Merge, or fork again</h3>
          <p className="ac-note">Rationale: a yes is not a change. Merging re-checks the draft against the plan as it is now, then writes a version. A no closes the draft and forks the next one, with nothing lost.</p>
          <div className="ac-frame" aria-live="polite">
            <h4>Resolve the future</h4>
            {status === "yes" && <Button label="Re-check against live plan" size="sm" onPress={() => setStatus("checked")} />}
            {status === "checked" && <Button label="Apply as version 2" variant="primary" size="sm" onPress={() => setStatus("applied")} />}
            {status === "applied" && current && <AppliedSummary f={current} />}
            {status === "declined" && (
              nextFork ? (
                <div className="ac-lane">
                  <p className="ac-small">New fork: <strong>{FUTURES[nextFork].name}</strong>, same month effect.</p>
                  <Button label={`Pursue ${FUTURES[nextFork].name}`} variant="primary" size="sm" onPress={() => pursue(nextFork)} />
                </div>
              ) : <p className="ac-small">Pick another future in step 1.</p>
            )}
            {status === "left" && <p className="ac-small">Nothing to merge. The gap stays visible on the live plan.</p>}
            {(status === "draft" || status === "waiting") && <p className="ac-small">Nothing to resolve until there is an answer.</p>}
          </div>
        </li>
      </ol>
    </section>
  )
}
