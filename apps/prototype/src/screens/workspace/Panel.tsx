import { publishedPlan, type IsoDate, type Plan } from "@bloc/domain"
import { Badge, Banner, Button, DatePicker, Drawer, EmptyState, Icon, RadioGroup, Select, Text, Avatar } from "@dna/web"
import { useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"
import { ward } from "@bloc/domain"
import { dayLabel, figuresOf, firstName, gapsOf, person, people, shiftHours, shortName, SHIFT_NAME } from "./model.ts"
import { BLOCKED, blockedTotal, changesOf, GAP, OPTIONS, type CoverOption } from "./options.ts"
import { ChangesTable, Checks, Facts, GapStateBadge, KindBadge, More, OptionFace, PriorityBadge, StepTrail, type GapState } from "./parts.tsx"

export type Step = "overview" | "report" | "impact" | "options" | "ask" | "waiting" | "recheck" | "applied"

export interface Flow {
  step: Step
  /** Sergi's absence is in the plan. */
  reported: boolean
  /** The option picked in the list. */
  chosen: string
  /** Options whose nurse said no, or did not answer. */
  declined: string[]
  outcome: "covered" | "left" | undefined
  /** The incident being reported: who and when. */
  draft: { staffId: string; date: IsoDate }
}

interface Props {
  flow: Flow
  setFlow: Dispatch<SetStateAction<Flow>>
  incidentPlan: Plan
  plan: Plan
}

const TRAIL: Partial<Record<Step, number>> = { report: 0, impact: 1, options: 2, ask: 3, waiting: 3, recheck: 4, applied: 4 }

/** The side panel: one state of the re-planning flow at a time, beside the roster. */
export function Panel(p: Props) {
  const { flow } = p
  const go = (step: Step, patch: Partial<Flow> = {}) => p.setFlow((f) => ({ ...f, ...patch, step }))
  const content = PANELS[flow.step]({ ...p, go })
  const trail = TRAIL[flow.step]
  return (
    <Drawer
      title={content.title}
      {...(content.description ? { description: content.description } : {})}
      size={content.wide ? "lg" : "md"}
      isDismissable={false}
      actions={content.actions}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-lg)" }}>
        {trail !== undefined && <StepTrail current={flow.step === "applied" ? 5 : trail} />}
        {content.body}
      </div>
    </Drawer>
  )
}

interface PanelContent {
  title: string
  description?: string
  wide?: boolean
  body: ReactNode
  actions?: ReactNode
}
type PanelProps = Props & { go: (step: Step, patch?: Partial<Flow>) => void }

const PANELS: Record<Step, (p: PanelProps) => PanelContent> = {
  overview: Overview,
  report: Report,
  impact: Impact,
  options: Options,
  ask: Ask,
  waiting: Waiting,
  recheck: Recheck,
  applied: Applied,
}

const sergi = () => person("n12")
const gapTitle = `${SHIFT_NAME[GAP.shift]}, ${dayLabel(GAP.date)}`
/** In a sentence: the afternoon of Wed 10 Feb. */
const gapPhrase = `the ${SHIFT_NAME[GAP.shift].toLowerCase()} of ${dayLabel(GAP.date)}`

/** The gap's line: what it is, how urgent, and where it stands. */
function GapHeader({ state }: { state: GapState }) {
  return (
    <div className="bw-row" data-wrap>
      <KindBadge kind="margin" />
      <PriorityBadge priority="soon" />
      <GapStateBadge state={state} />
    </div>
  )
}

/* ---------- Overview: what needs the manager, by priority ---------- */

function Overview({ flow, go }: PanelProps): PanelContent {
  if (flow.outcome === "left") {
    return {
      title: "Gaps",
      description: "February 2027 · 1 open",
      body: (
        <div className="bw-box">
          <div className="bw-row">
            <span className="bw-grow">
              <Text style="label.md">{gapTitle}</Text>
              <Text style="body.sm" color="muted">
                4 nurses, minimum 4 · starts in 8 h
              </Text>
            </span>
          </div>
          <div className="bw-row" data-wrap>
            <KindBadge kind="margin" />
            <PriorityBadge priority="soon" />
            <GapStateBadge state="left" />
          </div>
          <Text style="body.sm" color="muted">
            Left open at 08:16, no reason needed for a margin gap. Its priority rises as the shift nears.
          </Text>
          <div>
            <Button label="Find cover" size="sm" onPress={() => go("options", { outcome: undefined })} />
          </div>
        </div>
      ),
      actions: <Button label="Report incident" variant="primary" iconStart="plus" onPress={() => go("report")} />,
    }
  }
  const covered = flow.outcome === "covered"
  return {
    title: "Gaps",
    description: "February 2027 · none open",
    body: (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-lg)" }}>
        <EmptyState
          icon="check-circle"
          title="Plan up to date"
          description={covered ? `Every shift has what it needs. Sergi's afternoon is covered by ${chosenOf(flow).title}.` : "Every shift has what it needs. 5 shifts sit at their minimum, all on Sundays: tight, not gaps."}
        />
        <Text style="body.sm" color="muted" align="center">
          Click a nurse's shift on the roster to report an incident.
        </Text>
      </div>
    ),
    actions: <Button label="Report incident" variant="primary" iconStart="plus" onPress={() => go("report")} />,
  }
}

/* ---------- 1 · Report incident ---------- */

function Report(p: PanelProps): PanelContent {
  return {
    title: "Report incident",
    description: "What changed. No diagnosis is recorded.",
    body: <ReportForm {...p} />,
    actions: (
      <>
        <Button label="Cancel" onPress={() => p.go("overview")} />
        <Button label="See impact" variant="primary" iconEnd="arrow-right" onPress={() => p.go("impact", { reported: true })} />
      </>
    ),
  }
}

function ReportForm({ flow, setFlow }: PanelProps) {
  const [what, setWhat] = useState("absence")
  const { staffId, date } = flow.draft
  const shift = publishedPlan.assignments.find((a) => a.staffId === staffId && a.date === date)
  const nurses = useMemo(() => ward.staff.filter((s) => s.role !== "student"), [])
  const setDraft = (d: Partial<Flow["draft"]>) => setFlow((f) => ({ ...f, draft: { ...f.draft, ...d } }))
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-lg)" }}>
      <RadioGroup
        label="What changed?"
        defaultValue={what}
        onChange={setWhat}
        options={[
          { value: "absence", label: "A nurse can't work", description: "Sick leave, an absence, training or a schedule conflict" },
          { value: "demand", label: "A shift needs more or fewer nurses", description: "More patients or heavier care" },
        ]}
      />
      {what === "absence" ? (
        <>
          <Select
            key={`who-${staffId}`}
            label="Nurse"
            defaultValue={staffId}
            onChange={(v) => setDraft({ staffId: v })}
            options={nurses.map((s) => ({ value: s.id, label: shortName(s) }))}
          />
          <DatePicker key={`when-${date}`} label="Day" defaultValue={date} onChange={(v) => typeof v === "string" && setDraft({ date: v })} />
          <div className="bw-box" data-tone="sunken">
            <Text style="label.sm" color="muted">
              Their shift that day
            </Text>
            <Text style="label.md">{shift ? `${SHIFT_NAME[shift.shift]}, ${shiftHours(shift.shift)}` : "Not working that day"}</Text>
          </div>
          <RadioGroup
            label="Reason"
            defaultValue="absence"
            orientation="vertical"
            options={[
              { value: "sick-leave", label: "Sick leave" },
              { value: "absence", label: "Absence", description: "Such as a family emergency" },
              { value: "training", label: "Training" },
              { value: "conflict", label: "Schedule conflict" },
            ]}
          />
        </>
      ) : (
        <>
          <DatePicker label="Day" defaultValue={date} />
          <Select label="Shift" defaultValue="T" options={(["M", "T", "N"] as const).map((s) => ({ value: s, label: SHIFT_NAME[s] }))} />
          <Select label="Nurses needed now" defaultValue="5" options={["3", "4", "5", "6", "7", "8"].map((n) => ({ value: n, label: `${n} nurses` }))} description="The minimum; the target moves with it, one above." />
        </>
      )}
    </div>
  )
}

/* ---------- 2 · See impact ---------- */

function Impact({ incidentPlan, go }: PanelProps): PanelContent {
  const gaps = gapsOf(incidentPlan).filter((g) => !gapsOf(publishedPlan).some((b) => b.date === g.date && b.shift === g.shift))
  const s = sergi()
  return {
    title: `Impact: ${shortName(s)} can't work`,
    description: `${dayLabel(GAP.date)} · ${SHIFT_NAME[GAP.shift].toLowerCase()} · reported 06:40`,
    body: (
      <>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-sm)" }}>
          <Text style="heading.sm" level={3}>
            {gaps.length === 1 ? "1 gap opened" : `${gaps.length} gaps opened`}
          </Text>
          {gaps.map((g) => (
            <div key={`${g.date}${g.shift}`} className="bw-box">
              <div className="bw-row">
                <span className="bw-grow" style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
                  <Text style="label.md">
                    {SHIFT_NAME[g.shift]}, {dayLabel(g.date)}
                  </Text>
                  <Text style="body.sm" color="muted">
                    {g.staffed} nurses for a minimum of {g.minimum} and a target of {g.target} · starts in {Math.floor(g.hoursToStart - 40 / 60)} h
                  </Text>
                </span>
              </div>
              <div className="bw-row" data-wrap>
                <KindBadge kind={g.kind} />
                <PriorityBadge priority={g.priority} />
                <GapStateBadge state="open" />
              </div>
              <Text style="body.sm">Still safe, but the spare nurse is gone: one more absence makes it a shortage.</Text>
            </div>
          ))}
        </section>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-xs)" }}>
          <Text style="heading.sm" level={3}>
            The month
          </Text>
          <Text style="body.sm" color="muted">
            Shifts with no spare go from {figuresOf(publishedPlan).noSpare} to {figuresOf(incidentPlan).noSpare}. {figuresOf(incidentPlan).belowMinimum === 0 ? "Nothing falls below its minimum." : `${figuresOf(incidentPlan).belowMinimum} below minimum.`} The strip above the roster shows the rest.
          </Text>
        </section>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-xs)" }}>
          <Text style="heading.sm" level={3}>
            At risk
          </Text>
          <Text style="body.sm" color="muted">
            None. A one-day absence has a known end.
          </Text>
        </section>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("report", { reported: false })} />
        <Button label="Find cover" variant="primary" iconEnd="arrow-right" onPress={() => go("options")} />
      </>
    ),
  }
}

/* ---------- 3 · Rank cover options: Which option to take? ---------- */

function Options(p: PanelProps): PanelContent {
  const { flow, go } = p
  const list = OPTIONS.filter((o) => !flow.declined.includes(o.id))
  const chosen = list.find((o) => o.id === flow.chosen) ?? list[0]!
  const best = list[0]!
  const declined = flow.declined.map((id) => people.get(id)).filter((x) => x !== undefined)
  const action =
    chosen.kind === "leave" ? (
      <Button label="Leave it open" variant="primary" onPress={() => go("overview", { outcome: "left" })} />
    ) : chosen.kind === "agency" ? (
      <Button label={`Approve ${chosen.cost?.split(" ")[0]} and ask`} variant="primary" iconEnd="arrow-right" onPress={() => go("ask")} />
    ) : (
      <Button label={`Ask ${firstName(person(chosen.staffId!))}`} variant="primary" iconEnd="arrow-right" onPress={() => go("ask")} />
    )
  return {
    title: `Cover ${gapPhrase}`,
    description: `${SHIFT_NAME[GAP.shift]} ${shiftHours(GAP.shift)} · 4 nurses, minimum 4, target 5`,
    wide: true,
    body: (
      <>
        <GapHeader state="open" />
        {declined.map((d) => (
          <Banner key={d.id} tone="info" title={`${firstName(d)} said no at 08:52`} description="Options recalculated without her. The gap is still open." />
        ))}
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-sm)" }}>
          <div className="bw-row">
            <Text style="heading.sm" level={3}>
              Which option to take?
            </Text>
            <span className="bw-grow" />
            <Text style="body.sm" color="muted">
              {list.length - 1} options · {blockedTotal} can't
            </Text>
          </div>
          <ol className="bw-options">
            {list.map((o, i) => (
              <OptionItem
                key={o.id}
                option={o}
                rank={i + 1}
                best={o.id === best.id}
                next={list[1]}
                selected={o.id === chosen.id}
                onSelect={() => p.setFlow((f) => ({ ...f, chosen: o.id }))}
                plan={p.incidentPlan}
              />
            ))}
          </ol>
          <More summary={`${blockedTotal} checked and can't take it`}>
            <ul>
              {BLOCKED.map((b) => (
                <li key={b.why}>
                  <Text style="body.sm" color="muted">
                    {b.count} · {b.why} ({b.rule})
                  </Text>
                </li>
              ))}
            </ul>
          </More>
          <More summary="How options are ranked">
            <ul>
              {["Allowed", "Reachable now (call list first)", "Effect on the rest of the month", "Fewer permissions", "Cost: a move, hours due, flexibility, overtime, agency", "Fairness: extra shifts, hours behind, weekends", "Preference", "Asked least recently"].map((s, i) => (
                <li key={s}>
                  <Text style="body.sm" color="muted">
                    {i + 1}. {s}
                  </Text>
                </li>
              ))}
            </ul>
          </More>
        </section>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("impact")} />
        {action}
      </>
    ),
  }
}

function OptionItem(props: { option: CoverOption; rank: number; best: boolean; next: CoverOption | undefined; selected: boolean; onSelect: () => void; plan: Plan }) {
  const { option: o, selected, best } = props
  const leave = o.kind === "leave"
  const label = leave ? "Left open" : o.staffId ? firstName(person(o.staffId)) : o.title
  const ref = useRef<HTMLLIElement>(null)
  // Keep a newly picked option in view; the first render keeps the panel at its top.
  const mounted = useRef(false)
  useEffect(() => {
    if (mounted.current && selected) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    mounted.current = true
  }, [selected])
  return (
    <li ref={ref} className="bw-option" {...(selected ? { "data-selected": "" } : {})} {...(leave ? { "data-muted": "" } : {})}>
      <button type="button" className="bw-option-head" aria-expanded={selected} onClick={props.onSelect}>
        <span className="bw-rank" aria-label={`Rank ${props.rank}`}>
          {leave ? "" : props.rank}
        </span>
        <OptionFace option={o} />
        <span className="bw-row" style={{ flexShrink: 0 }}>
          {best && <Badge label="Best fit" tone="accent" iconStart="sparkle" />}
          {o.warning && !best && <Badge label="Costs a spare" tone="warning" iconStart="alert-triangle" />}
          {o.kind === "agency" && <Badge label={o.cost ?? "Agency"} tone="neutral" iconStart="globe" />}
        </span>
      </button>
      {selected && (
        <div className="bw-option-body">
          <div className="bw-row" style={{ alignItems: "flex-start" }}>
            <Icon name={best ? "sparkle" : "info"} color={best ? "accent" : "muted"} />
            <Text style="body.sm">{o.reason}</Text>
          </div>
          {o.needs.length > 0 && (
            <div className="bw-row" data-wrap>
              {o.needs.map((n) => (
                <Badge key={n.label} label={n.label} tone={n.tone} />
              ))}
            </div>
          )}
          {o.warning && <Banner tone="warning" title={o.warning} />}
          {o.facts.length > 0 && <Facts items={[...o.facts, ...(o.owed ? [{ label: "Owed", value: o.owed }] : []), ...(o.cost ? [{ label: "Cost to approve", value: o.cost }] : [])]} />}
          <div className="bw-box" data-tone="sunken" style={{ gap: "var(--dna-space-xs)" }}>
            <Text style="label.md">What it changes</Text>
            <ChangesTable rows={changesOf(props.plan, o)} optionLabel={leave ? "Left open" : `With ${label}`} />
            <Text style="body.sm" color="muted">
              If nothing else changes.
            </Text>
          </div>
          {best && props.next && props.next.kind !== "leave" && (
            <Text style="body.sm" color="muted">
              If {label} says no: {props.next.title}, with the same effect on the month.
            </Text>
          )}
        </div>
      )}
    </li>
  )
}

/* ---------- 4 · Ask nurse ---------- */

function chosenOf(flow: Flow): CoverOption {
  return OPTIONS.find((o) => o.id === flow.chosen) ?? OPTIONS[0]!
}

function Ask({ flow, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const nurse = person(o.staffId!)
  const name = firstName(nurse)
  return {
    title: `Ask ${name}`,
    description: "Check the request before it goes out.",
    body: (
      <>
        <GapHeader state="open" />
        <div className="bw-box">
          <div className="bw-row">
            <Avatar name={o.title} src={`/portraits/${nurse.id}.jpg`} decorative />
            <span className="bw-grow">
              <Text style="label.md">{o.title}</Text>
              <Text style="body.sm" color="muted">
                {o.how}
              </Text>
            </span>
          </div>
          <Facts
            items={[
              { label: "Shift", value: `${gapTitle}, ${shiftHours(GAP.shift)}` },
              { label: "Why them", value: o.reason },
              { label: "What they're owed", value: o.owed ?? o.cost ?? "" },
              { label: "Answer by", value: "10:20 (2 h, priority Soon)" },
            ]}
          />
        </div>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-xs)" }}>
          <Text style="label.md">What {name} will read</Text>
          <div className="bw-message">
            <Text style="body.sm">
              Hi {name}, could you cover the afternoon shift today, Wed 10 Feb, 15:00 to 23:00? It would be an extra shift, paid as hours still due. Please answer by 10:20. You can say no without a reason. Carme
            </Text>
          </div>
        </section>
        <Text style="body.sm" color="muted">
          The gap stays open on the roster while waiting. Nothing changes in the plan until the yes is checked and applied.
        </Text>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("options")} />
        <Button label="Send request" variant="primary" iconStart="send" onPress={() => go("waiting")} />
      </>
    ),
  }
}

/* ---------- Waiting for an answer ---------- */

function Waiting({ flow, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const name = firstName(person(o.staffId!))
  const no = () => go("options", { declined: [...flow.declined, o.id], chosen: OPTIONS.find((x) => x.id !== o.id && !flow.declined.includes(x.id))!.id })
  return {
    title: `Waiting for ${name}`,
    description: `${gapTitle} · request sent 08:20`,
    body: (
      <>
        <GapHeader state="waiting" />
        <div className="bw-box">
          <Facts
            items={[
              { label: "Asked", value: o.title },
              { label: "Sent", value: "08:20" },
              { label: "Answer by", value: "10:20, in 2 h" },
              { label: "If no answer", value: `Back to the options, with ${OPTIONS[1]!.title} first` },
            ]}
          />
        </div>
        <Text style="body.sm" color="muted">
          The gap stays open until a change is applied. New incidents can come in meanwhile.
        </Text>
        <div className="bw-demo">
          <Text style="label.sm" color="muted">
            Prototype only: choose {name}'s answer
          </Text>
          <div className="bw-row" data-wrap>
            <Button label="Yes" size="sm" iconStart="thumbs-up" onPress={() => go("recheck")} />
            <Button label="No" size="sm" iconStart="thumbs-down" onPress={no} />
            <Button label="No answer by 10:20" size="sm" iconStart="clock" onPress={no} />
          </div>
        </div>
      </>
    ),
    actions: <Button label="Withdraw request" onPress={() => go("options")} />,
  }
}

/* ---------- 5 · Does it still fit the plan? Apply change ---------- */

function Recheck({ flow, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const name = firstName(person(o.staffId!))
  return {
    title: "Does it still fit the plan?",
    description: `${name} said yes at 09:04`,
    body: (
      <>
        <GapHeader state="waiting" />
        <Text style="body.sm">Her yes is checked again against the plan as it stands now, since it may have changed while waiting.</Text>
        <div className="bw-box">
          <Checks
            items={[
              `${name} is still free on ${dayLabel(GAP.date)}`,
              "12 h rest kept before and after the shift",
              "Under 48 h this week",
              "The afternoon still needs a nurse",
              "No new rule broken in February",
            ]}
          />
        </div>
        <Banner tone="success" title="It still fits" description={`Applying makes plan version 2 and tells ${name} and the afternoon team.`} />
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("waiting")} />
        <Button label="Apply change" variant="primary" iconStart="check" onPress={() => go("applied", { outcome: "covered" })} />
      </>
    ),
  }
}

function Applied({ flow, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const name = firstName(person(o.staffId!))
  return {
    title: "Change applied",
    description: "Plan version 2 · 09:05",
    body: (
      <>
        <GapHeader state="covered" />
        <Banner tone="success" title="Plan up to date" description="Every shift in February has what it needs." />
        <div className="bw-box">
          <Facts
            items={[
              { label: "Change", value: `${o.title} covers ${gapPhrase}` },
              { label: "Logged", value: o.owed ? `Extra shift, ${o.owed.split(", ")[1] ?? o.owed}` : (o.cost ?? "") },
              { label: "Told", value: `${name} and the afternoon team (4)` },
              { label: "Shifts with no spare", value: "Back to 5" },
            ]}
          />
        </div>
      </>
    ),
    actions: <Button label="Done" variant="primary" onPress={() => go("overview")} />,
  }
}
