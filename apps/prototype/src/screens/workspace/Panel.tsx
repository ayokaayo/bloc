import { publishedPlan, type IsoDate, type Plan } from "@bloc/domain"
import { Badge, Banner, Button, DatePicker, EmptyState, Icon, Select, Text, Avatar } from "@dna/web"
import { useEffect, useId, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"
import { ward, type StaffMember } from "@bloc/domain"
import { ArrowsLeftRight, BookOpen, CalendarX, Check, Thermometer, UserMinus, UsersThree, type Icon as PhosphorIcon } from "@phosphor-icons/react"
import { ATTR, attrsOf, CELL } from "./glyphs.tsx"
import { dayLabel, figuresOf, firstName, gapsOf, person, people, portrait, shiftHours, shortName, SHIFT_NAME } from "./model.ts"
import { BLOCKED, blockedTotal, changesOf, GAP, OPTIONS, type CoverOption } from "./options.ts"
import { ChangesTable, Checks, Facts, GapStateBadge, KindBadge, More, OptionFace, PriorityBadge, StepTrail, type GapState } from "./parts.tsx"

export type Step = "overview" | "report" | "impact" | "options" | "ask" | "waiting" | "recheck" | "applied" | "cover"

export interface Flow {
  step: Step
  /** Sergi's absence is in the plan. */
  reported: boolean
  /** The option picked in the list. */
  chosen: string
  /** Options whose nurse said no, or did not answer. */
  declined: string[]
  outcome: "covered" | "left" | undefined
  /** The incident being reported: who, from when to when, and why. */
  draft: Draft
}

export interface Draft {
  staffId: string
  start: IsoDate
  end: IsoDate
  reason: "sick-leave" | "absence" | "training" | "conflict"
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
  // Bloc's own panel rather than DNA's Drawer: its footer puts one wide action to move on beside a small one to
  // step back, which also works on a phone.
  return (
    <aside className="bw-side" data-wide={content.wide ? "" : undefined} aria-labelledby="bw-side-title">
      <header className="bw-side-head">
        <h2 id="bw-side-title" className="font-heading text-heading-md text-fg-default" style={{ margin: 0 }}>
          {content.title}
        </h2>
        {content.description && <p className="font-text text-body-sm text-fg-muted" style={{ margin: 0 }}>{content.description}</p>}
        {trail !== undefined && <StepTrail current={flow.step === "applied" ? 5 : trail} />}
      </header>
      <div className="bw-side-body">{content.body}</div>
      {content.actions && <footer className="bw-side-foot">{content.actions}</footer>}
    </aside>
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
  cover: Cover,
}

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
  const report = <Button label="Report incident" variant="primary" iconStart="plus" onPress={() => go("report")} />
  if (flow.outcome === "left") {
    return {
      title: "Gaps",
      description: "February 2027 · 1 open",
      body: (
        <div className="bw-box">
          <span>
            <Text style="label.md">{gapTitle}</Text>
            <Text style="body.sm" color="muted">
              4 nurses, minimum 4 · starts in 8 h
            </Text>
          </span>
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
      actions: report,
    }
  }
  const covered = flow.outcome === "covered"
  return {
    title: "Gaps",
    description: "February 2027 · none open",
    body: (
      <>
        <EmptyState
          icon="check-circle"
          title="Plan up to date"
          description={covered ? "Every shift has what it needs." : "Every shift has what it needs. 5 shifts sit at their minimum, all on Sundays: tight, not gaps."}
        />
        {covered && (
          <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-xs)" }}>
            <Text style="label.md">Changes today</Text>
            <button type="button" className="bw-option-head bw-box" style={{ padding: "var(--dna-space-sm) var(--dna-space-md)" }} onClick={() => go("cover")}>
              <span className="bw-mark" style={{ position: "static", boxShadow: "none" }} aria-hidden>
                <ArrowsLeftRight size={10} weight="bold" />
              </span>
              <span className="bw-grow">
                <Text style="label.md">
                  {chosenOf(flow).title} covers {shortName(person(flow.draft.staffId))}
                </Text>
                <Text style="body.sm" color="muted">
                  {gapTitle} · plan version 2
                </Text>
              </span>
              <Icon name="chevron-right" color="muted" />
            </button>
          </section>
        )}
        <Text style="body.sm" color="muted" align="center">
          Click a nurse's shift on the roster to report an incident. Shift-click to pick a period.
        </Text>
      </>
    ),
    actions: report,
  }
}

/* ---------- 1 · Report incident ---------- */

function Report(p: PanelProps): PanelContent {
  const shifts = shiftsOf(p.flow.draft)
  return {
    title: "Report incident",
    description: "What changed. No diagnosis is recorded.",
    body: <ReportForm {...p} />,
    actions: (
      <>
        <Button label="Cancel" onPress={() => p.go("overview")} />
        <Button label="See impact" variant="primary" iconEnd="arrow-right" isDisabled={shifts.length === 0} onPress={() => p.go("impact", { reported: true })} />
      </>
    ),
  }
}

/** The nurse's shifts in the reported period. */
export function shiftsOf(d: Draft) {
  return publishedPlan.assignments.filter((a) => a.staffId === d.staffId && a.date >= d.start && a.date <= d.end).sort((x, y) => x.date.localeCompare(y.date))
}

function ReportForm({ flow, setFlow }: PanelProps) {
  const [what, setWhat] = useState("absence")
  const d = flow.draft
  const shifts = shiftsOf(d)
  const setDraft = (patch: Partial<Draft>) => setFlow((f) => ({ ...f, draft: { ...f.draft, ...patch } }))
  return (
    <>
      <RadioCards
        legend="What changed?"
        value={what}
        onChange={setWhat}
        options={[
          { value: "absence", label: "A nurse can't work", description: "Sick leave, an absence, training or a schedule conflict", Glyph: UserMinus },
          { value: "demand", label: "A shift needs more or fewer nurses", description: "More patients or heavier care", Glyph: UsersThree },
        ]}
      />
      {what === "absence" ? (
        <>
          <NursePicker value={d.staffId} onChange={(staffId) => setDraft({ staffId })} />
          <DatePicker
            key={`when-${d.start}-${d.end}`}
            label="When"
            mode="range"
            defaultValue={{ start: d.start, end: d.end }}
            description="One day or a period. On the roster, Shift-click another day to extend."
            onChange={(v) => v && typeof v === "object" && setDraft({ start: v.start, end: v.end })}
          />
          <div className="bw-box" data-tone="sunken" style={{ gap: "var(--dna-space-2xs)" }}>
            <Text style="label.sm" color="muted">
              {shifts.length === 0 ? "Their shifts in this period" : shifts.length === 1 ? "1 shift in this period" : `${shifts.length} shifts in this period`}
            </Text>
            {shifts.length === 0 ? (
              <Text style="body.sm">Not working in this period, so nothing to cover.</Text>
            ) : (
              shifts.map((a) => (
                <Text key={a.date} style="label.md">
                  {SHIFT_NAME[a.shift]}, {dayLabel(a.date)} · {shiftHours(a.shift)}
                </Text>
              ))
            )}
          </div>
          <RadioCards
            legend="Reason"
            value={d.reason}
            onChange={(reason) => setDraft({ reason: reason as Draft["reason"] })}
            columns={2}
            options={[
              { value: "sick-leave", label: "Sick leave", Glyph: Thermometer },
              { value: "absence", label: "Absence", description: "Family emergency", Glyph: UserMinus },
              { value: "training", label: "Training", Glyph: BookOpen },
              { value: "conflict", label: "Schedule conflict", Glyph: CalendarX },
            ]}
          />
        </>
      ) : (
        <>
          <DatePicker label="Day" defaultValue={d.start} />
          <RadioCards
            legend="Shift"
            value="T"
            onChange={() => {}}
            columns={2}
            options={(["M", "T", "N"] as const).map((s) => ({ value: s, label: SHIFT_NAME[s], description: shiftHours(s), Glyph: CELL[s].Glyph }))}
          />
          <Select label="Nurses needed now" defaultValue="5" options={["3", "4", "5", "6", "7", "8"].map((n) => ({ value: n, label: `${n} nurses` }))} description="The minimum; the target moves with it, one above." />
        </>
      )}
    </>
  )
}

/** Big radio areas: icon, title and a line of help; idle, hover, selected, focus and disabled states. */
function RadioCards(props: {
  legend: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string; description?: string; Glyph: PhosphorIcon; disabled?: boolean }[]
  columns?: 1 | 2
}) {
  const name = useId()
  return (
    <fieldset className="bw-radios" data-cols={props.columns ?? 1}>
      <legend>{props.legend}</legend>
      {props.options.map((o) => (
        <label key={o.value} className="bw-radio">
          <input type="radio" name={name} value={o.value} checked={props.value === o.value} disabled={o.disabled} onChange={() => props.onChange(o.value)} />
          <span className="bw-radio-icon" aria-hidden>
            <o.Glyph size={18} weight="fill" />
          </span>
          <span className="bw-radio-text">
            <span className="bw-radio-title">{o.label}</span>
            {o.description && <span className="bw-radio-desc">{o.description}</span>}
          </span>
          <span className="bw-radio-check" aria-hidden>
            {props.value === o.value && <Check size={11} weight="bold" />}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

/** The nurse, with their photo and the roster's icons; opens a searchable list to change them. */
function NursePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const nurse = person(value)
  const list = ward.staff.filter((s) => s.role !== "student" && s.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="bw-picker">
      <span className="bw-picker-label" id="bw-nurse-label">
        Nurse
      </span>
      <div className="bw-person">
        <Avatar name={nurse.name} src={portrait(nurse.id)} decorative />
        <span className="bw-person-name">
          <Text style="label.md">{shortName(nurse)}</Text>
          <AttrIcons staff={nurse} />
        </span>
        <Button label={open ? "Close" : "Change"} size="sm" variant="tertiary" onPress={() => setOpen(!open)} />
      </div>
      {open && (
        <>
          <input className="bw-picker-search" placeholder="Search nurses" aria-label="Search nurses" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          <ul className="bw-picker-list" role="listbox" aria-labelledby="bw-nurse-label">
            {list.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={s.id === value}
                  className="bw-picker-option"
                  onClick={() => {
                    onChange(s.id)
                    setOpen(false)
                    setQ("")
                  }}
                >
                  <Avatar name={s.name} src={portrait(s.id)} size="sm" decorative />
                  <span className="bw-grow">{shortName(s)}</span>
                  <AttrIcons staff={s} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function AttrIcons({ staff }: { staff: StaffMember }) {
  return (
    <span className="bw-attrs" style={{ alignItems: "center", gap: "var(--dna-space-2xs)" }}>
      {attrsOf(staff).map((a) => {
        const { Glyph, label } = ATTR[a]
        return (
          <span key={a} className="bw-row" style={{ gap: "var(--dna-space-3xs)" }}>
            <Glyph size={14} weight="fill" aria-hidden />
            <span className="font-text text-label-sm text-fg-muted">{label}</span>
          </span>
        )
      })}
    </span>
  )
}

/* ---------- 2 · See impact ---------- */

function Impact({ flow, incidentPlan, go }: PanelProps): PanelContent {
  const before = gapsOf(publishedPlan)
  const gaps = gapsOf(incidentPlan).filter((g) => !before.some((b) => b.date === g.date && b.shift === g.shift))
  const nurse = person(flow.draft.staffId)
  const shifts = shiftsOf(flow.draft)
  const period = flow.draft.start === flow.draft.end ? dayLabel(flow.draft.start) : `${dayLabel(flow.draft.start)} to ${dayLabel(flow.draft.end)}`
  const [was, now] = [figuresOf(publishedPlan), figuresOf(incidentPlan)]
  return {
    title: `Impact: ${shortName(nurse)} can't work`,
    description: `${period} · ${shifts.length === 1 ? "1 shift" : `${shifts.length} shifts`} · reported 06:40`,
    body: (
      <>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-sm)" }}>
          <Text style="heading.sm" level={3}>
            {gaps.length === 0 ? "No gap opened" : gaps.length === 1 ? "1 gap opened" : `${gaps.length} gaps opened`}
          </Text>
          {gaps.length === 0 && <Text style="body.sm" color="muted">Every shift it touches still has what it needs. The change is logged.</Text>}
          {gaps.map((g) => (
            <div key={`${g.date}${g.shift}`} className="bw-box">
              <span style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
                <Text style="label.md">
                  {SHIFT_NAME[g.shift]}, {dayLabel(g.date)}
                </Text>
                <Text style="body.sm" color="muted">
                  {g.staffed} nurses for a minimum of {g.minimum} and a target of {g.target} · starts in {Math.max(0, Math.floor(g.hoursToStart - 40 / 60))} h
                </Text>
              </span>
              <div className="bw-row" data-wrap>
                <KindBadge kind={g.kind} />
                <PriorityBadge priority={g.priority} />
                <GapStateBadge state="open" />
              </div>
              {g.kind === "margin" && <Text style="body.sm">Still safe, but the spare nurse is gone: one more absence makes it a shortage.</Text>}
            </div>
          ))}
        </section>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-xs)" }}>
          <Text style="heading.sm" level={3}>
            The month
          </Text>
          <Text style="body.sm" color="muted">
            Shifts with no spare go from {was.noSpare} to {now.noSpare}. {now.belowMinimum === 0 ? "Nothing falls below its minimum." : `${now.belowMinimum} below minimum.`} The figures above the roster show the rest.
          </Text>
        </section>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-xs)" }}>
          <Text style="heading.sm" level={3}>
            At risk
          </Text>
          <Text style="body.sm" color="muted">
            {flow.draft.reason === "sick-leave" ? "Shifts after the period stay at risk until the leave's end is confirmed." : "None. The period has a known end."}
          </Text>
        </section>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("report", { reported: false })} />
        {gaps.length > 0 ? (
          <Button label="Find cover" variant="primary" iconEnd="arrow-right" onPress={() => go("options")} />
        ) : (
          <Button label="Done" variant="primary" onPress={() => go("overview")} />
        )}
      </>
    ),
  }
}

/* ---------- A cover, from either end on the roster ---------- */

function Cover({ flow, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const away = person(flow.draft.staffId)
  return {
    title: "Cover",
    description: `${gapTitle} · plan version 2`,
    body: (
      <>
        <div className="bw-box">
          <div className="bw-row">
            <Avatar name={away.name} src={portrait(away.id)} decorative />
            <span className="bw-grow">
              <Text style="label.md">{shortName(away)}</Text>
              <Text style="body.sm" color="muted">
                Can't work · {SHIFT_NAME[GAP.shift].toLowerCase()} removed
              </Text>
            </span>
          </div>
          <div className="bw-row" style={{ paddingInlineStart: "var(--dna-space-xs)", color: "var(--bw-brand)" }}>
            <ArrowsLeftRight size={16} weight="bold" aria-hidden />
            <Text style="label.sm" color="muted">
              Covered by
            </Text>
          </div>
          {o.staffId && (
            <div className="bw-row">
              <Avatar name={o.title} src={portrait(o.staffId)} decorative />
              <span className="bw-grow">
                <Text style="label.md">{o.title}</Text>
                <Text style="body.sm" color="muted">
                  {o.how} · {shiftHours(GAP.shift)}
                </Text>
              </span>
            </div>
          )}
        </div>
        <Facts
          items={[
            { label: "Reported", value: "06:40, absence" },
            { label: "Asked", value: "08:20, answer by 10:20" },
            { label: "Said yes", value: "09:04" },
            { label: "Applied", value: "09:05, plan version 2" },
            { label: "Logged", value: o.owed ?? o.cost ?? "" },
          ]}
        />
      </>
    ),
    actions: <Button label="Back to gaps" variant="primary" onPress={() => go("overview")} />,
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
