import type { Figures, Priority } from "@bloc/domain"
import { Avatar, Badge, Icon, Text } from "@dna/web"
import { Check } from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { ATTR, ATTR_ORDER, FIGURE, FIGURE_ORDER, type Attr, type FigureKey } from "./glyphs.tsx"
import { ruleCount } from "./model.ts"
import type { Change, CoverOption } from "./options.ts"

/** Bloc's own workspace pieces, composed from DNA primitives and tokens. */

export const PRIORITY_LABEL: Record<Priority, string> = { now: "Now", soon: "Soon", "this-week": "This week", later: "Later" }
const PRIORITY_TONE = { now: "danger", soon: "warning", "this-week": "info", later: "neutral" } as const

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge label={PRIORITY_LABEL[priority]} tone={PRIORITY_TONE[priority]} iconStart="clock" />
}

/** The five states a gap can be in (docs/workflow.md). */
export type GapState = "open" | "waiting" | "covered" | "left" | "short"
const GAP_STATE = {
  open: { label: "Open", tone: "danger", icon: "alert-circle" },
  waiting: { label: "Waiting for an answer", tone: "info", icon: "hourglass" },
  covered: { label: "Covered", tone: "success", icon: "check-circle" },
  left: { label: "Left open", tone: "neutral", icon: "eye" },
  short: { label: "Started short", tone: "danger", icon: "alert-triangle" },
} as const

export function GapStateBadge({ state }: { state: GapState }) {
  const s = GAP_STATE[state]
  return <Badge label={s.label} tone={s.tone} iconStart={s.icon} />
}

export function KindBadge({ kind }: { kind: "shortage" | "fit" | "margin" }) {
  const label = kind === "shortage" ? "Shortage" : kind === "fit" ? "Fit" : "Margin"
  return <Badge label={label} tone={kind === "margin" ? "warning" : "danger"} />
}

/** The five steps of re-planning, as milestones: done ones checked, the current one ringed. */
export const STEPS = ["Report", "Impact", "Options", "Ask", "Apply"] as const
export function StepTrail({ current, onGo, locked = [] }: { current: number; onGo?: (i: number) => void; locked?: (string | undefined)[] }) {
  return (
    <ol className="bw-trail" aria-label="Re-planning steps">
      {STEPS.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo"
        const why = state === "todo" ? "Not reached yet" : state === "done" ? locked[i] : undefined
        const canGo = state === "done" && !why && onGo
        const face = (
          <>
            <span className="bw-trail-dot" aria-hidden>
              {state === "done" ? <Check size={12} weight="bold" /> : i + 1}
            </span>
            <span className="bw-trail-label">{s}</span>
          </>
        )
        return (
          <li key={s} data-state={state} {...(why ? { "data-locked": "", title: why } : {})} {...(state === "current" ? { "aria-current": "step" as const } : {})}>
            {canGo ? (
              <button type="button" className="bw-trail-step" onClick={() => onGo(i)} aria-label={`Back to ${s}`}>
                {face}
              </button>
            ) : (
              face
            )}
            {state === "done" && <span className="sr-only">, done{why ? `. ${why}` : ""}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/**
 * The month's headline figures, with what changed since the published plan struck through. Each is a switch:
 * on, it takes a muted colour of its own and lights its shifts on the roster.
 */
export function MonthStrip({ now, published, lit, onToggle }: { now: Figures; published: Figures; lit: FigureKey[]; onToggle: (f: FigureKey) => void }) {
  const values: Record<FigureKey, [number, number, boolean]> = {
    belowMinimum: [now.belowMinimum, published.belowMinimum, false],
    noSpare: [now.noSpare, published.noSpare, false],
    belowTarget: [now.belowTarget, published.belowTarget, false],
    rules: [ruleCount(now), ruleCount(published), false],
    extra: [now.extraShifts, published.extraShifts, true],
    agency: [now.outsideShifts, published.outsideShifts, true],
  }
  return (
    <div className="bw-strip" role="group" aria-label="The month's figures: switch one on to light its shifts on the roster">
      {FIGURE_ORDER.map((f) => {
        const [n, was, neutral] = values[f]
        const { label, hint, Glyph } = FIGURE[f]
        const changed = n !== was
        const worse = changed && !neutral && n > was
        const on = lit.includes(f)
        return (
          <button
            key={f}
            type="button"
            className="bw-stat"
            data-lit={f}
            aria-pressed={on}
            aria-description={`${hint}. ${on ? "Click to hide them" : "Click to light them up"} on the roster.`}
            onClick={() => onToggle(f)}
            {...(worse ? { "data-changed": "" } : {})}
          >
            <span className="bw-stat-tip" aria-hidden="true">{hint}. <strong>Click</strong> to {on ? "hide them" : "light them up"} on the roster.</span>
            <span className="bw-stat-label">{label}</span>
            <span className="bw-num">
              {n}
              {changed && (
                <span className="bw-was">
                  <span className="sr-only">was </span>
                  {was}
                </span>
              )}
            </span>
            <span className="bw-stat-icon" aria-hidden>
              <Glyph size={12} weight="fill" />
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Narrow the roster by the same attributes the nurse column shows as icons. */
export function Filters({ counts, on, onToggle, onClear }: { counts: Record<Attr, number>; on: Set<Attr>; onToggle: (a: Attr) => void; onClear: () => void }) {
  return (
    <div className="bw-filters" role="group" aria-label="Filter nurses">
      <button type="button" className="bw-chip" aria-pressed={on.size === 0} onClick={onClear}>
        Everyone
      </button>
      {ATTR_ORDER.filter((a) => counts[a] > 0).map((a) => {
        const { label, Glyph } = ATTR[a]
        return (
          <button key={a} type="button" className="bw-chip" aria-pressed={on.has(a)} onClick={() => onToggle(a)}>
            <Glyph size={14} weight="fill" aria-hidden />
            {label}
            <span className="bw-chip-count">{counts[a]}</span>
          </button>
        )
      })}
    </div>
  )
}

/** What it changes: the month now, and with the option applied. */
export function ChangesTable({ rows, optionLabel }: { rows: Change[]; optionLabel: string }) {
  return (
    <table className="bw-changes">
      <thead>
        <tr>
          <th scope="col">In February</th>
          <th scope="col">Now</th>
          <th scope="col">{optionLabel}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const diff = r.after - r.now
          const better = r.better === "lower" ? diff < 0 : diff > 0
          const state = diff === 0 ? { "data-same": "" } : better || r.delta ? (r.delta ? {} : { "data-better": "" }) : { "data-worse": "" }
          return (
            <tr key={r.label}>
              <th scope="row" style={{ fontWeight: "inherit", color: "inherit" }}>
                {r.label}
              </th>
              <td>{r.now}</td>
              <td {...state}>{r.delta && diff > 0 ? `${r.after} (+${diff})` : r.after}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function Facts({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="bw-facts">
      {items.map((f) => (
        <div key={f.label} style={{ display: "contents" }}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The option's face: who, or what, and how. */
export function OptionFace({ option }: { option: CoverOption }) {
  return (
    <>
      {option.staffId ? (
        <Avatar name={option.title} src={`/portraits/${option.staffId}.jpg`} decorative />
      ) : (
        <span className="bw-icon-tile" aria-hidden>
          <Icon name="eye-off" />
        </span>
      )}
      <span className="bw-grow" style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
        <Text style="label.md" truncate="end">
          {option.title}
        </Text>
        <Text style="body.sm" color="muted" truncate="end">
          {option.how}
        </Text>
      </span>
    </>
  )
}

export function Checks({ items }: { items: string[] }) {
  return (
    <ul className="bw-checks">
      {items.map((c) => (
        <li key={c}>
          <Icon name="check-circle" color="success" />
          <Text style="body.sm">{c}</Text>
        </li>
      ))}
    </ul>
  )
}

export function More({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="bw-more">
      <summary>
        <span className="bw-chev" aria-hidden>
          <Icon name="chevron-right" size="sm" color="muted" />
        </span>
        {summary}
      </summary>
      {children}
    </details>
  )
}
