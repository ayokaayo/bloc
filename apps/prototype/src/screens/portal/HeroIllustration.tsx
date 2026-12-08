import { publishedPlan } from "@bloc/domain"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  ArrowsClockwise,
  CheckCircle,
  DeviceMobile,
  Moon,
  MoonStars,
  Pause,
  Play,
  ShieldCheck,
  Sparkle,
  Star,
  Sun,
  SunHorizon,
  UserMinus,
  WarningCircle,
  type Icon,
} from "@phosphor-icons/react"
import { figuresOf, withAbsence } from "../workspace/model.ts"
import { applyOption, OPTIONS, SCENARIO } from "../workspace/options.ts"
import "./hero.css"

type ShiftKind = "M" | "T" | "N"
const GLYPH: Record<ShiftKind, Icon> = { M: SunHorizon, T: Sun, N: Moon }
const SHIFT_LABEL: Record<ShiftKind, string> = { M: "Morning", T: "Afternoon", N: "Night" }
const photo = (id: string) => `/portraits/${id}.jpg`

const DAYS = [
  { d: "M", n: "8" },
  { d: "T", n: "9" },
  { d: "W", n: "10", today: true },
  { d: "T", n: "11" },
  { d: "F", n: "12" },
] as const

const DURATIONS = [2100, 2400, 2700, 2600, 3000] as const

const ROWS: { id: string; name: string; Attr: Icon; shifts: (ShiftKind | "")[] }[] = [
  { id: "n12", name: "Sergi", Attr: ArrowsClockwise, shifts: ["T", "T", "T", "", ""] },
  { id: "n11", name: "Meritxell", Attr: ArrowsClockwise, shifts: ["T", "", "", "M", "M"] },
  { id: "n13", name: "Ainhoa", Attr: ArrowsClockwise, shifts: ["", "M", "", "T", "M"] },
  { id: "n29", name: "Jasmine", Attr: Star, shifts: ["M", "", "T", "T", "T"] },
  { id: "n22", name: "Biel", Attr: MoonStars, shifts: ["N", "N", "", "N", "N"] },
]

/** Real February 2027 headline figures computed directly from the prototype domain. */
const PUBLISHED_NO_SPARE = figuresOf(publishedPlan).noSpare
const INCIDENT_PLAN = publishedPlan.days
  .filter((date) => date >= SCENARIO.start && date <= SCENARIO.end)
  .reduce((plan, date) => {
    const shift = publishedPlan.assignments.find((a) => a.staffId === SCENARIO.staffId && a.date === date)?.shift ?? "M"
    return withAbsence(plan, { staffId: SCENARIO.staffId, date, shift, reason: SCENARIO.reason })
  }, publishedPlan)
const INCIDENT_NO_SPARE = figuresOf(INCIDENT_PLAN).noSpare
const COVERED_NO_SPARE = figuresOf(applyOption(INCIDENT_PLAN, OPTIONS[0]!)).noSpare

const NOTICE_BEATS = [
  { Icon: ShieldCheck, title: "February plan", detail: "Surgical ward, published" },
  { Icon: DeviceMobile, title: "Sergi off sick", detail: "Wed afternoon loses its spare" },
  { Icon: WarningCircle, title: "Meritxell could cover", detail: "But Thu morning loses its spare" },
  { Icon: Sparkle, title: "Ainhoa accepted", detail: "Best fit, clean month" },
  { Icon: CheckCircle, title: "Cover applied", detail: "The plan holds" },
] as const

/** How the story notice sits on the roster: pinned over its corner like a prop, or as the card's own header. */
export type NoticeVariant = "pinned" | "header"

/**
 * Floating hero abstraction of Bloc's core re-planning loop.
 * Uses persistent layered DOM nodes so every shift tile, status line, counter and shadow
 * morphs smoothly without layout jumps or abrupt text cuts.
 */
export function HeroIllustration({ notice = "pinned", hideNoticeOnMobile = false }: { notice?: NoticeVariant; hideNoticeOnMobile?: boolean }) {
  const prefersReduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const [stage, setStage] = useState(prefersReduced ? 4 : 0)
  const [paused, setPaused] = useState(prefersReduced)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (paused || hovered) return
    const timer = window.setTimeout(() => setStage((s) => (s + 1) % DURATIONS.length), DURATIONS[stage] ?? 2500)
    return () => window.clearTimeout(timer)
  }, [stage, paused, hovered])

  const disrupted = stage >= 1 && stage < 4
  const comparingMeritxell = stage === 2
  const pickingAinhoa = stage === 3
  const covered = stage === 4

  return (
    <div
      className="hs-stage"
      data-stage={stage}
      data-notice={notice}
      data-notice-mobile={hideNoticeOnMobile ? "hidden" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Calibrated ground-plane elevation shadows (opacity-crossfaded for buttery color transitions) */}
      <div className="hs-shadow hs-shadow-base" aria-hidden="true" />
      <div className="hs-shadow hs-shadow-danger" data-on={stage === 1 ? "" : undefined} aria-hidden="true" />
      <div className="hs-shadow hs-shadow-warn" data-on={comparingMeritxell ? "" : undefined} aria-hidden="true" />
      <div className="hs-shadow hs-shadow-teal" data-on={stage >= 3 ? "" : undefined} aria-hidden="true" />

      {/* Gently tilted floating roster card */}
      <div className="hs-tilt">
        <div className="hs-card">
          {/* The story so far, told as a notice from the nurse's app: part of the illustration, not the page */}
          <div className="hs-notice" data-tone={covered ? "success" : comparingMeritxell ? "warning" : disrupted ? "danger" : "neutral"} aria-live="off">
            <div className="hs-notice-track">
              {NOTICE_BEATS.map((beat, i) => (
                <span
                  key={beat.title}
                  className="hs-notice-beat"
                  data-pos={i === stage ? "active" : i < stage ? "past" : "next"}
                  aria-hidden={i !== stage}
                >
                  <span className="hs-notice-icon"><beat.Icon size={20} weight="fill" aria-hidden /></span>
                  <span className="hs-notice-copy">
                    <strong>{beat.title}</strong>
                    <span>{beat.detail}</span>
                  </span>
                </span>
              ))}
            </div>
            <span className="hs-meter">
              <span>Wed T</span>
              <span className="hs-reel" aria-label={disrupted ? "4 of 5" : "5 of 5"}>
                <span className="hs-reel-track" data-down={disrupted ? "" : undefined}>
                  <span>5</span>
                  <span>4</span>
                </span>
              </span>
              <span>/5</span>
            </span>
          </div>
          <div className="hs-grid">
            <div className="hs-head-row">
              <span className="hs-corner">Nurse</span>
              {DAYS.map((day) => (
                <span key={day.n} className="hs-day" data-today={"today" in day && day.today ? "" : undefined}>
                  <span>{day.d}</span>
                  <b>{day.n}</b>
                </span>
              ))}
            </div>

            {ROWS.map((row) => {
              const isSergi = row.id === "n12"
              const isMeritxell = row.id === "n11"
              const isAinhoa = row.id === "n13"
              const focused =
                (stage === 1 && isSergi) ||
                (comparingMeritxell && (isSergi || isMeritxell)) ||
                ((pickingAinhoa || covered) && (isSergi || isAinhoa))
              const dimmed = stage >= 1 && !focused
              const rowTone =
                comparingMeritxell && isMeritxell
                  ? "warning"
                  : (pickingAinhoa || covered) && isAinhoa
                    ? "teal"
                    : stage === 1 && isSergi
                      ? "danger"
                      : undefined

              const showBest = isAinhoa && (pickingAinhoa || covered)
              const activeNote =
                isSergi && stage >= 1
                  ? covered ? "Covered by Ainhoa" : "Sick until 16 Feb"
                  : isMeritxell && comparingMeritxell
                    ? "Thu M loses spare"
                    : isAinhoa && (pickingAinhoa || covered)
                      ? covered ? "Shift confirmed" : "112 of 132 h"
                      : ""

              return (
                <div
                  key={row.id}
                  className="hs-row"
                  data-focus={focused ? "" : undefined}
                  data-dim={dimmed ? "" : undefined}
                  data-tone={rowTone}
                >
                  <span className="hs-nurse">
                    <img src={photo(row.id)} alt="" />
                    <span className="hs-nurse-copy">
                      <span className="hs-nurse-name">
                        <strong>{row.name}</strong>
                        <span className="hs-badge-slot">
                          <row.Attr size={11} weight="fill" className="hs-attr" data-hide={showBest ? "" : undefined} aria-hidden />
                          {isAinhoa && (
                            <em className="hs-best-pill" data-show={showBest ? "" : undefined}>Best fit</em>
                          )}
                        </span>
                      </span>
                      <span className="hs-note-wrap" data-open={activeNote ? "" : undefined}>
                        <small className="hs-nurse-note" data-tone={rowTone}>{activeNote || "\u00A0"}</small>
                      </span>
                    </span>
                  </span>

                  {row.shifts.map((shift, colIdx) => {
                    const isSergiWed = isSergi && colIdx === 2
                    const isMeritxellWed = isMeritxell && colIdx === 2
                    const isMeritxellThu = isMeritxell && colIdx === 3
                    const isAinhoaWed = isAinhoa && colIdx === 2

                    let tileState: string | undefined
                    let activeGlyph: "base" | "gap" | "warn" | "sun" | "empty" = shift ? "base" : "empty"

                    if (isSergiWed && stage >= 1) {
                      tileState = covered ? "replaced" : "gap"
                      activeGlyph = "gap"
                    } else if (isMeritxellWed && comparingMeritxell) {
                      tileState = "proposed-warn"
                      activeGlyph = "sun"
                    } else if (isMeritxellThu && comparingMeritxell) {
                      tileState = "knockon"
                      activeGlyph = "warn"
                    } else if (isAinhoaWed && (pickingAinhoa || covered)) {
                      tileState = covered ? "applied" : "proposed"
                      activeGlyph = "sun"
                    }

                    const BaseGlyph = shift ? GLYPH[shift] : null
                    const isEmpty = activeGlyph === "empty"

                    return (
                      <span key={colIdx} className="hs-cell" data-today={colIdx === 2 ? "" : undefined}>
                        <span
                          className="hs-tile"
                          data-kind={!tileState && shift ? shift : undefined}
                          data-state={tileState}
                          data-empty={isEmpty ? "" : undefined}
                          aria-label={shift ? SHIFT_LABEL[shift] : undefined}
                        >
                          <span className="hs-glyph" data-on={activeGlyph === "empty" ? "" : undefined} aria-hidden="true">
                            <span className="hs-empty" />
                          </span>
                          {BaseGlyph && (
                            <span className="hs-glyph" data-on={activeGlyph === "base" ? "" : undefined} aria-hidden="true">
                              <BaseGlyph size={14} weight="fill" />
                            </span>
                          )}
                          {isSergiWed && (
                            <span className="hs-glyph" data-on={activeGlyph === "gap" ? "" : undefined} aria-hidden="true">
                              <UserMinus size={14} weight="fill" />
                            </span>
                          )}
                          {isMeritxellThu && (
                            <span className="hs-glyph" data-on={activeGlyph === "warn" ? "" : undefined} aria-hidden="true">
                              <WarningCircle size={14} weight="fill" />
                            </span>
                          )}
                          {(isMeritxellWed || isAinhoaWed) && (
                            <span className="hs-glyph" data-on={activeGlyph === "sun" ? "" : undefined} aria-hidden="true">
                              <Sun size={14} weight="fill" />
                            </span>
                          )}
                          {isAinhoaWed && (
                            <span className="hs-plus" data-show={pickingAinhoa ? "" : undefined} aria-hidden="true">+</span>
                          )}
                        </span>
                      </span>
                    )
                  })}
                </div>
              )
            })}
          </div>

          {/* Unified bottom bar: rule verification chips + smoothly crossfaded monthly delta */}
          <div className="hs-foot">
            <div className="hs-checks">
              <span className="hs-chip" data-on={stage >= 3 ? "" : undefined}>
                <CheckCircle size={12} weight="fill" aria-hidden /> 12 h rest
              </span>
              <span className="hs-chip" data-on={stage >= 3 ? "" : undefined}>
                <CheckCircle size={12} weight="fill" aria-hidden /> Senior
              </span>
              <span className="hs-chip" data-on={stage >= 3 ? "" : undefined} data-warn={comparingMeritxell ? "" : undefined}>
                {comparingMeritxell ? <WarningCircle size={12} weight="fill" aria-hidden /> : <CheckCircle size={12} weight="fill" aria-hidden />}
                <span>{comparingMeritxell ? "Thu knock-on" : "No knock-on"}</span>
              </span>
            </div>
            <div className="hs-delta">
              <span>No spare</span>
              <div className="hs-delta-stack">
                <strong className="hs-delta-beat" data-on={stage === 0 ? "" : undefined}>{PUBLISHED_NO_SPARE}</strong>
                <strong className="hs-delta-beat" data-on={stage === 1 ? "" : undefined}>
                  {PUBLISHED_NO_SPARE} <ArrowRight size={11} weight="bold" aria-hidden /> <em data-tone="danger">{INCIDENT_NO_SPARE}</em>
                </strong>
                <strong className="hs-delta-beat" data-on={comparingMeritxell ? "" : undefined}>
                  {INCIDENT_NO_SPARE} <ArrowRight size={11} weight="bold" aria-hidden /> <em data-tone="warning">{INCIDENT_NO_SPARE}</em>
                </strong>
                <strong className="hs-delta-beat" data-on={stage >= 3 ? "" : undefined}>
                  {INCIDENT_NO_SPARE} <ArrowRight size={11} weight="bold" aria-hidden /> <em data-tone="success">{COVERED_NO_SPARE}</em>
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Discreet compliance-only Pause/Play toggle */}
      <button
        type="button"
        className="hs-play"
        aria-pressed={paused}
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? <Play size={12} weight="fill" aria-hidden /> : <Pause size={12} weight="fill" aria-hidden />}
      </button>
    </div>
  )
}
