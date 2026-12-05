import type { Figures, Priority } from "@bloc/domain"
import { Avatar, Badge, Icon, Text } from "@dna/web"
import type { ReactNode } from "react"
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

/** The five steps of re-planning, with the current one lit. */
export const STEPS = ["Report", "Impact", "Options", "Ask", "Apply"] as const
export function StepTrail({ current }: { current: number }) {
  return (
    <ol className="bw-trail" aria-label="Re-planning steps">
      {STEPS.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo"
        return (
          <li key={s} data-state={state} {...(state === "current" ? { "aria-current": "step" as const } : {})}>
            <span className="bw-trail-bar" />
            <span className="bw-trail-label">
              {i + 1} · {s}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** The month's headline figures, with what changed since the published plan struck through. */
export function MonthStrip({ now, published }: { now: Figures; published: Figures }) {
  const stats: { label: string; now: number; was: number; better: "lower" | "higher"; neutral?: boolean }[] = [
    { label: "Below minimum", now: now.belowMinimum, was: published.belowMinimum, better: "lower" },
    { label: "No spare", now: now.noSpare, was: published.noSpare, better: "lower" },
    { label: "Below target", now: now.belowTarget, was: published.belowTarget, better: "lower" },
    { label: "Rules touched", now: ruleCount(now), was: ruleCount(published), better: "lower" },
    { label: "Extra shifts", now: now.extraShifts, was: published.extraShifts, better: "lower", neutral: true },
    { label: "Agency shifts", now: now.outsideShifts, was: published.outsideShifts, better: "lower", neutral: true },
  ]
  return (
    <div className="bw-strip" role="group" aria-label="The month's figures">
      {stats.map((s) => {
        const changed = s.now !== s.was
        const worse = changed && !s.neutral && (s.better === "lower" ? s.now > s.was : s.now < s.was)
        return (
          <div key={s.label} className="bw-stat" {...(worse ? { "data-changed": "" } : {})}>
            <Text style="label.sm" color="muted">
              {s.label}
            </Text>
            <span className="bw-num">
              {s.now}
              {changed && (
                <span className="bw-was">
                  <span className="sr-only">was </span>
                  {s.was}
                </span>
              )}
            </span>
          </div>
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
