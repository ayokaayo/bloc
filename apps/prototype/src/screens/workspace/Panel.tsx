import { publishedPlan, type Gap, type IsoDate, type Plan } from "@bloc/domain"
import { Badge, Banner, Button, DatePicker, EmptyState, Icon, Select, Text, Avatar } from "@dna/web"
import { useEffect, useId, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react"
import { ward, type StaffMember } from "@bloc/domain"
import {
  ArrowBendDownRight,
  ArrowsLeftRight,
  BellRinging,
  BookOpen,
  CalendarX,
  ChatCircleText,
  Check,
  CheckCircle,
  Coins,
  DeviceMobile,
  EyeSlash,
  Globe,
  HandWaving,
  Hourglass,
  Info,
  PencilSimple,
  Sparkle,
  Thermometer,
  ThumbsDown,
  ThumbsUp,
  Clock,
  UserMinus,
  UsersThree,
  WarningCircle,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react"
import { ATTR, attrsOf, CELL } from "./glyphs.tsx"
import { dayLabel, figuresOf, firstName, newGaps, person, people, portrait, ruleCount, shiftHours, shortName, SHIFT_NAME } from "./model.ts"
import { BLOCKED, blockedTotal, changesOf, GAP, givesLabel, OPTIONS, SCENARIO, type Change, type CoverOption } from "./options.ts"
import { Checks, Facts, More, OptionFace, StepTrail, type GapState } from "./parts.tsx"
import { Deltas, FacetTag, GapCard, INCIDENT_STATUS, Notice, PersonRow, Section, STATE, Stats } from "./cards.tsx"
import { PREVIEW_NURSE } from "./nurse-request.ts"
import { REASON, STATUS_LABEL, type IncidentRow } from "./incidents.ts"

import { followUpFor, gapKey, gapLabel, pending, type FollowUp } from "./follow-up.ts"

export type Step = "overview" | "report" | "impact" | "options" | "ask" | "waiting" | "recheck" | "applied" | "cover" | "incident"

/** Every page the app holds: the prototype's, then the case study's, all under one roof. */
export type View = "nurse" | "roster" | "incidents" | "staff" | "flow" | "alternatives" | "assumptions" | "documents"

export interface Flow {
  followUps: FollowUp[]
  activeFollowUp: string | undefined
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
  /** Where it came from: the nurse's own app, or reported by hand as the backup. */
  source: "app" | "manager"
  /** The manager has opened it: its alert is gone. */
  seen: boolean
  /** A request is out to the chosen option's nurse. */
  asked: boolean
  /** Her answer, once it arrives: a yes still waits for the manager to apply it. */
  answer: "yes" | undefined
  /** The nurse can work after all. */
  withdrawn: boolean
  /** The main area: a product page, or a case-study page. */
  view: View
  /** In Documents: the document open, or the library. */
  doc: string | undefined
  /** The incident open in its profile. */
  profile: string
}

export interface Draft {
  staffId: string
  start: IsoDate
  end: IsoDate
  reason: "sick-leave" | "absence" | "training" | "conflict"
}

interface Props {
  incidents: IncidentRow[]
  flow: Flow
  setFlow: Dispatch<SetStateAction<Flow>>
  incidentPlan: Plan
  plan: Plan
  onManageGap: (gap: Gap) => void
}

const TRAIL: Partial<Record<Step, number>> = { report: 0, impact: 1, options: 2, ask: 3, waiting: 3, recheck: 4, applied: 4 }

/** The side panel: one state of the re-planning flow at a time, beside the roster. */
export function Panel(p: Props) {
  const { flow } = p
  const go = (step: Step, patch: Partial<Flow> = {}) => p.setFlow((f) => ({ ...f, ...patch, step }))
  const content = PANELS[flow.step]({ ...p, go })
  // Each step opens at its top.
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
  }, [flow.step])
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
        {trail !== undefined && (
          <StepTrail
            current={flow.step === "applied" ? 5 : trail}
            locked={lockedSteps(flow)}
            onGo={(i) => (i === 0 ? go("report", { reported: false }) : go(i === 1 ? "impact" : "options"))}
          />
        )}
      </header>
      <div className="bw-side-body" ref={body}>{content.body}</div>
      {content.actions && <footer className="bw-side-foot">{content.actions}</footer>}
    </aside>
  )
}

/** Why a done milestone can't be reopened; undefined where going back is safe. */
function lockedSteps(flow: Flow): (string | undefined)[] {
  const sent = flow.asked || flow.answer === "yes" ? "The request is out: withdraw it first" : undefined
  const done = flow.outcome ? "Applied: the plan has a new version" : undefined
  return [
    done ?? sent ?? (flow.source === "app" ? "Reported from the nurse's app: it can't be edited here" : undefined),
    done ?? sent,
    done ?? sent,
    done ?? "The request was sent",
    done,
  ]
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
  incident: IncidentProfile,
}

const gapTitle = `${SHIFT_NAME[GAP.shift]}, ${dayLabel(GAP.date)}`
/** In a sentence: the afternoon of Wed 10 Feb. */
const gapPhrase = `the ${SHIFT_NAME[GAP.shift].toLowerCase()} of ${dayLabel(GAP.date)}`

/** The gap's line: what it is, how urgent, and where it stands. */
/* ---------- Overview: what needs the manager, by priority ---------- */

function Overview(p: PanelProps): PanelContent {
  const { flow, go } = p
  const live = p.incidents.find((i) => i.live)!
  const nurse = person(flow.draft.staffId)
  const o = chosenOf(flow)
  const asked = o.staffId ? firstName(person(o.staffId)) : ""
  const arrived = flow.source === "app" && !flow.reported && !flow.withdrawn
  const yes = flow.answer === "yes" && !flow.outcome
  const waiting = flow.asked && !flow.answer && !flow.outcome
  const open = flow.reported && !flow.outcome && !flow.withdrawn
  const alerts = Number(arrived) + Number(yes)
  // Gaps further ahead: the rest of the leave, and any knock-on of the cover chosen.
  const later = flow.reported && !flow.withdrawn ? newGaps(p.plan).filter(g => gapKey(g) !== gapKey(GAP) || !!followUpFor(flow.followUps, g)) : []
  const toFollow = live.gaps.filter(g => g.state === "open" || g.state === "waiting").length
  const openIncident = () => go("incident", { view: "incidents", profile: live.id, seen: true })
  return {
    title: "Today",
    description: `${dayLabel(GAP.date)} · ${alerts === 0 ? (toFollow > 0 ? `${toFollow} ${toFollow === 1 ? "gap" : "gaps"} to follow` : "no new alerts") : alerts === 1 ? "1 alert" : `${alerts} alerts`}`,
    body: (
      <>
        {alerts > 0 && (
          <Section label="Needs you">
            {arrived && (
              <Alert
                tone="danger"
                Glyph={DeviceMobile}
                kicker={`${flow.seen ? "Needs review" : "New incident"} · 06:38`}
                title={`${shortName(nurse)} is off sick until ${dayLabel(SCENARIO.end)}`}
                text={`Reported from ${firstName(nurse)}'s app. Sick leave, no diagnosis recorded. ${firstName(nurse)}'s ${shiftsOf(flow.draft).length} shifts this week come off, the first this afternoon.`}
                actions={
                  <>
                    <Button label="See impact" size="sm" variant="primary" iconEnd="arrow-right" onPress={() => go("impact", { reported: true, seen: true })} />
                    <Button label="Open incident" size="sm" onPress={openIncident} />
                  </>
                }
              />
            )}
            {yes && (
              <Alert
                tone="success"
                Glyph={ChatCircleText}
                kicker="Answer · 09:04"
                title={`${asked} said yes`}
                text="Check it still fits the plan, then apply it."
                actions={<Button label="Check and apply" size="sm" variant="primary" iconEnd="arrow-right" onPress={() => go("recheck")} />}
              />
            )}
          </Section>
        )}
        {open && (
          <Section label="Open gaps · today" aside="1">
            <ScenarioGap
              state={flow.outcome === "left" ? "left" : waiting ? "waiting" : "open"}
              step="overview"
              note={waiting ? `Waiting for ${asked}, answer by 10:20. Their answer updates the incident on its own.` : yes ? `${asked} said yes. Nothing changes until you apply it.` : "Nobody asked yet."}
            >
              <div className="bw-row" data-wrap>
                <Button label="Open incident" size="sm" onPress={openIncident} />
                {!waiting && !yes && <Button label="Find cover" size="sm" variant="primary" onPress={() => go("options")} />}
              </div>
            </ScenarioGap>
          </Section>
        )}
        {flow.outcome === "left" && !followUpFor(flow.followUps, GAP) && (
          <Section label="Left open" aside="1">
            <ScenarioGap state="left" step="overview" note="Left open at 08:16, no reason needed for a gap with no spare. Its priority rises as the shift nears.">
              <div>
                <Button label="Review left-open gap" size="sm" onPress={() => { const gap = newGaps(p.plan).find(g => gapKey(g) === gapKey(GAP)); if (gap) p.onManageGap(gap) }} />
              </div>
            </ScenarioGap>
          </Section>
        )}
        {later.length > 0 && (
          <Section label="Coming up" aside={String(later.length)}>
            {later.map((g) => (
              <FollowUpGap key={gapKey(g)} gap={g} p={p} />
            ))}
          </Section>
        )}
        {!arrived && live.status === "settled" && (
          <Notice tone="success" Glyph={CheckCircle} title="All gaps reviewed">
            {live.gaps.some(g => g.state === "left") ? "Each gap is covered or deliberately left open. Left-open shifts still have no spare; you can reopen them." : "All gaps from this incident are covered. The five shifts originally published at minimum remain unchanged."}
          </Notice>
        )}
        {flow.followUps.some(d => d.phase === "covered") && <Section label="Further cover applied">{flow.followUps.filter(d => d.phase === "covered").map(d => <div className="bw-box" key={gapKey(d.gap)}><Text style="label.md">{person(d.staffId!).name}</Text><Text style="body.sm" color="muted">{gapLabel(d.gap)} · plan version {d.version}</Text><Text style="body.sm">Confirmed · +8 h, paid as hours still due</Text></div>)}</Section>}
        {flow.outcome === "covered" && (
          <Section label="Changes today">
            <button type="button" className="bw-option-head bw-box" style={{ padding: "var(--dna-space-sm) var(--dna-space-md)" }} onClick={() => go("cover")}>
              <span className="bw-mark" style={{ position: "static", boxShadow: "none" }} aria-hidden>
                <ArrowsLeftRight size={10} weight="bold" />
              </span>
              <span className="bw-grow">
                <Text style="label.md">
                  {o.title} covers {shortName(nurse)}
                </Text>
                <Text style="body.sm" color="muted">
                  {gapTitle} · plan version 2
                </Text>
              </span>
              <Icon name="chevron-right" color="muted" />
            </button>
          </Section>
        )}
        <Text style="body.sm" color="muted" align="center">
          Nurses report from their app. To report by hand, <strong>click a shift</strong> on the roster, or <strong>Shift-click</strong> for a period.
        </Text>
      </>
    ),
    actions: <div className="bw-report-action">
      {(flow.reported || flow.outcome || flow.asked) && <Text style="body.sm" color="muted">Restart demo to report another incident.</Text>}
      <Button label="Report incident" iconStart="plus" isDisabled={flow.reported || !!flow.outcome || flow.asked} onPress={() => go("report")} />
    </div>,
  }
}

/** An alert: a system notice the manager acts on. */
function Alert(props: { tone: "danger" | "success" | "info"; Glyph: PhosphorIcon; kicker: string; title: string; text: string; actions: ReactNode }) {
  const { Glyph } = props
  return (
    <div className="bw-alert" data-tone={props.tone} role="alert">
      <span className="bw-notice-icon" aria-hidden>
        <Glyph size={16} weight="fill" />
      </span>
      <span className="bw-grow bw-stack-3xs">
        <span className="bw-alert-kicker">{props.kicker}</span>
        <span className="bw-notice-title">{props.title}</span>
        <span className="bw-notice-text">{props.text}</span>
        <span className="bw-row" data-wrap style={{ marginTop: "var(--dna-space-xs)" }}>
          {props.actions}
        </span>
      </span>
    </div>
  )
}

/* ---------- 1 · Report incident ---------- */

function Report(p: PanelProps): PanelContent {
  const shifts = shiftsOf(p.flow.draft)
  const supported = isScenarioDraft(p.flow.draft)
  return {
    title: "Report incident",
    description: "What changed. No diagnosis is recorded.",
    body: <ReportForm {...p} />,
    actions: (
      <>
        <Button label="Cancel" onPress={() => p.go("overview", { draft: { ...SCENARIO } })} />
        <Button label="See impact" variant="primary" iconEnd="arrow-right" isDisabled={shifts.length === 0 || !supported} onPress={() => p.go("impact", { reported: true, seen: true, source: "manager", withdrawn: false })} />
      </>
    ),
  }
}

/** Cover options currently belong to scenario A only. Keep other form drafts from applying its cover. */
const isScenarioDraft = (d: Draft) => d.staffId === SCENARIO.staffId && d.start === SCENARIO.start && d.end === SCENARIO.end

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
          { value: "demand", label: "A shift needs more or fewer nurses", description: "Coming next in the prototype", Glyph: UsersThree, disabled: true },
        ]}
      />
      {what === "absence" ? (
        <>
          {!isScenarioDraft(d) && (
            <Notice tone="info" Glyph={Info} title="This walkthrough covers Sergi’s sick leave, 10 to 16 February">
              Other nurses and periods can be explored in the form; their cover flow is not wired yet.
              <Button label="Use walkthrough example" size="sm" onPress={() => setDraft({ ...SCENARIO })} />
            </Notice>
          )}
          <NursePicker value={d.staffId} onChange={(staffId) => setDraft({ staffId })} />
          <div className="bw-stack-3xs">
            <DatePicker
              key={`when-${d.start}-${d.end}`}
              label="When"
              mode="range"
              defaultValue={{ start: d.start, end: d.end }}
              description="One day or a period."
              onChange={(v) => v && typeof v === "object" && setDraft({ start: v.start, end: v.end })}
            />
            <Text style="body.sm" color="muted">On the roster, <strong>Shift-click another day</strong> to extend.</Text>
          </div>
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

/** Hours until the afternoon starts, at the demo's clock for each step. */
const STARTS_IN: Partial<Record<Step, string>> = { impact: "8 h", options: "7 h", ask: "7 h", waiting: "7 h", recheck: "6 h", applied: "6 h", overview: "7 h" }

/** Scenario A's gap: the afternoon of 10 Feb at its minimum. */
function ScenarioGap({ state, step, note, children }: { state: GapState; step: Step; note?: ReactNode; children?: ReactNode }) {
  const staffed = state === "covered" ? 5 : 4
  return (
    <GapCard
      date={gapTitle}
      shift={GAP.shift}
      hours={shiftHours(GAP.shift)}
      {...(STARTS_IN[step] ? { startsIn: STARTS_IN[step] } : {})}
      staffed={staffed}
      minimum={4}
      target={5}
      kind="margin"
      priority="soon"
      state={state}
      {...(note ? { note } : {})}
    >
      {children}
    </GapCard>
  )
}

function Impact({ flow, incidentPlan, go }: PanelProps): PanelContent {
  const gaps = newGaps(incidentPlan)
  const nurse = person(flow.draft.staffId)
  const shifts = shiftsOf(flow.draft)
  const period = flow.draft.start === flow.draft.end ? dayLabel(flow.draft.start) : `${dayLabel(flow.draft.start)} to ${dayLabel(flow.draft.end)}`
  const [was, now] = [figuresOf(publishedPlan), figuresOf(incidentPlan)]
  const month: Change[] = [
    { label: "Shifts below minimum", now: was.belowMinimum, after: now.belowMinimum, better: "lower" },
    { label: "Shifts with no spare", now: was.noSpare, after: now.noSpare, better: "lower" },
    { label: "Shifts below target", now: was.belowTarget, after: now.belowTarget, better: "lower" },
    { label: "Rules touched", now: ruleCount(was), after: ruleCount(now), better: "lower" },
  ]
  return {
    title: "See impact",
    description: `What ${shortName(nurse)}'s absence does to February.`,
    body: (
      <>
        <PersonRow
          name={shortName(nurse)}
          src={portrait(nurse.id)}
          line={`Can't work · ${period} · ${shifts.length === 1 ? "1 shift" : `${shifts.length} shifts`}`}
          aside={<span className="bw-time">Reported {flow.source === "app" ? "06:38" : "06:40"}</span>}
        />
        <Section label={gaps.length === 0 ? "No gap opened" : gaps.length === 1 ? "1 gap opened" : `${gaps.length} gaps opened`}>
          {gaps.length === 0 && (
            <Notice tone="success" Glyph={CheckCircle} title="Every shift still has what it needs">
              The change is logged on the plan.
            </Notice>
          )}
          {gaps.map((g) => (
            <GapOf key={`${g.date}${g.shift}`} gap={g} note={g.kind === "margin" ? "Still safe, but the spare nurse is gone: one more absence makes it a shortage." : "Below its minimum: not safe until someone covers it."} />
          ))}
        </Section>
        <Section label="The month" aside="Before → after">
          <Deltas rows={month} />
        </Section>
        <Section label="At risk">
          {flow.draft.reason === "sick-leave" ? (
            <Notice tone="warning" Glyph={WarningCircle} title="Later shifts may follow">
              Shifts after the period stay at risk until the leave's end is confirmed.
            </Notice>
          ) : (
            <Notice tone="success" Glyph={CheckCircle} title="Nothing else at risk">
              The period has a known end.
            </Notice>
          )}
        </Section>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => (flow.source === "app" ? go("overview") : go("report", { reported: false }))} />
        {gaps.length > 0 ? (
          <Button label="Find cover" variant="primary" iconEnd="arrow-right" onPress={() => go("options")} />
        ) : (
          <Button label="Done" variant="primary" onPress={() => go("overview")} />
        )}
      </>
    ),
  }
}

/** Starts in 8 h, or 4 d 3 h further ahead: the demo's clock is 06:40. */
const startsIn = (hours: number) => {
  const h = Math.max(0, Math.floor(hours - 40 / 60))
  return h < 24 ? `${h} h` : `${Math.floor(h / 24)} d ${h % 24} h`
}

/** A gap the domain computed, as a card. */
function GapOf({ gap: g, note, state = "open", children }: { gap: Gap; note: ReactNode; state?: GapState; children?: ReactNode }) {
  return (
    <GapCard
      date={`${SHIFT_NAME[g.shift]}, ${dayLabel(g.date)}`}
      shift={g.shift}
      hours={shiftHours(g.shift)}
      startsIn={startsIn(g.hoursToStart)}
      staffed={g.staffed}
      minimum={g.minimum}
      target={g.target}
      kind={g.kind}
      priority={g.priority}
      state={state}
      note={note}
    >{children}</GapCard>
  )
}

function FollowUpGap({ gap, p }: { gap: Gap; p: PanelProps }) {
  const decision = followUpFor(p.flow.followUps, gap)
  const outstanding = pending(p.flow.followUps)
  const otherRequest = outstanding && gapKey(outstanding.gap) !== gapKey(gap)
  const state = decision?.phase === "left" ? "left" : decision?.phase === "waiting" || decision?.phase === "review" ? "waiting" : "open"
  const label = decision?.phase === "left" ? "Review left-open gap" : decision?.phase === "waiting" ? "View request" : decision?.phase === "review" ? "Review agreement" : "Find cover"
  const note = decision?.phase === "left" ? "Deliberately left open at minimum staffing. You can reopen this decision."
    : decision?.phase === "waiting" ? `Waiting for ${firstName(person(decision.staffId!))}. The roster is unchanged.`
    : decision?.phase === "review" ? `${firstName(person(decision.staffId!))} agreed. Review and apply to confirm cover.` : laterNote(gap, p.flow)
  return <GapOf gap={gap} state={state} note={note}>
    {!p.flow.outcome && <Text style="body.sm" color="muted">Handle 10 February first in this demo, then continue with the other shifts.</Text>}
    <Button label={otherRequest ? "Resume pending request" : label} size="sm" variant="primary" isDisabled={!p.flow.outcome} onPress={() => p.onManageGap(gap)} />
  </GapOf>
}

/** Open gaps after today's: the rest of the leave, and any knock-on of the cover. */
export function laterGaps(plan: Plan): Gap[] {
  return newGaps(plan).filter((g) => !(g.date === GAP.date && g.shift === GAP.shift))
}

function laterNote(g: Gap, flow: Flow): string {
  const o = chosenOf(flow)
  if (flow.outcome === "covered" && o.gives && o.gives.date === g.date && o.gives.shift === g.shift)
    return `Knock-on of today's cover: ${firstName(person(o.staffId!))} gave up her morning to keep 12 h rest.`
  if (flow.outcome === "covered" && o.from && g.date === GAP.date && g.shift === o.from)
    return `Knock-on of today's cover: ${firstName(person(o.staffId!))} moved from this morning to the afternoon, removing the morning's spare.`
  return `${shortName(person(flow.draft.staffId))}'s sick leave. Minimum staffing met. You can arrange cover now or leave this gap open.`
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
            { label: "Reported", value: `${flow.source === "app" ? "06:38" : "06:40"}, ${REASON[flow.draft.reason]}` },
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
      <Button label="Leave it open" variant="primary" onPress={() => go("overview", { outcome: "left", asked: false })} />
    ) : chosen.kind === "agency" ? (
      <Button label={`Approve ${chosen.cost?.split(" ")[0]} and ask`} variant="primary" iconEnd="arrow-right" onPress={() => go("ask")} />
    ) : (
      <Button label={`Ask ${firstName(person(chosen.staffId!))}`} variant="primary" iconEnd="arrow-right" onPress={() => go("ask")} />
    )
  return {
    title: "Find cover",
    description: `Ranked options for ${gapPhrase}.`,
    wide: true,
    body: (
      <>
        <ScenarioGap state="open" step="options" />
        {declined.map((d) => (
          <Notice key={d.id} tone="info" Glyph={ChatCircleText} title={`${firstName(d)} did not confirm cover`}>
            Remaining options are shown without this nurse. The gap is still open.
          </Notice>
        ))}
        <Section label="Which option to take?" aside={`${list.length - 1} options · ${blockedTotal} can't`}>
          <ol className="bw-options">
            {list.map((o, i) => (
              <OptionItem
                key={o.id}
                option={o}
                rank={i + 1}
                best={o.id === best.id && o.kind !== "leave"}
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
        </Section>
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

/** What an option needs before the plan changes, each with what it means. */
const NEED: Record<string, { Glyph: PhosphorIcon; tone: "info" | "warning" }> = {
  yes: { Glyph: HandWaving, tone: "info" },
  cost: { Glyph: Coins, tone: "warning" },
}

function OptionItem(props: { option: CoverOption; rank: number; best: boolean; next: CoverOption | undefined; selected: boolean; onSelect: () => void; plan: Plan }) {
  const { option: o, selected, best } = props
  const leave = o.kind === "leave"
  const label = leave ? "Left open" : o.staffId ? firstName(person(o.staffId)) : o.title
  const ref = useRef<HTMLLIElement>(null)
  // Keep a newly picked option in view; the first render keeps the panel at its top.
  const was = useRef(selected)
  useEffect(() => {
    if (selected && !was.current) ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    was.current = selected
  }, [selected])
  // Big numbers stay short: the rest of a value becomes its hint.
  const split = (label: string, value: string) => {
    const [head, ...rest] = value.split(", ")
    return { label, value: head!, ...(rest.length ? { hint: rest.join(", ") } : {}) }
  }
  const facts = [...o.facts.map((f) => split(f.label, f.value)), ...(o.owed ? [split("Owed", o.owed)] : []), ...(o.cost ? [{ label: "Cost to approve", value: o.cost }] : [])]
  return (
    <li ref={ref} className="bw-option" {...(selected ? { "data-selected": "" } : {})} {...(leave ? { "data-muted": "" } : {})} {...(best ? { "data-best": "" } : {})}>
      <button type="button" className="bw-option-head" aria-expanded={selected} onClick={props.onSelect}>
        <span className="bw-rank" aria-label={`Rank ${props.rank}`}>
          {leave ? "" : props.rank}
        </span>
        <OptionFace option={o} />
        <span className="bw-row" style={{ flexShrink: 0 }}>
          {best && <OptionTag tone="brand" Glyph={Sparkle} label="Best fit" />}
          {o.warning && <OptionTag tone="warning" Glyph={WarningCircle} label={o.gives ? `Gap on ${dayLabel(o.gives.date)}` : "Costs a spare"} />}
          {o.kind === "agency" && <OptionTag tone="neutral" Glyph={Globe} label={o.cost ?? "Agency"} />}
          {leave && <OptionTag tone="neutral" Glyph={EyeSlash} label="No cover" />}
        </span>
      </button>
      {selected && (
        <div className="bw-option-body">
          <Notice tone={best ? "brand" : "neutral"} Glyph={best ? Sparkle : Info} title={leave ? "If you leave it" : `Why ${props.rank === 1 ? "it ranks first" : `it ranks ${props.rank}`}`}>
            {o.reason}
          </Notice>
          {o.warning && (
            <Notice tone="warning" Glyph={WarningCircle} title={o.gives ? `Knock-on: ${givesLabel(o.gives)}` : "Side effect"}>
              {o.warning}
            </Notice>
          )}
          <Section label="What it changes" aside={leave ? "Now → left open" : `Now → with ${label}`}>
            <Deltas rows={changesOf(props.plan, o)} />
          </Section>
          {o.needs.length > 0 && (
            <Section label="Before anything changes">
              <ul className="bw-needs">
                {o.needs.map((n) => {
                  const need = NEED[/cost/i.test(n.label) ? "cost" : "yes"]!
                  return (
                    <li key={n.label} className="bw-need" data-tone={need.tone}>
                      <need.Glyph size={16} weight="fill" aria-hidden />
                      {n.label}
                    </li>
                  )
                })}
              </ul>
            </Section>
          )}
          {facts.length > 0 && (
            <Section label={o.staffId ? `About ${label}` : "Details"}>
              <Stats items={facts} />
            </Section>
          )}
          {best && props.next && props.next.kind !== "leave" && (
            <p className="bw-fallback">
              <ArrowBendDownRight size={14} weight="fill" aria-hidden /> <span>
                If {label} says no: <strong>{props.next.title}</strong>. {props.next.reason}
              </span>
            </p>
          )}
        </div>
      )}
    </li>
  )
}

function OptionTag({ tone, Glyph, label }: { tone: "brand" | "warning" | "neutral"; Glyph: PhosphorIcon; label: string }) {
  return (
    <span className="bw-tag" data-tone={tone}>
      <Glyph size={13} weight="fill" aria-hidden />
      {label}
    </span>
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
        <ScenarioGap state="open" step="ask" />
        <Section label="Request to">
          <PersonRow name={o.title} src={portrait(nurse.id)} line={o.how} />
          <Stats
              items={[
                { label: "Shift", value: shiftHours(GAP.shift) },
                { label: o.kind === "agency" ? "Cost approved" : "Owed", value: o.owed?.split(",")[0] ?? o.cost ?? "" },
                { label: "Answer by", value: "10:20", hint: "2 h · priority Soon" },
              ]}
            />
        </Section>
        <Section label={`What ${name} will read`}>
          <div className="bw-message">
            <Text style="body.sm">
              Hi {name}, could you {o.gives ? "cover the afternoon shift" : o.kind === "move" ? "move from the morning to the afternoon shift" : "cover the afternoon shift"} today, Wed 10 Feb, 15:00 to 23:00? {o.gives ? `To keep your 12 h rest, you'd have your ${givesLabel(o.gives)} off instead, so your total hours stay the same.` : o.kind === "move" ? "Your total hours stay the same; this changes your schedule at short notice." : o.kind === "agency" ? `The approved agency cost is ${o.cost}.` : "It would be an extra shift, paid as hours still due."} Please answer by 10:20. You can say no without a reason. Carme
            </Text>
          </div>
        </Section>
        <Notice tone="info" Glyph={Hourglass} title="The gap stays open while you wait">
          Nothing changes in the plan until {name}'s yes is checked and applied. The answer arrives as an alert.
        </Notice>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("options")} />
        <Button label="Send request" variant="primary" iconStart="send" onPress={() => go("waiting", { asked: true })} />
      </>
    ),
  }
}

/* ---------- Waiting for an answer ---------- */

function Waiting({ flow, plan, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const ahead = laterGaps(plan).length
  const name = firstName(person(o.staffId!))
  const next = OPTIONS.find((x) => x.id !== o.id && !flow.declined.includes(x.id))!
  const no = () => go("options", { asked: false, declined: [...flow.declined, o.id], chosen: OPTIONS.find((x) => x.id !== o.id && !flow.declined.includes(x.id))!.id })
  return {
    title: `Waiting for ${name}`,
    description: "Request sent at 08:20.",
    body: (
      <>
        <ScenarioGap state="waiting" step="waiting" />
        <Section label="Asked">
          <PersonRow name={o.title} src={portrait(o.staffId!)} line={o.how} aside={<span className="bw-time" data-tone="info"><Hourglass size={12} weight="fill" aria-hidden /> Answer by 10:20</span>} />
        </Section>
        <Notice tone="info" Glyph={BellRinging} title={`You’ll get an alert when ${name} answers`}>
          A yes comes back to be checked and applied.{ahead > 0 ? ` Meanwhile, ${ahead} more ${ahead === 1 ? "gap" : "gaps"} of this incident ${ahead === 1 ? "is" : "are"} coming up later this week.` : ""} {next.kind === "leave" ? "If this request does not work out, no sampled cover options remain; the gap stays open." : `A no, or no answer by 10:20, returns to the options, with ${next.title} next.`}
        </Notice>
        {o.id === PREVIEW_NURSE ? (
          <NursePreviewLink onOpen={() => go(flow.step, { view: "nurse" })} onTimeout={no} />
        ) : <DemoAnswers name={name} onYes={() => go("overview", { answer: "yes" })} onNo={no} onTimeout={no} />}
      </>
    ),
    actions: (
      <>
        <Button label="Withdraw request" onPress={() => go("options", { asked: false })} />
        <Button label="Back to roster" variant="primary" onPress={() => go("overview")} />
      </>
    ),
  }
}

/* ---------- 5 · Does it still fit the plan? Apply change ---------- */

function Recheck({ flow, go }: PanelProps): PanelContent {
  const o = chosenOf(flow)
  const name = firstName(person(o.staffId!))
  return {
    title: "Apply change",
    description: `${name}’s yes, checked against the plan as it stands now.`,
    body: (
      <>
        <ScenarioGap state="waiting" step="recheck" />
        <PersonRow name={o.title} src={portrait(o.staffId!)} line={o.how} aside={<span className="bw-time" data-tone="success"><CheckCircle size={12} weight="fill" aria-hidden /> Said yes 09:04</span>} />
        <Section label="Checked again">
          <div className="bw-box">
            <Checks
              items={[
                `${name} is still free on ${dayLabel(GAP.date)}`,
                o.gives ? `12 h rest kept: ${givesLabel(o.gives)} comes off` : "12 h rest kept before and after the shift",
                "Under 48 h this week",
                "The afternoon still needs a nurse",
                "No new rule broken in February",
              ]}
            />
          </div>
        </Section>
        <Notice tone="success" Glyph={CheckCircle} title="It still fits">
          Applying makes plan version 2 and tells {name} and the afternoon team.
        </Notice>
      </>
    ),
    actions: (
      <>
        <Button label="Back" onPress={() => go("overview")} />
        <Button label="Apply change" variant="primary" iconStart="check" onPress={() => go("applied", { outcome: "covered", asked: false, answer: undefined })} />
      </>
    ),
  }
}

function Applied(p: PanelProps): PanelContent {
  const { flow, plan, go } = p
  const o = chosenOf(flow)
  const name = firstName(person(o.staffId!))
  const later = laterGaps(plan)
  return {
    title: "Change applied",
    description: "Plan version 2 · 09:05",
    body: (
      <>
        <Notice tone="success" Glyph={CheckCircle} title="This afternoon is covered">
          {later.length === 0 ? "Every shift in February has what it needs." : `${later.length} ${later.length === 1 ? "gap stays" : "gaps stay"} open later in February.`}
        </Notice>
        <ScenarioGap state="covered" step="applied" />
        {later.length > 0 && (
          <Section label="Still open" aside={String(later.length)}>
            {later.map((g) => (
              <FollowUpGap key={gapKey(g)} gap={g} p={p} />
            ))}
          </Section>
        )}
        <Section label="Logged">
          <Stats
            items={[
              { label: "Covered by", value: o.title },
              { label: "Logged as", value: o.kind === "move" ? "Shift moved" : o.kind === "agency" ? "Agency cover" : "Extra shift" },
              { label: "Told", value: `${name} + team (4)` },
              { label: "Shifts with no spare", value: String(figuresOf(plan).noSpare) },
            ]}
          />
        </Section>
      </>
    ),
    actions: <Button label="Done" variant="primary" onPress={() => go("overview")} />,
  }
}

/* ---------- An incident's profile, from the incidents page ---------- */

function IncidentProfile(p: PanelProps): PanelContent {
  const { flow, go } = p
  const row = p.incidents.find((i) => i.id === flow.profile) ?? p.incidents[0]!
  const nurse = person(row.staffId)
  const live = row.live === true
  const o = chosenOf(flow)
  const laterRequest = pending(flow.followUps)
  const asked = laterRequest?.staffId ? firstName(person(laterRequest.staffId)) : o.staffId ? firstName(person(o.staffId)) : ""
  const toRoster = (step: Step, patch: Partial<Flow> = {}) => go(step, { view: "roster", seen: true, ...patch })
  let actions: ReactNode = <Button label="Back to today" variant="primary" onPress={() => toRoster("overview")} />
  if (live && laterRequest) {
    actions = <Button label="Resume request" variant="primary" onPress={() => { const gap = newGaps(p.plan).find(g => gapKey(g) === gapKey(laterRequest.gap)); if (gap) p.onManageGap(gap) }} />
  } else if (live && row.status === "opened" && !flow.outcome) {
    actions = (
      <>
        <Button label="Withdraw" onPress={() => go("incident", { withdrawn: true, reported: false, asked: false, answer: undefined, seen: true })} />
        {flow.answer === "yes" ? (
          <Button label="Check and apply" variant="primary" iconEnd="arrow-right" onPress={() => toRoster("recheck")} />
        ) : (
          <Button label={flow.reported ? "Find cover" : "See impact"} variant="primary" iconEnd="arrow-right" onPress={() => toRoster(flow.reported ? "options" : "impact", { reported: true, outcome: undefined })} />
        )}
      </>
    )
  } else if (live && row.status === "waiting") {
    actions = (
      <>
        <Button label="Withdraw" onPress={() => go("incident", { withdrawn: true, reported: false, asked: false, answer: undefined })} />
        <Button label="Show on roster" variant="primary" onPress={() => toRoster("waiting")} />
      </>
    )
  }
  return {
    title: `${shortName(nurse)}`,
    description: `${row.what} · ${row.when}`,
    body: (
      <>
        <div className="bw-facets" data-cols="2">
          <FacetTag name="Status" facet={INCIDENT_STATUS[row.status]} />
          <FacetTag name="Source" facet={row.source === "app" ? { label: "Nurse's app", Glyph: DeviceMobile, tone: "brand", hint: "Reported by the nurse from their phone: no manual entry." } : { label: "By hand", Glyph: PencilSimple, tone: "neutral", hint: "Reported by you on the roster: the backup when the app isn't used." }} />
        </div>
        <PersonRow name={shortName(nurse)} src={portrait(nurse.id)} line={`${row.reason} · reported ${row.reported}`} />
        <Notice
          tone={row.status === "settled" || (live && flow.answer === "yes" && row.status === "opened") ? "success" : row.status === "withdrawn" ? "neutral" : row.status === "waiting" ? "info" : "danger"}
          Glyph={row.status === "settled" ? CheckCircle : live && flow.answer === "yes" && row.status === "opened" ? ChatCircleText : row.status === "withdrawn" ? EyeSlash : row.status === "waiting" ? Hourglass : WarningCircle}
          title={row.outcome}
        >
          {row.status === "waiting" ? `${asked}'s answer updates this incident on its own.` : row.status === "opened" && flow.answer !== "yes" ? "Nothing changes in the plan until you apply a cover or leave it open." : undefined}
        </Notice>
        {row.gaps.length > 0 && (
          <Section label="Gaps" aside={String(row.gaps.length)}>
            {row.gaps.map((g) => (
              <div key={g.label} className="bw-box bw-row" style={{ flexDirection: "row", alignItems: "center" }}>
                <span className="bw-grow">
                  <Text style="label.md">{g.label}</Text>
                  <Text style="body.sm" color="muted">
                    {g.detail}
                  </Text>
                </span>
                <FacetTag name="State" facet={STATE[g.state]} />
                {live && flow.outcome && g.state !== "covered" && <Button label={g.state === "left" ? "Review gap" : "Manage gap"} size="sm" onPress={() => { const gap = newGaps(p.plan).find(x => gapKey(x) === gapKey(g)); if (gap) p.onManageGap(gap) }} />}
              </div>
            ))}
          </Section>
        )}
        <Section label="Timeline">
          <ol className="bw-timeline">
            {row.timeline.map((t, i) => (
              <li key={i} data-tone={t.tone}>
                <span className="bw-timeline-time">{t.time}</span>
                <span className="bw-timeline-text">{t.text}</span>
              </li>
            ))}
          </ol>
        </Section>
        {live && !laterRequest && row.status === "waiting" && (o.id === PREVIEW_NURSE ? (
          <NursePreviewLink onOpen={() => go(flow.step, { view: "nurse" })} />
        ) : (
          <DemoAnswers
            name={asked}
            onYes={() => go("incident", { answer: "yes" })}
            onNo={() => toRoster("options", { asked: false, declined: [...flow.declined, o.id], chosen: OPTIONS.find((x) => x.id !== o.id && !flow.declined.includes(x.id))!.id })}
          />
        ))}
        <Text style="body.sm" color="muted">
          Status: {STATUS_LABEL[row.status]}. It follows the gaps: settled once each is covered, left open or started short.
        </Text>
      </>
    ),
    actions,
  }
}

/** A small handoff into the supporting mobile concept; timeout stays a demo control. */
function NursePreviewLink({ onOpen, onTimeout }: { onOpen: () => void; onTimeout?: () => void }) {
  return (
    <div className="bw-demo">
      <span className="bw-demo-label">Prototype · See the nurse’s side</span>
      <Button label="Open Ainhoa’s phone" variant="primary" iconStart="phone" onPress={onOpen} />
      {onTimeout && <Button label="No answer by 10:20" size="sm" onPress={onTimeout} />}
    </div>
  )
}

/** The prototype's stand-in for the nurse's phone: big answers, set apart from the product. */
function DemoAnswers({ name, onYes, onNo, onTimeout }: { name: string; onYes: () => void; onNo: () => void; onTimeout?: () => void }) {
  return (
    <div className="bw-demo">
      <span className="bw-demo-label">Prototype only: {name}'s answer</span>
      <div className="bw-demo-answers">
        <button type="button" className="bw-demo-btn" data-tone="success" onClick={onYes}>
          <ThumbsUp size={20} weight="fill" aria-hidden />
          Yes
        </button>
        <button type="button" className="bw-demo-btn" data-tone="danger" onClick={onNo}>
          <ThumbsDown size={20} weight="fill" aria-hidden />
          No
        </button>
        {onTimeout && (
          <button type="button" className="bw-demo-btn" data-tone="neutral" data-wide onClick={onTimeout}>
            <Clock size={20} weight="fill" aria-hidden />
            No answer by 10:20
          </button>
        )}
      </div>
    </div>
  )
}
