import "./hero.css"
import { ArrowsClockwise, CheckCircle, Moon, MoonStars, Sparkle, Star, Sun, SunHorizon, UserMinus, type Icon } from "@phosphor-icons/react"

type Kind = "M" | "T" | "N"
const GLYPH: Record<Kind, Icon> = { M: SunHorizon, T: Sun, N: Moon }
const DAYS = [["M", "8"], ["T", "9"], ["W", "10"], ["T", "11"], ["F", "12"]] as const
/** A cell: a shift, empty, Sergi's absence ("out", where the candidate reel spins), Ainhoa's cover ("in"), or a shift that re-rolls while rules are checked ("roll"). */
type Cell = Kind | "" | "out" | "in" | `roll${Kind}`
const ROWS: { id: string; name: string; Attr: Icon; cells: Cell[] }[] = [
  { id: "n12", name: "Sergi", Attr: ArrowsClockwise, cells: ["T", "T", "out", "", ""] },
  { id: "n13", name: "Ainhoa", Attr: ArrowsClockwise, cells: ["", "M", "in", "T", "M"] },
  { id: "n01", name: "Maite", Attr: SunHorizon, cells: ["M", "rollM", "M", "", "M"] },
  { id: "n29", name: "Jasmine", Attr: Star, cells: ["M", "", "T", "rollT", "T"] },
  { id: "n11", name: "Meritxell", Attr: ArrowsClockwise, cells: ["T", "", "T", "M", "rollM"] },
  { id: "n22", name: "Biel", Attr: MoonStars, cells: ["N", "rollN", "", "N", "N"] },
]
/** The faces the gap's reel turns through before it lands on the best fit. */
const REEL = ["n17", "n11", "n04", "n09", "n13"]
const photo = (id: string) => `/portraits/${id}.jpg`

/**
 * The scenario as one loop: Sergi's sick call arrives, Wednesday afternoon opens a gap, candidates spin like a
 * slot machine and land on the best fit, the rules are re-checked and the gap closes. Decorative: the hero's
 * copy and the deliverables say the same in words.
 */
export function HeroIllustration() {
  return (
    <div className="bh" aria-hidden>
      {/* One notice at a time, each replacing the last, so none covers the roster. */}
      <div className="bh-notices">
        <div className="bh-pop bh-alert">
          <img src={photo("n12")} alt="" />
          <span><small>From the nurse app · 06:40</small><strong>Sergi is off sick, 10 to 16 Feb</strong></span>
          <UserMinus className="bh-pop-icon" size={18} weight="fill" />
        </div>
        <div className="bh-pop bh-best">
          <img src={photo("n13")} alt="" />
          <span><strong>Ainhoa</strong><small>Extra shift · furthest behind on hours</small></span>
          <span className="bh-tag"><Sparkle size={12} weight="fill" />Best fit</span>
        </div>
        <div className="bh-pop bh-rules">
          <CheckCircle className="bh-pop-icon" size={18} weight="fill" />
          <span><strong>Plan still holds</strong><small>12 h rest · senior on shift · no Sunday touched</small></span>
        </div>
        <div className="bh-pop bh-metric">
          <span><small>Shifts with no spare</small><strong><span className="bh-before">8</span> → <span className="bh-after">7</span></strong></span>
        </div>
      </div>
      <div className="bh-card">
        <div className="bh-head">
          <span>February 2027 · Surgical ward</span>
          <span className="bh-status"><span className="bh-gap">Wed afternoon · 4 of 5</span><span className="bh-ok">Covered · 5 of 5 nurses</span></span>
        </div>
        <div className="bh-grid">
          <span />
          {DAYS.map(([d, n], i) => <span key={n} className="bh-day" data-today={i === 2 ? "" : undefined}>{d}<b>{n}</b></span>)}
          {ROWS.map((row) => [
            <span key={row.id} className="bh-name"><img src={photo(row.id)} alt="" />{row.name}<row.Attr className="bh-attr" size={12} weight="fill" /></span>,
            ...row.cells.map((cell, i) => <span key={`${row.id}${i}`} className="bh-cell" data-today={i === 2 ? "" : undefined}><CellFace cell={cell} /></span>),
          ])}
        </div>
      </div>
    </div>
  )
}

function CellFace({ cell }: { cell: Cell }) {
  if (cell === "") return null
  if (cell === "out") return (
    <span className="bh-shift bh-out" data-kind="T">
      <span className="bh-out-face"><UserMinus size={14} weight="fill" /></span>
      <span className="bh-reel">{REEL.map((id) => <img key={id} src={photo(id)} alt="" />)}</span>
    </span>
  )
  if (cell === "in") return <span className="bh-shift bh-in" data-kind="T"><Sun size={14} weight="fill" /></span>
  if (cell.startsWith("roll")) {
    const kind = cell.slice(4) as Kind
    return <span className="bh-shift bh-roll" data-kind={kind}><span className="bh-roll-strip">{[kind, ...(["M", "T", "N"] as Kind[]).filter((k) => k !== kind), kind].map((k, i) => { const G = GLYPH[k]; return <G key={i} size={14} weight="fill" /> })}</span></span>
  }
  const Glyph = GLYPH[cell as Kind]
  return <span className="bh-shift" data-kind={cell}><Glyph size={14} weight="fill" /></span>
}
