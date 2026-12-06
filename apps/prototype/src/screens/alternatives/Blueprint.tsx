import type { ReactNode } from "react"
import "./blueprint.css"

/**
 * The blueprint frame both low-fidelity alternatives share: a numbered step bar, a "Try" hint
 * that names the next action, a reset in the corner, the sketched screen, then the controls
 * that stand in for the outside world. Drawn apart from Bloc's interface on purpose.
 */
export interface Step { label: string; isDisabled?: boolean }

export function BlueprintFrame({ title, steps, current, onStep, hint, onReset, children, simulate }: {
  title: string
  steps: Step[]
  current: number
  onStep: (index: number) => void
  hint: string
  onReset: () => void
  children: ReactNode
  simulate?: ReactNode
}) {
  // Temporary for the owner's pick between two looks: ?look=tint shows the pale-blue sheet.
  const look = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("look")
  return (
    <section className="blu" {...(look === "tint" && { "data-look": "tint" })} aria-label={`${title}, clickable sketch`}>
      <header className="blu-head">
        <ol className="blu-steps" aria-label="Moments">
          {steps.map((s, i) => (
            <li key={s.label}>
              <button type="button" className="blu-step" data-state={i === current ? "current" : i < current ? "done" : "next"}
                aria-current={i === current ? "step" : undefined} disabled={s.isDisabled} onClick={() => onStep(i)}>
                <span className="blu-step-n">{String(i + 1).padStart(2, "0")}</span>
                <span>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="blu-reset" onClick={onReset}>↺ Reset</button>
      </header>
      <p className="blu-hint" aria-live="polite"><span>Try</span>{hint}</p>
      <div className="blu-screen">{children}</div>
      {simulate && <div className="blu-sim"><span className="blu-label">Simulate · stands in for nurses and the clock</span><div>{simulate}</div></div>}
    </section>
  )
}

/** A sketched control. `next` makes it pulse: the action the hint is pointing at. */
export function BpButton({ label, onPress, tone = "line", next = false, isDisabled = false, wide = false }: {
  label: string
  onPress: () => void
  tone?: "solid" | "line" | "quiet"
  next?: boolean
  isDisabled?: boolean
  wide?: boolean
}) {
  return (
    <button type="button" className="blu-btn" data-tone={tone} data-next={next || undefined} data-wide={wide || undefined}
      disabled={isDisabled} onClick={onPress}>
      {label}
    </button>
  )
}

/** A selectable row or card in a sketched list. The whole surface is the button. */
export function BpItem({ selected, next = false, onPress, children, label }: {
  selected: boolean
  next?: boolean
  onPress: () => void
  children: ReactNode
  label: string
}) {
  return (
    <button type="button" className="blu-item" aria-label={label} aria-pressed={selected} data-next={next || undefined} onClick={onPress}>
      {children}
    </button>
  )
}

export function BpRail({ items, active }: { items: string[]; active: string }) {
  return (
    <nav className="blu-rail" aria-hidden="true">
      <span className="blu-logo">Bloc</span>
      {items.map((item) => <span key={item} data-active={item === active || undefined}>{item}</span>)}
    </nav>
  )
}
