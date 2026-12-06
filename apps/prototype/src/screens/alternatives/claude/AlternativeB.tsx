import { useState } from "react"
import { BlueprintFrame, BpButton, BpItem, BpRail } from "../Blueprint.tsx"

export const alternativeB = {
  title: "Open-shift offers",
  question: "Who is willing and able to help?",
  premise: "Publish the gap as an extra shift to every eligible nurse at once. Nurses answer on their phone; the manager reviews the ranked yeses and assigns one. The first yes doesn't win automatically.",
  strength: "No ask, wait, decline, ask-again chain: nurses answer in parallel and reveal willingness the manager couldn't guess.",
  tradeoff: "Only works for extra shifts, turning volunteers down has a social cost, and a rushed manager may take the first yes.",
  test: "When Jordi answers before Ainhoa, does the manager still choose by ranking? Do enough nurses answer before the deadline?",
}

type Name = "Ainhoa" | "Jordi" | "Amara" | "Gemma"
type Reply = "none" | "interested" | "declined"
type View = "compose" | "responses" | "review"

interface Recipient { name: Name; hoursAfter: number; reason: string; phone: boolean }

/** Scenario A sample facts (docs/scenarios.md), in the model's comparison order; not computed here. */
const RECIPIENTS: Recipient[] = [
  { name: "Ainhoa", hoursAfter: 112, reason: "Furthest behind on hours · 1 extra shift this year", phone: true },
  { name: "Jordi", hoursAfter: 120, reason: "8 h less behind than Ainhoa", phone: true },
  { name: "Amara", hoursAfter: 128, reason: "Closest to pace", phone: false },
  { name: "Gemma", hoursAfter: 112, reason: "Already 2 extra shifts this year", phone: false },
]
const PACE = 132
const SENT = "08:20"
/** A Soon gap gets a two-hour deadline (docs/model.md, section 6). */
const DEADLINE = "10:20"
const NO_REPLY: Record<Name, Reply> = { Ainhoa: "none", Jordi: "none", Amara: "none", Gemma: "none" }
const ordinal = ["1st", "2nd", "3rd", "4th"]

export function AlternativeB() {
  const [view, setView] = useState<View>("compose")
  const [published, setPublished] = useState(false)
  const [replies, setReplies] = useState<Record<Name, Reply>>(NO_REPLY)
  const [arrivals, setArrivals] = useState<Name[]>([])
  const [selected, setSelected] = useState<Name | null>(null)
  const [applied, setApplied] = useState<Name | null>(null)
  const [deadlinePassed, setDeadlinePassed] = useState(false)

  const reset = () => { setView("compose"); setPublished(false); setReplies(NO_REPLY); setArrivals([]); setSelected(null); setApplied(null); setDeadlinePassed(false) }
  const publish = () => { setPublished(true); setView("responses") }
  const answer = (name: Name, reply: Reply) => {
    if (!published || applied || deadlinePassed || replies[name] !== "none") return
    setReplies((r) => ({ ...r, [name]: reply }))
    setArrivals((a) => [...a, name])
  }
  const advance = () => { if (published && !applied && !deadlinePassed) { setDeadlinePassed(true); setView("review") } }
  const review = (name: Name) => { setSelected(name); setView("review") }
  const apply = () => { if (!applied && selected && replies[selected] === "interested") setApplied(selected) }

  const interested = RECIPIENTS.filter((r) => replies[r.name] === "interested")
  const pending = RECIPIENTS.filter((r) => replies[r.name] === "none")
  const fallback = published && !applied && deadlinePassed && interested.length === 0
  const chosen = RECIPIENTS.find((r) => r.name === selected)
  const firstYes = arrivals.find((n) => replies[n] === "interested")
  const canReview = published && (interested.length > 0 || deadlinePassed || applied !== null)

  const tag = (r: Recipient) => {
    if (applied === r.name) return "Assigned"
    const reply = replies[r.name]
    if (reply === "declined") return "Declined"
    if (reply === "none") return deadlinePassed ? "Expired" : applied ? "Withdrawn" : "No reply yet"
    return applied ? "Not selected" : "Said yes"
  }

  let hint = "Publish the offer to the four eligible nurses."
  let next = "publish"
  if (applied) { hint = `Done: ${applied} is on the shift. Reset to try two declines or the deadline.`; next = "" }
  else if (fallback) { hint = "No yes by the deadline: the gap goes back to the manager's other options."; next = "" }
  else if (published && view === "review" && chosen) { hint = `Apply ${chosen.name} to the shift.`; next = "apply" }
  else if (published && view === "review") { hint = interested[0] ? `Review ${interested[0].name}: the best-ranked yes.` : "Advance to the deadline to close the offer."; next = interested[0] ? `review-${interested[0].name}` : "deadline" }
  else if (published && replies.Jordi === "none" && replies.Ainhoa === "none") { hint = "Answer as Jordi first, on his phone on the right."; next = "phone-Jordi" }
  else if (published && replies.Ainhoa === "none" && replies.Jordi !== "none") { hint = "Now answer as Ainhoa, or review the replies so far."; next = "phone-Ainhoa" }
  else if (published && interested.length > 0) { hint = "Review the ranked yeses."; next = "to-review" }
  else if (published) { hint = "Both declined. Advance to the deadline."; next = "deadline" }

  const step = view === "compose" ? 0 : view === "responses" ? 1 : 2

  return (
    <BlueprintFrame title={alternativeB.title} current={step} hint={hint} onReset={reset}
      steps={[{ label: "Publish the offer" }, { label: "Nurses answer", isDisabled: !published }, { label: "Review and assign", isDisabled: !canReview }]}
      onStep={(i) => setView(i === 0 ? "compose" : i === 1 ? "responses" : "review")}
      simulate={<BpButton tone="quiet" label={`Advance to deadline ${DEADLINE}`} isDisabled={!published || !!applied || deadlinePassed} next={next === "deadline"} onPress={advance} />}>
      <div className="blu-bar"><strong>Offers · Surgical ward</strong><span>Wed 10 Feb · {deadlinePassed ? DEADLINE : SENT}</span></div>
      <div className="blu-body" style={{ gridTemplateColumns: "auto minmax(0, 1.7fr) minmax(0, 1fr)" }}>
        <BpRail items={["Roster", "Offers", "Requests"]} active="Offers" />

        <div className="blu-col">
          {view === "compose" && <>
            <div className="blu-row"><span className="blu-tag" data-tone="alert">Soon · margin</span><span className="blu-tag">Sergi sick 10–16 Feb · gap 1 of 3</span></div>
            <div className="blu-between"><h3>Wed 10 Feb · Afternoon, 15:00–23:00</h3><span className="blu-big">4<span className="blu-muted">/5</span></span></div>
            <div className="blu-box">
              <h4>Offer an extra shift · +8 h, paid as hours still due</h4>
              <div className="blu-row">{RECIPIENTS.map((r) => <span key={r.name} className="blu-tag">{r.name}</span>)}</div>
              <p className="blu-muted">Eligible ward volunteers free that afternoon (sample). Answers by {DEADLINE}.</p>
            </div>
            <div className="blu-box" data-dashed>
              <h4>Not offered</h4>
              <p className="blu-muted">Nurses the rules block (rest, leave, night pattern). Moving Sofia stays a separate option: it takes this morning's spare.</p>
            </div>
            {published
              ? <p className="blu-meta blu-muted">Published {SENT} to 4 nurses</p>
              : <BpButton tone="solid" wide label="Publish offer to 4 nurses" next={next === "publish"} onPress={publish} />}
          </>}

          {view === "responses" && <>
            <div className="blu-between"><h3>Answers as they arrive</h3><span className="blu-meta blu-muted">{4 - pending.length} of 4 · open until {DEADLINE}</span></div>
            <p className="blu-muted">In order of arrival. Nothing changes on the plan while you wait.</p>
            {[...arrivals, ...pending.map((r) => r.name)].map((n) => {
              const order = arrivals.indexOf(n)
              const r = RECIPIENTS.find((x) => x.name === n)!
              return <div key={n} className="blu-box" {...(order < 0 && { "data-dashed": "" })}>
                <span className="blu-between"><strong>{order >= 0 ? `${ordinal[order]} · ` : ""}{n}</strong><span className="blu-tag" data-tone={replies[n] === "interested" ? "alert" : undefined}>{tag(r)}</span></span>
              </div>
            })}
            {firstYes && firstYes !== "Ainhoa" && replies.Ainhoa === "interested" && <p className="blu-box" data-dashed>{firstYes} answered first, but Ainhoa ranks higher. A yes is not an assignment.</p>}
            {interested.length > 0 && !applied && <BpButton tone="solid" wide label={`Review ${interested.length} ${interested.length === 1 ? "yes" : "yeses"}, ranked`} next={next === "to-review"} onPress={() => setView("review")} />}
          </>}

          {view === "review" && <>
            <div className="blu-between"><h3>Responses, ranked</h3><span className="blu-meta blu-muted">Same month effect · then fairness</span></div>
            {RECIPIENTS.map((r, i) => {
              const yes = replies[r.name] === "interested"
              const order = arrivals.indexOf(r.name)
              const row = <>
                <span className="blu-between"><strong>{i + 1} · {r.name}</strong><span className="blu-row">{order >= 0 && <span className="blu-tag">{ordinal[order]} reply</span>}<span className="blu-tag" data-tone={yes && !applied ? "alert" : undefined}>{tag(r)}</span></span></span>
                <span className="blu-muted">{r.reason}{yes ? ` · ${r.hoursAfter} h after, pace ${PACE}` : ""}</span>
              </>
              return yes && !applied
                ? <BpItem key={r.name} label={`Review ${r.name}`} selected={selected === r.name} next={next === `review-${r.name}`} onPress={() => review(r.name)}>{row}</BpItem>
                : <div key={r.name} className="blu-box" data-dashed>{row}</div>
            })}
            {chosen && !applied && <div className="blu-box">
              <h4>Assign {chosen.name}?</h4>
              <dl className="blu-facts"><div><dt>Wed afternoon</dt><dd>4 → 5</dd></div><div><dt>No-spare, Feb</dt><dd>8 → 7</dd></div><div><dt>{chosen.name}'s hours</dt><dd>{chosen.hoursAfter} h</dd></div></dl>
              <p className="blu-muted">Re-check (sample): rest, pattern and leave still allow it.</p>
              <BpButton tone="solid" wide label={`Apply ${chosen.name} to Wed afternoon`} next={next === "apply"} onPress={apply} />
            </div>}
            {applied && <div className="blu-box"><h4>Applied · {applied}</h4><p>Afternoon back to 5. No-spare shifts in February 8 → 7. Gaps on 12 and 15 Feb still open. Others told "Filled, thanks".</p></div>}
            {fallback && <div className="blu-box"><h4>No yes by {DEADLINE} · offer closed</h4><p>The gap stays open. Back to the other options: move Sofia (morning loses its spare), an agency nurse, or leave it open.</p></div>}
          </>}
        </div>

        <div className="blu-col">
          <span className="blu-meta blu-muted">Nurses' phones · you answer for them</span>
          {RECIPIENTS.filter((r) => r.phone).map((r) => <Phone key={r.name} r={r} reply={replies[r.name]} published={published} applied={applied} expired={deadlinePassed} next={next === `phone-${r.name}`} onAnswer={(reply) => answer(r.name, reply)} />)}
          <p className="blu-meta blu-muted">Amara and Gemma also got it</p>
        </div>
      </div>
    </BlueprintFrame>
  )
}

function Phone({ r, reply, published, applied, expired, next, onAnswer }: { r: Recipient; reply: Reply; published: boolean; applied: Name | null; expired: boolean; next: boolean; onAnswer: (reply: Reply) => void }) {
  let body
  if (!published) body = <p className="blu-muted">No offers right now.</p>
  else if (applied === r.name) body = <p><strong>Confirmed.</strong> You work Wed 10 Feb, 15:00–23:00.</p>
  else if (applied && reply === "interested") body = <p>Filled, thanks. You weren't assigned.</p>
  else if (reply === "declined") body = <p className="blu-muted">You said not this time.</p>
  else if (reply === "interested") body = <p>You said yes. <strong>Waiting for your manager.</strong></p>
  else if (expired || applied) body = <p className="blu-muted">This offer has closed.</p>
  else body = <>
    <p><strong>Extra shift</strong> · Wed 10 Feb, 15:00–23:00 · 8 h · answer by {DEADLINE}</p>
    <BpButton tone="solid" wide label="I can take it" next={next} onPress={() => onAnswer("interested")} />
    <BpButton tone="line" wide label="Not this time" onPress={() => onAnswer("declined")} />
  </>
  return (
    <article className="blu-phone" aria-label={`${r.name}'s phone`}>
      <div className="blu-bar">{r.name}</div>
      <div className="blu-phone-body" aria-live="polite">{body}</div>
    </article>
  )
}
