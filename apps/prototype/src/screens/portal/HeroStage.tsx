import { publishedPlan, ward } from "@bloc/domain"
import { ArrowsClockwise, CheckCircle, GraduationCap, HandWaving, MoonStars, Sparkle, Star, Sun, SunHorizon, UserMinus, type Icon } from "@phosphor-icons/react"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import "./hero-stage.css"

/**
 * The hero: the whole of February as a plane in depth, and the shift that breaks in front of it.
 * Sergi calls in sick, Wednesday afternoon drops to 4 of 5, ranked cover appears, the candidates spin like a
 * slot machine and land on Ainhoa, she accepts, the plan is checked again and the gap closes, while his sick week
 * lights up across the month behind. Everything shown comes from the published February plan. Decorative: the
 * copy beside it says what it is, so it is hidden from assistive technology.
 */

const DATE = "2027-02-10"
const SERGI = "n12"
const AINHOA = "n13"
const photo = (id: string) => `/portraits/${id}.jpg`
const first = (id: string) => [...ward.staff, ...ward.agency].find((s) => s.id === id)?.name.split(" ")[0] ?? id

/** The month behind: one row per person, one tile per day, coloured by shift, from the published plan. */
const SHIFT_OF = new Map(publishedPlan.assignments.map((a) => [`${a.staffId}|${a.date}`, a.shift]))
const AWAY = new Set(publishedPlan.absences.map((a) => `${a.staffId}|${a.date}`))
const SICK_WEEK = publishedPlan.days.filter((d) => d >= "2027-02-10" && d <= "2027-02-16")
/** Sergi and Ainhoa sit in the plane's open corner, where the card does not hide them. */
const OTHERS = ward.staff.map((s) => s.id).filter((id) => id !== SERGI && id !== AINHOA)
const ROWS = [...OTHERS.slice(0, 20), SERGI, AINHOA, ...OTHERS.slice(20)]

/** Wednesday afternoon's team as published: the counted nurses first, the student last. */
const TEAM = publishedPlan.assignments
  .filter((a) => a.date === DATE && a.shift === "T")
  .map((a) => ward.staff.find((s) => s.id === a.staffId)!)
  .sort((a, b) => Number(a.role === "student") - Number(b.role === "student"))
const COUNTED = TEAM.filter((s) => s.role !== "student").length

/** Faces the slot turns through, landing on the best fit. */
const REEL = ["n17", "n04", "n11", "n09", "n20", AINHOA]
const RANKED = [
  { id: AINHOA, what: "Extra shift · behind on hours", tag: "Best fit" },
  { id: "n11", what: "Moves from Thursday morning", tag: "Leaves a gap" },
  { id: "f1", what: "Agency nurse · approve on the spot", tag: "Cost" },
]

function attrOf(id: string): Icon {
  const s = ward.staff.find((x) => x.id === id)
  if (!s) return ArrowsClockwise
  if (s.role === "student") return GraduationCap
  if (s.flags.newGrad) return Star
  if (s.flags.restriction === "mornings-only") return SunHorizon
  if (s.contract === "night-only") return MoonStars
  return ArrowsClockwise
}

/** The story, in order, with how long each beat holds (ms). */
const BEATS = [
  ["calm", 1100],
  ["incident", 1500],
  ["gap", 1300],
  ["ranked", 1900],
  ["spin", 1700],
  ["accepted", 1400],
  ["check", 1700],
  ["covered", 3400],
] as const
type Beat = (typeof BEATS)[number][0]
const ORDER = BEATS.map(([b]) => b)
const at = (beat: Beat, from: Beat) => ORDER.indexOf(beat) >= ORDER.indexOf(from)
/** The workflow's five steps, lit as the story reaches them. */
const STEPS: { label: string; from: Beat }[] = [
  { label: "Report", from: "incident" },
  { label: "Impact", from: "gap" },
  { label: "Options", from: "ranked" },
  { label: "Ask", from: "accepted" },
  { label: "Apply", from: "covered" },
]

function useStory(): Beat {
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const [beat, setBeat] = useState<Beat>(still ? "covered" : "calm")
  useEffect(() => {
    if (still) return
    const i = ORDER.indexOf(beat)
    const timer = window.setTimeout(() => setBeat(ORDER[(i + 1) % ORDER.length]!), BEATS[i]![1])
    return () => window.clearTimeout(timer)
  }, [beat, still])
  return beat
}

/** A gentle tilt towards the pointer, on devices that have one. */
function useTilt() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const x = (e.clientX - box.left) / box.width - 0.5
      const y = (e.clientY - box.top) / box.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => { el.style.setProperty("--hs-x", x.toFixed(3)); el.style.setProperty("--hs-y", y.toFixed(3)) })
    }
    const leave = () => { el.style.setProperty("--hs-x", "0"); el.style.setProperty("--hs-y", "0") }
    window.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => { window.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame) }
  }, [])
  return ref
}

export function HeroStage() {
  const beat = useStory()
  const ref = useTilt()
  const is = (from: Beat) => at(beat, from)
  const short = is("gap") && !is("covered")
  const staffed = is("covered") ? COUNTED : is("incident") ? COUNTED - 1 : COUNTED
  return (
    <div className="hs" ref={ref} data-beat={beat} aria-hidden>
      <div className="hs-scene">
        <Month beat={beat} />
        <div className="hs-card">
          <header className="hs-card-head">
            <span className="hs-shift-icon"><Sun size={20} weight="fill" /></span>
            <span className="hs-card-title"><strong>Afternoon · Wed 10 Feb</strong><small>15:00 to 23:00 · surgical ward</small></span>
            <span className="hs-count" data-state={is("covered") ? "ok" : short ? "short" : undefined}>
              <span className="hs-count-roll" style={{ "--n": COUNTED - staffed } as CSSProperties}>
                <b>{COUNTED}</b><b>{COUNTED - 1}</b>
              </span>
              <small>/ {COUNTED}</small>
            </span>
          </header>
          <div className="hs-meter">
            {Array.from({ length: COUNTED }, (_, i) => <i key={i} data-on={i < staffed ? "" : undefined} />)}
          </div>
          <ul className="hs-team">
            {TEAM.map((s) => {
              const Attr = attrOf(s.id)
              const sergi = s.id === SERGI
              return (
                <li key={s.id} data-student={s.role === "student" ? "" : undefined} data-sergi={sergi ? "" : undefined}>
                  {sergi ? <Slot beat={beat} /> : <img src={photo(s.id)} alt="" />}
                  <span className="hs-who">
                    {sergi ? <span className="hs-swap"><span>Sergi</span><span>Ainhoa</span></span> : <span>{s.name.split(" ")[0]}</span>}
                    <small>{sergi ? <span className="hs-swap"><span>Sick leave</span><span>Covering</span></span> : s.role === "student" ? "Student, not counted" : null}</small>
                  </span>
                  <Attr className="hs-attr" size={14} weight="fill" />
                </li>
              )
            })}
          </ul>
        </div>
        {/* Two spots; in each one notice gives way to the next, so they never stack. */}
        <Notice spot="top" show={is("incident") && !is("accepted")} tone="alert">
          <img src={photo(SERGI)} alt="" /><span><small>From the nurse app · 06:40</small><strong>Sergi is off sick, 10 to 16 Feb</strong></span><UserMinus className="hs-n-icon" size={18} weight="fill" />
        </Notice>
        <Notice spot="top" show={beat === "accepted"} tone="brand">
          <img src={photo(AINHOA)} alt="" /><span><small>Request answered · 08:42</small><strong>Ainhoa accepted</strong></span><HandWaving className="hs-n-icon" size={18} weight="fill" />
        </Notice>
        <Notice spot="top" show={is("check")} tone="brand">
          <CheckCircle className="hs-n-icon" size={20} weight="fill" /><span><strong>Plan still holds</strong><small>12 h rest · senior on shift · no Sunday touched</small></span>
        </Notice>
        <Notice spot="bottom" show={beat === "ranked" || beat === "spin"} tone="plain" wide>
          <span className="hs-rank-title">Ranked cover options</span>
          <ol className="hs-rank">
            {RANKED.map((r, i) => (
              <li key={r.id} style={{ "--i": i } as CSSProperties}>
                <span className="hs-rank-n">{i + 1}</span><img src={photo(r.id)} alt="" />
                <span><strong>{first(r.id)}</strong><small>{r.what}</small></span>
                <em data-best={i === 0 ? "" : undefined}>{i === 0 && <Sparkle size={12} weight="fill" />}{r.tag}</em>
              </li>
            ))}
          </ol>
        </Notice>
        <Notice spot="bottom" show={is("covered")} tone="plain">
          <span><small>Shifts with no spare in February</small><strong className="hs-big"><span>8</span><span className="hs-arrow">→</span><span className="hs-after">7</span></strong></span>
        </Notice>
      </div>
      <ol className="hs-steps">
        {STEPS.map((s) => <li key={s.label} data-on={is(s.from) ? "" : undefined}>{s.label}</li>)}
      </ol>
    </div>
  )
}

/** The reel in Sergi's place: his face, absent, then candidates spinning to a stop on Ainhoa. */
function Slot({ beat }: { beat: Beat }) {
  return (
    <span className="hs-slot" data-beat={beat}>
      <span className="hs-reel">
        <img src={photo(SERGI)} alt="" />
        {REEL.map((id, i) => <img key={`${id}${i}`} src={photo(id)} alt="" />)}
      </span>
      <span className="hs-away"><UserMinus size={12} weight="fill" /></span>
    </span>
  )
}

function Notice({ spot, show, tone, wide, children }: { spot: "top" | "bottom"; show: boolean; tone: "alert" | "brand" | "plain"; wide?: boolean; children: React.ReactNode }) {
  return <div className="hs-notice" data-spot={spot} data-tone={tone} data-show={show ? "" : undefined} data-wide={wide ? "" : undefined}>{children}</div>
}

/** February behind the card, tilted into depth. */
function Month({ beat }: { beat: Beat }) {
  return (
    <div className="hs-month" data-beat={beat}>
      <div className="hs-plane" style={{ "--days": publishedPlan.days.length } as CSSProperties}>
        {ROWS.map((id) =>
          publishedPlan.days.map((d) => {
            const shift = SHIFT_OF.get(`${id}|${d}`)
            const away = AWAY.has(`${id}|${d}`)
            const sick = id === SERGI && SICK_WEEK.includes(d)
            const cover = id === AINHOA && d === DATE
            return <i key={`${id}${d}`} data-k={away ? "A" : shift ?? undefined} data-today={d === DATE ? "" : undefined} data-sick={sick ? (shift ? "on" : "off") : undefined} data-cover={cover ? "" : undefined} />
          }),
        )}
      </div>
    </div>
  )
}

