import type { Priority, Shift } from "@bloc/domain"
import {
  ArrowCounterClockwise,
  CheckCircle,
  CircleDashed,
  EyeSlash,
  Hourglass,
  Info,
  PuzzlePiece,
  ShieldWarning,
  Timer,
  WarningCircle,
  WarningOctagon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { CELL } from "./glyphs.tsx"
import type { Change } from "./options.ts"
import type { GapState } from "./parts.tsx"

/**
 * Bloc's own decision cards for the panel: one visual language from Report to Apply. Every tag says what it is
 * (kind, priority, state) and what the value means, with a filled icon and a hint.
 */

type Tone = "danger" | "warning" | "info" | "success" | "neutral" | "brand"
export type Facet = { label: string; Glyph: PhosphorIcon; tone: Tone; hint: string }

export type GapKind = "shortage" | "fit" | "margin"

export const KIND: Record<GapKind, Facet> = {
  shortage: { label: "Shortage", Glyph: WarningOctagon, tone: "danger", hint: "Below its minimum: not safe until someone covers it." },
  fit: { label: "Wrong mix", Glyph: PuzzlePiece, tone: "danger", hint: "Enough nurses, but the mix breaks a rule, such as a new graduate without a senior." },
  margin: { label: "No spare", Glyph: ShieldWarning, tone: "warning", hint: "Still at its minimum, so safe, but one more absence makes it a shortage." },
}

export const PRIORITY: Record<Priority, Facet> = {
  now: { label: "Now", Glyph: Timer, tone: "danger", hint: "Unsafe and starts within 12 h: handle it first." },
  soon: { label: "Soon", Glyph: Timer, tone: "warning", hint: "Starts within 12 h with no spare, or unsafe within 3 days." },
  "this-week": { label: "This week", Glyph: Timer, tone: "info", hint: "Starts within 3 days." },
  later: { label: "Later", Glyph: Timer, tone: "neutral", hint: "More than 3 days away: it can wait for planned work." },
}

export const STATE: Record<GapState, Facet> = {
  open: { label: "Open", Glyph: CircleDashed, tone: "danger", hint: "The gap needs a decision; no cover request is currently waiting for an answer." },
  waiting: { label: "Waiting", Glyph: Hourglass, tone: "info", hint: "A nurse has been asked. Cover remains pending until a confirmed change is applied to the plan." },
  covered: { label: "Covered", Glyph: CheckCircle, tone: "success", hint: "A change was applied: the shift has what it needs." },
  left: { label: "Left open", Glyph: EyeSlash, tone: "neutral", hint: "You chose to leave it. Its priority still rises as the shift nears." },
  short: { label: "Started short", Glyph: WarningCircle, tone: "danger", hint: "The shift began without the nurses it needs." },
}

/** A labelled value with its icon and meaning: Gap type · No spare. */
export function FacetTag({ name, facet, meaning }: { name: string; facet: Facet; meaning?: string }) {
  const { Glyph } = facet
  const hint = meaning ? `${meaning} ${facet.hint}` : facet.hint
  return (
    <span className="bw-facet" data-tone={facet.tone} tabIndex={0} data-tip={`${name}: ${hint}`} data-place="top" aria-label={`${name}: ${facet.label}. ${hint}`}>
      <span className="bw-facet-name">{name}</span>
      <span className="bw-facet-value">
        <Glyph size={14} weight="fill" aria-hidden />
        {facet.label}
      </span>
    </span>
  )
}

export interface GapCardProps {
  date: string
  shift: Shift
  hours: string
  startsIn?: string
  staffed: number
  minimum: number
  target: number
  kind: GapKind
  priority: Priority
  state: GapState
  note?: ReactNode
  children?: ReactNode
}

/** A gap at a glance: which shift, how many nurses against what it needs, and its kind, priority and state. */
export function GapCard(g: GapCardProps) {
  const { Glyph } = CELL[g.shift]
  const slots = Math.max(g.target, g.staffed)
  return (
    <article className="bw-gap" data-kind={g.kind} data-state={g.state}>
      <header className="bw-gap-head">
        <span className="bw-cell" data-kind={g.shift} aria-hidden>
          <Glyph size={16} weight="fill" />
        </span>
        <span className="bw-grow bw-stack-3xs">
          <span className="bw-gap-title">{g.date}</span>
          <span className="bw-gap-sub">
            {g.hours}
            {g.startsIn && ` · starts in ${g.startsIn}`}
          </span>
        </span>
        <span className="bw-gap-count" aria-label={`${g.staffed} nurses of a target of ${g.target}`}>
          <strong>{g.staffed}</strong>
          <span>/ {g.target}</span>
        </span>
      </header>
      <div className="bw-meter" aria-hidden>
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} data-on={i < g.staffed ? "" : undefined} data-min={i === g.minimum - 1 ? "" : undefined} />
        ))}
      </div>
      <p className="bw-gap-legend">
        {g.staffed} nurses · minimum {g.minimum} · target {g.target}
      </p>
      <div className="bw-facets">
        <FacetTag name={g.state === "covered" ? "Previous gap" : "Gap type"} facet={KIND[g.kind]} meaning={g.state === "covered" ? "The staffing problem this cover resolved." : "What is missing from this shift."} />
        <FacetTag name="Priority" facet={PRIORITY[g.priority]} meaning="How soon the manager needs to act, based on the staffing gap and shift start." />
        <FacetTag name="Cover status" facet={STATE[g.state]} meaning="Where finding and applying cover for this gap stands." />
      </div>
      {g.note && <p className="bw-gap-note">{g.note}</p>}
      {g.children}
    </article>
  )
}

/** A system message inside the panel: tinted, with an icon, never plain grey text. */
export function Notice({ tone = "info", Glyph = Info, title, children }: { tone?: Tone; Glyph?: PhosphorIcon; title?: string; children?: ReactNode }) {
  return (
    <div className="bw-notice" data-tone={tone} role="status">
      <span className="bw-notice-icon" aria-hidden>
        <Glyph size={16} weight="fill" />
      </span>
      <span className="bw-stack-3xs bw-grow">
        {title && <span className="bw-notice-title">{title}</span>}
        {children && <span className="bw-notice-text">{children}</span>}
      </span>
    </div>
  )
}

/** A titled group, styled as Report's questions. */
export function Section({ label, aside, children }: { label: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="bw-section">
      <div className="bw-section-head">
        <h3 className="bw-section-label">{label}</h3>
        {aside && <span className="bw-section-aside">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

/** Big numbers for the facts a choice rests on. */
export function Stats({ items }: { items: { label: string; value: ReactNode; hint?: string }[] }) {
  return (
    <dl className="bw-kpis" data-cols={items.length === 4 ? "2" : undefined}>
      {items.map((s) => (
        <div key={s.label} className="bw-kpi">
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
          {s.hint && <span className="bw-kpi-hint">{s.hint}</span>}
        </div>
      ))}
    </dl>
  )
}

/** What an option changes: moved figures first and loud, the unchanged ones in one quiet line. */
export function Deltas({ rows }: { rows: Change[] }) {
  const moved = rows.filter((r) => r.after !== r.now)
  const same = rows.filter((r) => r.after === r.now)
  return (
    <div className="bw-deltas">
      {moved.length === 0 && <p className="bw-deltas-none">Nothing in the month moves.</p>}
      {moved.map((r) => {
        const diff = r.after - r.now
        const better = r.better === "lower" ? diff < 0 : diff > 0
        const cost = r.delta === true
        const tone = cost ? "neutral" : better ? "success" : "danger"
        return (
          <div key={r.label} className="bw-delta" data-tone={tone}>
            <span className="bw-delta-label">{r.label}</span>
            <span className="bw-delta-values">
              <span className="bw-delta-was">{r.now}</span>
              <span aria-hidden>→</span>
              <strong>{r.after}</strong>
            </span>
            <span className="bw-delta-chip">
              {diff > 0 ? `+${diff}` : diff}
              {cost ? " cost" : better ? " better" : " worse"}
            </span>
          </div>
        )
      })}
      {same.length > 0 && (
        <p className="bw-deltas-same">
          <CheckCircle size={14} weight="fill" aria-hidden /> No change: {same.map((r) => r.label.toLowerCase()).join(", ")}
        </p>
      )}
    </div>
  )
}

/** A person, as on the roster and in Report's nurse picker. */
export function PersonRow({ name, src, line, aside }: { name: string; src?: string; line: ReactNode; aside?: ReactNode }) {
  return (
    <div className="bw-person" data-row>
      {src ? <img className="bw-person-photo" src={src} alt="" /> : <span className="bw-person-photo" aria-hidden />}
      <span className="bw-grow bw-stack-3xs">
        <span className="bw-row-name">{name}</span>
        <span className="bw-row-line">{line}</span>
      </span>
      {aside}
    </div>
  )
}

/** An incident's status, from its gaps. */
export const INCIDENT_STATUS: Record<"opened" | "waiting" | "settled" | "withdrawn", Facet> = {
  opened: { label: "Opened", Glyph: CircleDashed, tone: "danger", hint: "At least one gap has nobody asked yet." },
  waiting: { label: "Waiting answer", Glyph: Hourglass, tone: "info", hint: "A nurse has been asked. Her answer updates the incident on its own." },
  settled: { label: "Settled", Glyph: CheckCircle, tone: "success", hint: "Every gap is covered, left open or started short." },
  withdrawn: { label: "Withdrawn", Glyph: ArrowCounterClockwise, tone: "neutral", hint: "The nurse can work after all. Any request out was cancelled." },
}
