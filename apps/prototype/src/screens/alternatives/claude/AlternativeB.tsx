import { useEffect, useRef, useState, type Ref } from "react"
import { Button } from "@dna/web"
import "./alternative-b.css"

export const alternativeB = {
  title: "Open-shift offers",
  premise:
    "The manager publishes the gap as an extra shift to the eligible ward volunteers at once, with a response deadline. A nurse's \"I can take it\" agrees to the stated terms if chosen; the manager reviews the ranked respondents with their month effect and assigns one. The first yes does not win automatically.",
  strength:
    "No ask, wait, decline, ask-again chain: several nurses can answer in parallel, the manager can act on a suitable yes as soon as it arrives, and responses reveal willingness the manager could not have guessed.",
  tradeoff:
    "It only covers an extra shift: moving Sofia stays a separate manager option. Turning down volunteers has a social cost, and if managers approve the first yes instead of the best-ranked one, speed beats fairness.",
  test:
    "With scenario A: when Jordi answers before Ainhoa, does the manager still read the ranking and choose deliberately? Do enough nurses answer before the 10:20 deadline? Does a posted offer plus manager assignment count as the nurse's yes for a short-notice extra shift?",
}

type Name = "Ainhoa" | "Jordi" | "Amara" | "Gemma"
type Reply = "none" | "interested" | "declined"
type FocusTarget = "publish" | "deadline" | "responses" | "review" | "applied" | `phone-${Name}`

interface Recipient {
  name: Name
  full: string
  hoursAfter: number
  extraThisYear: number
  reason: string
  illustrated: boolean
}

/** Scenario A sample facts (docs/scenarios.md). Ranked by the model's comparison order; not computed here. */
const RECIPIENTS: Recipient[] = [
  { name: "Ainhoa", full: "Ainhoa Larrañaga", hoursAfter: 112, extraThisYear: 1, reason: "Furthest behind on her hours, 1 extra shift this year.", illustrated: true },
  { name: "Jordi", full: "Jordi Casals", hoursAfter: 120, extraThisYear: 1, reason: "Same month effect; 8 h less behind than Ainhoa.", illustrated: true },
  { name: "Amara", full: "Amara Okafor", hoursAfter: 128, extraThisYear: 1, reason: "Same month effect; closest to pace of the three.", illustrated: false },
  { name: "Gemma", full: "Gemma Batlle", hoursAfter: 112, extraThisYear: 2, reason: "Same month effect; already 2 extra shifts this year.", illustrated: false },
]
const PACE = 132
/** Scenario A: offer sent 08:20; a Soon gap gets a two-hour deadline (docs/model.md, section 6). */
const SENT = "08:20"
const DEADLINE = "10:20"
const NO_REPLY: Record<Name, Reply> = { Ainhoa: "none", Jordi: "none", Amara: "none", Gemma: "none" }
const ordinal = ["1st", "2nd", "3rd", "4th"]
const list = (names: string[]) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`

export function AlternativeB() {
  const [published, setPublished] = useState(false)
  const [replies, setReplies] = useState<Record<Name, Reply>>(NO_REPLY)
  const [arrivals, setArrivals] = useState<Name[]>([])
  const [selected, setSelected] = useState<Name | null>(null)
  const [applied, setApplied] = useState<Name | null>(null)
  const [deadlinePassed, setDeadlinePassed] = useState(false)
  // Controls that disappear hand focus to a persistent heading or status in the same frame.
  const [focusNext, setFocusNext] = useState<FocusTarget | null>(null)
  const targets = useRef(new Map<FocusTarget, HTMLElement>())
  const target = (key: FocusTarget) => (el: HTMLElement | null) => { if (el) targets.current.set(key, el); else targets.current.delete(key) }
  useEffect(() => {
    if (!focusNext) return
    targets.current.get(focusNext)?.focus({ preventScroll: true })
    setFocusNext(null)
  }, [focusNext])

  const reset = () => {
    setPublished(false); setReplies(NO_REPLY); setArrivals([]); setSelected(null); setApplied(null); setDeadlinePassed(false)
  }
  const publish = () => { setPublished(true); setFocusNext("publish") }
  const answer = (name: Name, reply: Reply) => {
    // Answers are accepted only while the offer is open and before the deadline.
    if (!published || applied || deadlinePassed || replies[name] !== "none") return
    setReplies((r) => ({ ...r, [name]: reply }))
    setArrivals((a) => [...a, name])
    setFocusNext(`phone-${name}`)
  }
  const advance = () => {
    if (!published || applied || deadlinePassed) return
    setDeadlinePassed(true)
    setFocusNext("deadline")
  }
  const review = (name: Name) => { setSelected(name); setFocusNext("review") }
  const apply = () => {
    // Exactly once, and only for a yes given before the deadline.
    if (applied || !selected || replies[selected] !== "interested") return
    setApplied(selected)
    setFocusNext("applied")
  }

  const interested = RECIPIENTS.filter((r) => replies[r.name] === "interested")
  const declined = RECIPIENTS.filter((r) => replies[r.name] === "declined")
  const pending = RECIPIENTS.filter((r) => replies[r.name] === "none")
  /** Deadline reached with no yes to review: the offer is over and the gap stays open. */
  const fallback = published && !applied && deadlinePassed && interested.length === 0
  /** The manager can still choose among valid yeses, before or after the deadline. */
  const reviewable = published && !applied && interested.length > 0
  const chosen = selected ? RECIPIENTS.find((r) => r.name === selected) : undefined
  const topInterested = interested[0]
  const firstInterested = arrivals.find((n) => replies[n] === "interested")

  const tag = (reply: Reply) => {
    if (!published) return "Not sent"
    if (reply === "declined") return "Declined"
    if (reply === "none") return deadlinePassed ? "No reply · expired" : applied ? "Withdrawn" : "No reply yet"
    return applied ? "Not selected" : "Interested"
  }
  const offerStatus = !published
    ? "Not published. No nurse has been asked."
    : applied
      ? `Offer closed: ${applied} assigned.`
      : deadlinePassed
        ? interested.length
          ? `Deadline ${DEADLINE} passed. No new answers; yeses given before it can still be assigned.`
          : `Deadline ${DEADLINE} passed with no yes. Offer closed; the gap stays open.`
        : `Published ${SENT} to 4 nurses · answers by ${DEADLINE}. A yes is not an assignment: you choose and apply.`
  const replyStatus = !published
    ? "Waiting for the manager to publish."
    : applied
      ? deadlinePassed
        ? `Closed at ${DEADLINE}; assigned afterwards from a yes given before it.${pending.length ? ` ${list(pending.map((r) => r.name))} did not reply.` : ""}`
        : `Offer closed at assignment. ${pending.length ? `${list(pending.map((r) => r.name))} see it withdrawn.` : "Every nurse had answered."}`
      : deadlinePassed
        ? `${DEADLINE} · ${pending.length ? `${list(pending.map((r) => r.name))} did not reply; their offer expired.` : "Every nurse answered."}`
        : declined.length && !interested.length && pending.length
          ? `${list(declined.map((r) => r.name))} declined. ${list(pending.map((r) => r.name))} can still answer until ${DEADLINE}.`
          : `${4 - pending.length} of 4 answered · open until ${DEADLINE}.`

  return (
    <section className="ao-direction" aria-labelledby="ao-title">
      <header className="ao-head">
        <h2 id="ao-title">Alternative B · {alternativeB.title}</h2>
        <p className="ao-note">{alternativeB.premise}</p>
        <div className="ao-row">
          <Button label="Reset storyboard" variant="tertiary" size="sm" onPress={reset} />
          <span className="ao-small">Read left to right. Try Jordi answering before Ainhoa, two declines, or advancing to the {DEADLINE} response deadline.</span>
        </div>
      </header>

      <ol className="ao-board">
        {/* Frame 1 · Manager publishes */}
        <li className="ao-stage">
          <h3>1 · Manager publishes the offer</h3>
          <p className="ao-note">Rationale: one action reaches every eligible volunteer at once, instead of asking one nurse and waiting.</p>
          <div className="ao-frame">
            <h4>Sergi out · Wed 10 Feb afternoon, 15:00–23:00</h4>
            <p className="ao-small">First of three gaps from Sergi’s sick leave, 10–16 February. Priority Soon: afternoon 4 of 5, at minimum. Now {SENT}.</p>
            <div className="ao-card">
              <h5>Offer as an extra shift (+8 h, paid as hours still due) to</h5>
              <ul className="ao-list">
                {RECIPIENTS.map((r) => <li key={r.name}>{r.full}</li>)}
              </ul>
              <p className="ao-small">Answers by {DEADLINE}: the two-hour deadline of a Soon request.</p>
              <p className="ao-sample">Sample subset · the call-list ward nurses free that afternoon in scenario A. Eligibility checks are sampled explanations, not computed.</p>
            </div>
            <div className="ao-card" data-quiet>
              <h5>Not in this offer</h5>
              <p className="ao-small">Nurses the rules block that afternoon (rest between shifts, leave, night pattern) never receive it.</p>
              <p className="ao-small">Moving Sofia is not an offer: it stays a separate manager option, because it takes this morning's spare.</p>
            </div>
            <p className="ao-status" role="status" tabIndex={-1} ref={target("publish")}>{offerStatus}</p>
            {!published && <Button label="Publish offer to 4 nurses" variant="primary" size="sm" onPress={publish} />}
          </div>
        </li>

        {/* Frame 2 · Nurses respond */}
        <li className="ao-stage">
          <h3>2 · Nurses respond on their phone</h3>
          <p className="ao-note">Rationale: "I can take it" agrees to the stated terms if the manager chooses this nurse; nothing is assigned until the manager applies it. Two of the four phones are illustrated.</p>
          <div className="ao-frame">
            <div className="ao-phones">
              {RECIPIENTS.filter((r) => r.illustrated).map((r) => (
                <Phone key={r.name} r={r} published={published} reply={replies[r.name]} applied={applied} expired={deadlinePassed}
                  bodyRef={target(`phone-${r.name}`)} onAnswer={(reply) => answer(r.name, reply)} />
              ))}
            </div>
            <p className="ao-sample">Sketch only · these buttons simulate the nurse, not the manager. Amara and Gemma also received the offer; this sketch never answers for them.</p>
            <p className="ao-status" role="status" tabIndex={-1} ref={target("deadline")}>{replyStatus}</p>
            {published && !applied && !deadlinePassed && (
              <Button label={`Advance to response deadline (${DEADLINE})`} variant="tertiary" size="sm" onPress={advance} />
            )}
          </div>
        </li>

        {/* Frame 3 · Manager reviews and applies */}
        <li className="ao-stage">
          <h3>3 · Manager reviews and applies</h3>
          <p className="ao-note">Rationale: responses are ranked, not queued. The manager can take a suitable yes now, or the better-ranked one, then applies once.</p>
          <div className="ao-frame" aria-live="polite">
            <h4 tabIndex={-1} ref={target("responses")}>Responses · ranked</h4>
            <p className="ao-sample">Sample ranking · the model's comparison order: same month effect for all four, then fairness (extra shifts this year, hours behind pace).</p>
            <ol className="ao-ranked">
              {RECIPIENTS.map((r, i) => {
                const reply = replies[r.name]
                const order = arrivals.indexOf(r.name)
                return (
                  <li key={r.name} className="ao-resp" data-selected={selected === r.name || undefined} data-reply={reply}>
                    <div className="ao-resp-head">
                      <strong>{i + 1}. {r.full}</strong>
                      <span className="ao-tag">{applied === r.name ? "Assigned" : tag(reply)}</span>
                      {order >= 0 && <span className="ao-tag" data-quiet>{ordinal[order]} reply</span>}
                    </div>
                    <p className="ao-small">{r.reason}</p>
                    {reply === "interested" && (
                      <>
                        <MonthEffect r={r} />
                        {reviewable && selected !== r.name && (
                          <Button label={`Review ${r.name}`} variant="secondary" size="sm" onPress={() => review(r.name)} />
                        )}
                      </>
                    )}
                  </li>
                )
              })}
            </ol>

            {published && !applied && !deadlinePassed && interested.length === 0 && (
              <p className="ao-small">No yes yet. Nothing changes on the plan while you wait for answers until {DEADLINE}.</p>
            )}
            {reviewable && !selected && topInterested && (
              <p className="ao-small">
                {firstInterested && firstInterested !== topInterested.name
                  ? `${firstInterested} answered first, but ${topInterested.name} ranks higher among those interested. Nothing is assigned until you choose.`
                  : "Nothing is assigned until you choose."}
              </p>
            )}

            {reviewable && chosen && (
              <div className="ao-card" data-review>
                <h5 tabIndex={-1} ref={target("review")}>Review · {chosen.full}</h5>
                <p className="ao-small">Re-check against the plan as it stands (sample): rest, pattern and leave still allow it; afternoon still 4 of 5.</p>
                {interested.length > 1 && interested[0]?.name !== chosen.name && (
                  <p className="ao-small">{interested[0]?.name} is ranked higher and also interested. You may still choose {chosen.name}.</p>
                )}
                <div className="ao-row">
                  <Button label={`Apply ${chosen.name} to Wed afternoon`} variant="primary" size="sm" onPress={apply} />
                  <Button label="Back to responses" variant="tertiary" size="sm" onPress={() => { setSelected(null); setFocusNext("responses") }} />
                </div>
              </div>
            )}

            {applied && (
              <div className="ao-card" data-review>
                <h5 tabIndex={-1} ref={target("applied")}>Applied · {applied} on Wed afternoon</h5>
                <p className="ao-small">New plan version. Afternoon back to 5 of 5; shifts with no spare in February 8 → 7. The 12 Feb afternoon and 15 Feb morning gaps remain open. +8 h logged as hours still due to {applied}. {applied} is told the shift is confirmed.</p>
                <p className="ao-small">Offer closed. {list(RECIPIENTS.filter((r) => r.name !== applied && replies[r.name] === "interested").map((r) => r.name)) || "No one else"} told "Filled, thanks".{pending.length > 0 && !deadlinePassed ? ` ${list(pending.map((r) => r.name))} see the offer withdrawn.` : ""}</p>
              </div>
            )}

            {fallback && (
              <div className="ao-card" data-review>
                <h5>No yes by {DEADLINE} · offer closed</h5>
                <p className="ao-small">The gap is still open and goes back to the manager's other options. A late yes is thanked, not applied; asking again needs a fresh request with a new deadline. Bloc does not invent cover:</p>
                <ul className="ao-list">
                  <li><strong>Move Sofia</strong>, morning to afternoon: afternoon back to 5, but this morning drops 6 → 5 with no spare; shifts with no spare stay at 8.</li>
                  <li><strong>Agency nurse</strong>: listed below reachable ward options for a Soon gap; you approve the cost.</li>
                  <li><strong>Leave it open</strong>: a margin gap is logged, no reason needed, and passes when the shift ends.</li>
                </ul>
              </div>
            )}
            {!published && <p className="ao-small">Nothing to review until the offer is published.</p>}
          </div>
        </li>
      </ol>
    </section>
  )
}

function MonthEffect({ r }: { r: Recipient }) {
  return (
    <dl className="ao-figs">
      <div><dt>Wed afternoon</dt><dd>4 → 5</dd></div>
      <div><dt>No-spare shifts, Feb</dt><dd>8 → 7</dd></div>
      <div><dt>Hours after (pace {PACE})</dt><dd>{r.hoursAfter} h</dd></div>
    </dl>
  )
}

interface PhoneProps {
  r: Recipient
  published: boolean
  reply: Reply
  applied: Name | null
  expired: boolean
  bodyRef: Ref<HTMLDivElement>
  onAnswer: (reply: Reply) => void
}

function Phone({ r, published, reply, applied, expired, bodyRef, onAnswer }: PhoneProps) {
  const body = () => {
    if (!published) return <p className="ao-small">No offers right now.</p>
    if (applied === r.name) return <p><strong>Confirmed by your manager.</strong> You work Wed 10 Feb, 15:00–23:00. +8 h recorded as hours still due.</p>
    if (applied && reply === "interested") return <p>Filled, thanks. You were not assigned this shift.</p>
    if (reply === "declined") return <p className="ao-small">You said not this time. Nothing changes.</p>
    if (reply === "interested") return <p>You agreed to these terms if chosen. <strong>Waiting for your manager to assign it.</strong></p>
    if (expired) return <p className="ao-small">This offer closed at {DEADLINE}. No answer needed.</p>
    if (applied) return <p className="ao-small">This offer has been withdrawn.</p>
    return (
      <>
        <p><strong>Extra shift offered</strong></p>
        <p className="ao-small">Wed 10 Feb, 15:00–23:00 · 8 h, counts toward hours still due. Answer by {DEADLINE}.</p>
        <div className="ao-row">
          <Button label="I can take it" variant="primary" size="sm" onPress={() => onAnswer("interested")} />
          <Button label="Not this time" variant="secondary" size="sm" onPress={() => onAnswer("declined")} />
        </div>
      </>
    )
  }
  return (
    <article className="ao-phone" aria-label={`${r.name}'s phone`}>
      <div className="ao-phone-bar"><span>Bloc · {r.name}</span></div>
      <div className="ao-phone-body" tabIndex={-1} ref={bodyRef} aria-live="polite">{body()}</div>
    </article>
  )
}
