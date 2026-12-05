import { Sparkle, Sun } from "@phosphor-icons/react"

const DAYS = [["M", "8"], ["T", "9"], ["W", "10"], ["T", "11"], ["F", "12"]] as const
/** Afternoon shifts per nurse, Monday to Friday; "out" is Sergi's absence, "in" is Ainhoa's cover. */
const ROWS = [
  { name: "Sergi", shifts: ["on", "on", "out", "", ""] },
  { name: "Ainhoa", shifts: ["", "on", "in", "on", "on"] },
  { name: "Maite", shifts: ["on", "", "on", "on", "on"] },
  { name: "Laia", shifts: ["on", "on", "on", "on", "on"] },
] as const

/**
 * The scenario in one loop: Sergi calls in sick, Wednesday afternoon drops below target, the best fit is
 * suggested and the gap closes. Decorative: the hero's copy says the same in words.
 */
export function HeroIllustration() {
  return (
    <div className="bh" aria-hidden>
      <div className="bh-head">
        <span>February · Afternoon</span>
        <span className="bh-status"><span className="bh-gap">Gap opened</span><span className="bh-ok">Covered</span></span>
      </div>
      <div className="bh-grid">
        <span />
        {DAYS.map(([d, n], i) => <span key={n} className="bh-day" data-today={i === 2 ? "" : undefined}>{d}<b>{n}</b></span>)}
        {ROWS.map((row) => [
          <span key={row.name} className="bh-name"><i>{row.name[0]}</i>{row.name}</span>,
          ...row.shifts.map((s, i) => (
            <span key={`${row.name}${i}`} className="bh-cell" data-today={i === 2 ? "" : undefined}>
              {s === "on" && <span className="bh-shift"><Sun size={12} weight="fill" /></span>}
              {s === "out" && <span className="bh-shift bh-out"><Sun size={12} weight="fill" /></span>}
              {s === "in" && <span className="bh-shift bh-in"><Sun size={12} weight="fill" /></span>}
            </span>
          )),
        ])}
        <span className="bh-name bh-total">On shift</span>
        {DAYS.map(([, n], i) => (
          <span key={`t${n}`} className="bh-count" data-today={i === 2 ? "" : undefined}>
            {i === 2 ? <><span className="bh-four">2</span><span className="bh-five">3</span></> : "3"}
          </span>
        ))}
      </div>
      <div className="bh-option">
        <i>A</i>
        <span><strong>Ainhoa</strong><small>Extra shift · no rule touched</small></span>
        <span className="bh-best"><Sparkle size={12} weight="fill" />Best fit</span>
      </div>
    </div>
  )
}
