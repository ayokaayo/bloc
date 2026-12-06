import { extraCoverOptions, history, type Gap, type Plan } from "@bloc/domain"
import { Avatar, Button, Text } from "@dna/web"
import { Info, Sparkle } from "@phosphor-icons/react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Deltas, GapCard, Notice, PersonRow, Section } from "./cards.tsx"
import { StepTrail } from "./parts.tsx"
import { figuresOf, firstName, person, portrait, shiftHours } from "./model.ts"
import { canOfferWholeShift, responseHours, gapLabel, type FollowUp, type FollowUpAction } from "./follow-up.ts"

interface Props {
  decision: FollowUp
  gap: Gap
  plan: Plan
  onAction: (action: FollowUpAction) => void
  onClose: () => void
  nextVersion: number
}

/** A bounded continuation of the incident flow. The first request retains its nurse-phone demonstration. */
export function FollowUpPanel({ decision: d, gap, plan, onAction, onClose, nextVersion }: Props) {
  const options = useMemo(() => canOfferWholeShift(gap) ? extraCoverOptions(plan, gap, history).filter(o => !d.declined.includes(o.staffId)) : [], [plan, gap.date, gap.shift, d.declined])
  const selected = options.find(o => o.staffId === d.staffId)
  // The ranked list mirrors the first gap's: the top option is open as "Best fit" until the manager picks another.
  const [pick, setPick] = useState<string | undefined>()
  useEffect(() => setPick(undefined), [gap.date, gap.shift, d.phase])
  const picked = options.find(o => o.staffId === pick) ?? options[0]
  const pickedEffect = picked ? figuresOf({ ...plan, assignments: [...plan.assignments, { staffId: picked.staffId, date: gap.date, shift: gap.shift, source: "cover" }] }) : undefined
  const nurse = d.staffId ? person(d.staffId) : undefined
  const title = { options: "Find cover", ask: "Ask for cover", waiting: "Waiting for an answer", review: "Review and apply", covered: "Change applied", left: "Gap left open" }[d.phase]
  const heading = useRef<HTMLHeadingElement>(null), body = useRef<HTMLDivElement>(null)
  useEffect(() => { heading.current?.focus(); body.current?.scrollTo({ top: 0 }) }, [d.phase])
  const state = d.phase === "covered" ? "covered" : d.phase === "left" ? "left" : d.phase === "waiting" || d.phase === "review" ? "waiting" : "open"
  const send = (type: Exclude<FollowUpAction["type"], "select">) => onAction(type === "apply" ? { type, version: nextVersion } : { type })
  const effect = selected ? figuresOf({ ...plan, assignments: [...plan.assignments, { staffId: selected.staffId, date: gap.date, shift: gap.shift, source: "cover" }] }) : undefined
  const current = figuresOf(plan)
  return (
    <aside className="bw-side" aria-labelledby="follow-up-title">
      <header className="bw-side-head">
        <h2 id="follow-up-title" className="font-heading text-heading-md text-fg-default" ref={heading} tabIndex={-1} style={{ margin: 0 }}>{title}</h2>
        <Text style="body.sm" color="muted">{gapLabel(gap)} · {shiftHours(gap.shift)}</Text>
        <StepTrail current={d.phase === "options" || d.phase === "left" ? 2 : d.phase === "ask" || d.phase === "waiting" ? 3 : d.phase === "review" ? 4 : 5} />
      </header>
      <div className="bw-side-body" ref={body}>
        <GapCard date={gapLabel(gap)} shift={gap.shift} hours={shiftHours(gap.shift)} staffed={gap.staffed} minimum={gap.minimum} target={gap.target} kind={gap.kind} priority={gap.priority} state={state} />
        {d.phase === "options" && <>
          {!canOfferWholeShift(gap) && <Notice title="This shift has already started">Cover for the remaining hours is outside this demonstration. You can log the decision to leave this margin open.</Notice>}
          <Notice title="Extra-shift cover for this date">Available ward volunteers, checked against the current plan. Earlier covers stay in place. This prototype list excludes moves, agency and overtime.</Notice>
          <Section label="Which option to take?" aside={`${options.length} ${options.length === 1 ? "option" : "options"}`}>
            {options.length === 0 && <Text style="body.sm">No remaining volunteer fits this shift within the modelled checks. The gap stays visible; you can deliberately leave this margin open.</Text>}
            {options.length > 0 && <ol className="bw-options">
              {options.map((o, i) => {
                const on = o.staffId === picked?.staffId, best = i === 0, name = firstName(person(o.staffId))
                return (
                  <li key={o.staffId} className="bw-option" {...(on ? { "data-selected": "" } : {})} {...(best ? { "data-best": "" } : {})}>
                    <button type="button" className="bw-option-head" aria-expanded={on} onClick={() => setPick(o.staffId)}>
                      <span className="bw-rank" aria-label={`Rank ${i + 1}`}>{i + 1}</span>
                      <Avatar name={person(o.staffId).name} src={portrait(o.staffId)} decorative />
                      <span className="bw-grow" style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
                        <Text style="label.md" truncate="end">{person(o.staffId).name}</Text>
                        <Text style="body.sm" color="muted" truncate="end">Extra shift · {o.hoursAfter} of {o.hoursDue} h after cover</Text>
                      </span>
                      {best && <span className="bw-row" style={{ flexShrink: 0 }}><span className="bw-tag" data-tone="brand"><Sparkle size={13} weight="fill" aria-hidden />Best fit</span></span>}
                    </button>
                    {on && <div className="bw-option-body">
                      <Notice tone={best ? "brand" : "neutral"} Glyph={best ? Sparkle : Info} title={best ? "Why it ranks first" : `Why it ranks ${i + 1}`}>
                        {o.extraShifts} extra {o.extraShifts === 1 ? "shift" : "shifts"} already planned or worked this year, {o.hoursDue - o.hoursAfter} h still due after this cover.{best ? " Fewest extra shifts among the available volunteers." : ""}
                      </Notice>
                      {pickedEffect && <Section label="What it changes" aside={`Now → with ${name}`}><Deltas rows={[
                        { label: "Nurses on this shift", now: gap.staffed, after: gap.staffed + 1, better: "higher" },
                        { label: "Shifts with no spare", now: current.noSpare, after: pickedEffect.noSpare, better: "lower" },
                        { label: `${name}'s hours in February`, now: o.hoursAfter - 8, after: o.hoursAfter, better: "higher" },
                      ]} /></Section>}
                    </div>}
                  </li>
                )
              })}
            </ol>}
          </Section>
          <Text style="body.sm" color="muted">Ranked by fewer extra shifts, then more hours still due, then fewer weekends. A bounded comparison, not the full sourcing engine.</Text>
        </>}
        {nurse && d.phase !== "options" && <PersonRow name={nurse.name} src={portrait(nurse.id)} line={d.phase === "covered" ? `Confirmed · plan version ${d.version}` : "Extra shift · +8 h, paid as hours still due"} />}
        {d.phase === "ask" && <Notice title="Request terms">{firstName(nurse!)} is asked for {gapLabel(gap)}, {shiftHours(gap.shift)}, as an extra shift paid as hours still due. They can decline without a reason. The response window is {responseHours(gap)} hours from sending; no assignment changes until you apply a timely yes.</Notice>}
        {(d.phase === "ask" || d.phase === "review") && effect && <Section label="What it changes"><Deltas rows={[
          { label: "Nurses on this shift", now: gap.staffed, after: gap.staffed + 1, better: "higher" },
          { label: "Shifts with no spare", now: current.noSpare, after: effect.noSpare, better: "lower" },
          { label: "Hours in February", now: selected!.hoursAfter - 8, after: selected!.hoursAfter, better: "higher" },
        ]} /></Section>}
        {d.phase === "waiting" && <>
          <Notice title="Request sent">Waiting for {firstName(nurse!)}. A yes still needs your review and application. You can return to the incident and resume this request.</Notice>
          <div className="bw-demo"><span className="bw-demo-label">Prototype · simulate nurse response</span><Button label="Yes, I can cover" onPress={() => send("yes")} /><Button label="Decline request" onPress={() => send("no")} /><Button label="No answer by deadline" onPress={() => send("timeout")} /></div>
        </>}
        {d.phase === "review" && <Notice title={selected ? "Still fits the updated plan" : "This cover no longer fits"} tone={selected ? "success" : "warning"}>{selected ? "Availability, contract pattern, rest across January and February, working hours and the effect on staffing have been checked again. A yes alone has not changed the roster." : "The plan changed since this request. Return to the options to find another nurse."}</Notice>}
        {d.phase === "covered" && <Notice tone="success" title="This shift is covered">Earlier changes are preserved. The nurse and this shift’s team are notified; +8 h is logged as hours still due.</Notice>}
        {d.phase === "left" && <Notice title="Minimum staffing met; no spare">Your decision is logged. Staffing has not changed. This gap remains visible and can be reopened.</Notice>}
        {d.log.length > 0 && <details><summary>Decision history</summary><ul>{d.log.map((entry, i) => <li key={i}>{entry}</li>)}</ul></details>}
      </div>
      <footer className="bw-side-foot">
        <Button label="Back to gaps" onPress={onClose} />
        {d.phase === "options" && <Button label="Leave this gap open" isDisabled={gap.kind !== "margin"} onPress={() => send("leave")} />}
        {d.phase === "options" && picked && <Button label={`Ask ${firstName(person(picked.staffId))}`} variant="primary" iconEnd="arrow-right" onPress={() => onAction({ type: "select", staffId: picked.staffId })} />}
        {d.phase === "ask" && <><Button label="Other options" onPress={() => send("back")} /><Button label="Send request" variant="primary" isDisabled={!selected} onPress={() => send("send")} /></>}
        {d.phase === "waiting" && <Button label="Withdraw request" onPress={() => send("withdraw")} />}
        {d.phase === "review" && <><Button label="Withdraw agreement" onPress={() => send("withdraw")} /><Button label={selected ? "Apply change" : "Review other options"} variant="primary" onPress={() => send("apply")} /></>}
        {d.phase === "left" && <Button label="Reopen gap" variant="primary" onPress={() => send("reopen")} />}
      </footer>
    </aside>
  )
}
