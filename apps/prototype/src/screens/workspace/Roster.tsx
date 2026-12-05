import { history, minimumFor, SHIFTS, ward, weekday, type IsoDate, type Plan, type Shift, type StaffMember } from "@bloc/domain"
import { timeline } from "@bloc/domain"
import { ArrowsLeftRight, CaretDown, CaretRight, Hourglass } from "@phosphor-icons/react"
import { Avatar } from "@dna/web"
import { Fragment, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react"
import { ABSENCE_KIND, ATTR, attrsOf, CELL, FIGURE_ORDER, LEGEND_ORDER, SHORT, Tip, type Attr, type CellKind, type FigureKey } from "./glyphs.tsx"
import type { ShiftKey } from "./highlights.ts"
import { firstName, people, portrait, shiftHours, shortName, staffedOn } from "./model.ts"

/**
 * Bloc's month roster. DNA's RosterGrid draws codes as letters, keeps coverage under the grid and cannot tint
 * columns, so the workspace has its own: coloured shift icons, staffing on top and collapsible, the nurse's
 * attributes as icons, and the month's figures lit on their dates.
 */

export interface CellRef {
  staffId: string
  date: IsoDate
}

interface Props {
  plan: Plan
  today: IsoDate
  /** Uncovered cells, by "staffId:date", with their note. */
  gaps: Map<string, string>
  /** Cells a cover touched, by "staffId:date": the nurse it replaced ("from") and the one covering ("to"). */
  covers: Map<string, { role: "from" | "to"; note: string }>
  /** Gaps whose nurse has been asked and has not answered yet, by "staffId:date". */
  waiting: Map<string, string>
  selected: CellRef[]
  /** A press; with Shift held it extends the selection along the row. */
  onSelect: (cell: CellRef, extend: boolean) => void
  /** The figures switched on, and the shifts behind each. */
  lit: FigureKey[]
  shifts: Record<FigureKey, Set<ShiftKey>>
  filters: Set<Attr>
  staffingOpen: boolean
  onStaffingOpen: (open: boolean) => void
  /** A day zoomed in: its column widens and the rest of the month dims. */
  focusDay: IsoDate | undefined
  onFocusDay: (day: IsoDate | undefined) => void
}

const DAY = ["M", "T", "W", "T", "F", "S", "S"]
const DAY_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const SHIFT_LABEL: Record<Shift, string> = { M: "Morning", T: "Afternoon", N: "Night" }

export function rosterStaff(plan: Plan): StaffMember[] {
  const agencyUsed = new Set(plan.assignments.filter((a) => people.get(a.staffId)?.role === "agency").map((a) => a.staffId))
  return [...ward.staff, ...ward.agency.filter((a) => agencyUsed.has(a.id))]
}

export function Roster(p: Props) {
  const { plan } = p
  const t = useMemo(() => timeline(...history, plan), [plan])
  const byCell = useMemo(() => {
    const m = new Map<string, CellKind>()
    for (const a of plan.absences) m.set(`${a.staffId}:${a.date}`, ABSENCE_KIND[a.reason])
    for (const a of plan.assignments) m.set(`${a.staffId}:${a.date}`, a.shift)
    return m
  }, [plan])
  const filtered = rosterStaff(plan).filter((s) => p.filters.size === 0 || attrsOf(s).some((a) => p.filters.has(a)))
  // Day mode: the day's shifts in sequence, morning, afternoon, night, then leave, then whoever is off.
  const staff = p.focusDay === undefined ? filtered : [...filtered].filter((s) => {
    const key = `${s.id}:${p.focusDay}`
    // Hide unrelated leave, but keep the absence being handled and its gap/request/cover markers.
    return rankOn(byCell.get(key)) !== 3 || p.gaps.has(key) || p.waiting.has(key) || p.covers.has(key)
  }).sort((a, b) => rankOn(byCell.get(`${a.id}:${p.focusDay}`)) - rankOn(byCell.get(`${b.id}:${p.focusDay}`)))
  const dayMode = p.focusDay !== undefined

  // Rows glide to their new place when the order changes (FLIP), unless motion is reduced.
  const rows = useRef(new Map<string, HTMLTableRowElement>())
  const tops = useRef(new Map<string, number>())
  const order = staff.map((s) => s.id).join()
  const wasDayMode = useRef(dayMode)
  useLayoutEffect(() => {
    // Entering or leaving day mode restacks softly; moving between days only swaps the cards.
    const toggled = wasDayMode.current !== dayMode
    wasDayMode.current = dayMode
    const still = !toggled || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const next = new Map<string, number>()
    for (const [id, el] of rows.current) next.set(id, el.offsetTop)
    if (!still)
      for (const [id, el] of rows.current) {
        const was = tops.current.get(id)
        const now = next.get(id)
        if (was === undefined || now === undefined || Math.abs(was - now) < 1) continue
        el.style.transition = "none"
        el.style.transform = `translateY(${was - now}px)`
        requestAnimationFrame(() => {
          el.style.transition = "transform 420ms cubic-bezier(0.2, 0, 0, 1)"
          el.style.transform = ""
        })
      }
    tops.current = next
  }, [order])

  // A day lights up in the colour of the first figure switched on that touches it.
  const dayLit = (date: IsoDate): FigureKey[] => FIGURE_ORDER.filter((f) => p.lit.includes(f) && SHIFTS.some((s) => p.shifts[f].has(`${date}:${s}`)))
  const shiftLit = (date: IsoDate, s: Shift): FigureKey | undefined => FIGURE_ORDER.find((f) => p.lit.includes(f) && p.shifts[f].has(`${date}:${s}`))

  // A zoomed day widens; the others dim.
  const zoom = (d: IsoDate) => (p.focusDay === undefined ? {} : d === p.focusDay ? { "data-focus": "" } : { "data-dim": "" })
  const weekend = (d: IsoDate) => (weekday(d) >= 5 ? { "data-weekend": "" } : {})

  return (
    <div className="bw-grid-wrap" onKeyDown={(e) => e.key === "Escape" && p.focusDay && p.onFocusDay(undefined)}>
      <div className="bw-grid-scroll">
        <table className="bw-grid" aria-label="February 2027 roster" {...(dayMode ? { "data-day-mode": "" } : {})}>
          <thead>
            <tr>
              <th scope="col" className="bw-corner">
                <button type="button" className="bw-staffing-toggle" aria-expanded={p.staffingOpen} onClick={() => p.onStaffingOpen(!p.staffingOpen)}>
                  {p.staffingOpen ? <CaretDown size={14} /> : <CaretRight size={14} />}
                  Staffing
                </button>
              </th>
              {plan.days.map((d) => {
                const lit = dayLit(d)
                return (
                  <th
                    key={d}
                    scope="col"
                    className="bw-day"
                    data-date={d}
                    {...weekend(d)}
                    {...zoom(d)}
                    {...(d === p.today ? { "data-today": "" } : {})}
                    {...(lit[0] ? { "data-lit": lit[0] } : {})}
                  >
                    <button
                      type="button"
                      className="bw-day-button"
                      disabled={dayMode && p.focusDay !== d}
                      aria-pressed={p.focusDay === d}
                      title={p.focusDay === d ? "Back to the whole month" : "Zoom in on this day"}
                      onClick={() => p.onFocusDay(p.focusDay === d ? undefined : d)}
                    >
                      <span aria-hidden className="bw-day-name">
                        {p.focusDay === d ? DAY_LONG[weekday(d)] : DAY[weekday(d)]}
                      </span>
                      <span aria-hidden>{p.focusDay === d ? `${Number(d.slice(8))} Feb` : Number(d.slice(8))}</span>
                      <span className="sr-only">
                        {DAY_LONG[weekday(d)]} {Number(d.slice(8))} February{d === p.today ? ", today" : ""}
                        {p.focusDay === d ? ", zoomed in" : ""}
                      </span>
                    </button>
                    {lit.length > 0 && (
                      <span className="bw-dots" aria-hidden>
                        {lit.map((f) => (
                          <span key={f} data-lit={f} />
                        ))}
                      </span>
                    )}
                  </th>
                )
              })}
            </tr>
            {p.staffingOpen &&
              SHIFTS.map((s) => {
                const { Glyph } = CELL[s]
                return (
                  <tr key={s} className="bw-staffing">
                    <th scope="row" className="bw-name">
                      <div className="bw-name-in">
                      <span className="bw-shift-mark" data-kind={s} aria-hidden>
                        <Glyph size={14} weight="fill" />
                      </span>
                      <span className="bw-staffing-label">
                        <span>{SHIFT_LABEL[s]}</span>
                        <span className="bw-sub">
                          min {ward.minimums[s]} · target {ward.targets[s]}
                        </span>
                      </span>
                      </div>
                    </th>
                    {plan.days.map((d) => {
                      const n = staffedOn(plan, d, s)
                      const min = minimumFor(t, d, s)
                      const flag = n < min ? "short" : n < ward.targets[s] + min - ward.minimums[s] ? "under" : undefined
                      const lit = shiftLit(d, s)
                      return (
                        <td
                          key={d}
                          {...(flag ? { "data-flag": flag } : {})}
                          {...(lit ? { "data-lit": lit } : {})}
                          {...(d === p.today ? { "data-today": "" } : {})}
                          {...weekend(d)}
                          {...zoom(d)}
                        >
                          <span className="sr-only">
                            {SHIFT_LABEL[s]} {Number(d.slice(8))} February:{" "}
                          </span>
                          {p.focusDay === d ? (
                            <span className="bw-focus-staffing">
                              <span className="bw-shift-mark" data-kind={s} aria-hidden>
                                <Glyph size={12} weight="fill" />
                              </span>
                              {SHIFT_LABEL[s]} · <span className="bw-coverage-count" data-low={flag ? "" : undefined}>{n}</span> of {ward.targets[s] + min - ward.minimums[s]} · min {min}
                            </span>
                          ) : (
                            <span className="bw-coverage-count" data-low={flag ? "" : undefined}>{n}</span>
                          )}
                          {flag && <span className="sr-only">{flag === "short" ? ", below minimum" : ", below target"}</span>}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
          </thead>
          <tbody>
            {staff.map((s, i) => (
              <Fragment key={s.id}>
              {dayMode && rankOn(byCell.get(`${s.id}:${p.focusDay}`)) !== rankOn(i === 0 ? undefined : byCell.get(`${staff[i - 1]!.id}:${p.focusDay}`)) || (dayMode && i === 0) ? (
                <GroupRow days={plan.days} focusDay={p.focusDay!} rank={rankOn(byCell.get(`${s.id}:${p.focusDay}`))} weekend={weekend} />
              ) : null}
              <tr
                ref={(el) => {
                  if (el) rows.current.set(s.id, el)
                  else rows.current.delete(s.id)
                }}
              >
                <th scope="row" className="bw-name">
                  <div className="bw-name-in">
                  <Avatar name={s.name} src={portrait(s.id)} size="sm" decorative />
                  <span className="bw-name-text">{shortName(s)}</span>
                  <span className="bw-attrs">
                    {attrsOf(s).map((a) => {
                      const { Glyph, hint } = ATTR[a]
                      return (
                        <Tip key={a} text={hint}>
                          <Glyph size={14} weight="fill" />
                        </Tip>
                      )
                    })}
                  </span>
                  </div>
                </th>
                {plan.days.map((d) => {
                  const key = `${s.id}:${d}`
                  const kind = byCell.get(key)
                  const lit = kind && (kind === "M" || kind === "T" || kind === "N") ? shiftLit(d, kind) : undefined
                  const col = dayLit(d)[0]
                  const gap = p.gaps.get(key)
                  const cover = p.covers.get(key)
                  const wait = p.waiting.get(key)
                  const selected = p.selected.some((c) => c.staffId === s.id && c.date === d)
                  const clickable = s.role !== "student" && (!dayMode || p.focusDay === d)
                  const label = `${shortName(s)}, ${DAY_LONG[weekday(d)]} ${Number(d.slice(8))}: ${kind ? SHORT[kind] : "off"}${gap ? `. ${gap}` : ""}${cover ? `. ${cover.note}` : ""}${wait ? `. ${wait}` : ""}`
                  const style = (lit ? { "--lit": `var(--bw-edge-${lit})` } : {}) as CSSProperties
                  return (
                    <td
                      key={d}
                      {...(col ? { "data-col": col } : {})}
                      {...(d === p.today ? { "data-today": "" } : {})}
                      {...weekend(d)}
                      {...zoom(d)}
                    >
                      <button
                        type="button"
                        className="bw-cell"
                        aria-label={label}
                        aria-pressed={selected}
                        disabled={!clickable}
                        onClick={(e) => p.onSelect({ staffId: s.id, date: d }, e.shiftKey)}
                        style={style}
                        {...(kind ? { "data-kind": kind } : {})}
                        {...(gap ? { "data-gap": "" } : {})}
                        {...(cover ? { "data-cover": cover.role } : {})}
                        {...(wait ? { "data-waiting": "" } : {})}
                        {...(selected ? { "data-selected": "" } : {})}
                        {...(lit ? { "data-lit": lit } : {})}
                        title={wait ?? gap ?? cover?.note ?? (kind ? SHORT[kind] : undefined)}
                      >
                        {kind && p.focusDay === d ? (
                          <span className="bw-day-card">
                            <img src={portrait(s.id)} alt="" className="bw-day-photo" />
                            <span className="bw-day-who">{firstName(s)}</span>
                            <span className="bw-day-attrs">
                              {attrsOf(s).map((a) => {
                                const { Glyph } = ATTR[a]
                                return <Glyph key={a} size={13} weight="fill" aria-label={ATTR[a].hint} />
                              })}
                            </span>
                          </span>
                        ) : (
                          kind && <CellGlyph kind={kind} />
                        )}
                        {cover && <CoverMark />}
                        {wait && <WaitMark />}
                      </button>
                    </td>
                  )
                })}
              </tr>
              </Fragment>
            ))}
            {staff.length === 0 && (
              <tr>
                <td colSpan={plan.days.length + 1} className="bw-empty">
                  Nobody matches these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Legend />
    </div>
  )
}

function CellGlyph({ kind }: { kind: CellKind }) {
  const { Glyph } = CELL[kind]
  return <Glyph size={14} weight="fill" aria-hidden />
}

/** A cover's mark: on the nurse it replaced and on the one covering, so neither end is missed. */
function CoverMark() {
  return (
    <span className="bw-mark" aria-hidden>
      <ArrowsLeftRight size={10} weight="bold" />
    </span>
  )
}

const RANK: Partial<Record<CellKind, number>> = { M: 0, T: 1, N: 2 }

/** Day mode: a divider naming the time of day above its nurses. */
function GroupRow({ days, focusDay, rank, weekend }: { days: IsoDate[]; focusDay: IsoDate; rank: number; weekend: (d: IsoDate) => object }) {
  const shift = (["M", "T", "N"] as const)[rank]
  return (
    <tr className="bw-group-row">
      {days.map((d) => (
        <td key={d} {...weekend(d)} {...(d === focusDay ? { "data-focus": "" } : { "data-dim": "" })}>
          {d === focusDay && (
            <span className="bw-group-label">
              {shift ? `${SHIFT_LABEL[shift]} · ${shiftHours(shift)}` : rank === 3 ? "Affected absence" : "Off"}
            </span>
          )}
        </td>
      ))}
    </tr>
  )
}
function rankOn(kind: CellKind | undefined): number {
  return kind === undefined ? 4 : (RANK[kind] ?? 3)
}

function WaitMark() {
  return (
    <span className="bw-mark" data-tone="info" aria-hidden>
      <Hourglass size={10} weight="fill" />
    </span>
  )
}

export function Legend() {
  return (
    <ul className="bw-legend" aria-label="Legend">
      {LEGEND_ORDER.map((k) => (
        <li key={k}>
          <span className="bw-cell" data-kind={k} aria-hidden>
            <CellGlyph kind={k} />
          </span>
          {SHORT[k]}
        </li>
      ))}
      <li>
        <span className="bw-cell" data-kind="A" data-gap aria-hidden>
          <CellGlyph kind="A" />
        </span>
        Uncovered
      </li>
      <li>
        <span className="bw-cell" data-kind="A" data-gap data-waiting aria-hidden>
          <CellGlyph kind="A" />
          <WaitMark />
        </span>
        Waiting for an answer
      </li>
      <li>
        <span className="bw-cell" data-kind="A" data-cover="from" aria-hidden>
          <CellGlyph kind="A" />
          <CoverMark />
        </span>
        Replaced
      </li>
      <li>
        <span className="bw-cell" data-cover="to" aria-hidden style={{ background: "var(--dna-color-bg-sunken)" }}>
          <CoverMark />
        </span>
        Covering
      </li>
    </ul>
  )
}
