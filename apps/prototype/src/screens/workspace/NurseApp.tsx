import { SHIFT_TIME, type IsoDate, type Plan, type Shift } from "@bloc/domain"
import { Avatar, Button, IconStyle } from "@dna/web"
import { ArrowRight, BellRinging, CalendarBlank, CheckCircle, Clock, Hourglass } from "@phosphor-icons/react"
import { useEffect, useRef, useState } from "react"
import { ABSENCE_KIND, CELL, SHORT } from "./glyphs.tsx"
import { dayLabel, person, portrait, shiftHours, SHIFT_NAME } from "./model.ts"
import { GAP, OPTIONS } from "./options.ts"
import { PREVIEW_NURSE, type NurseRequestState } from "./nurse-request.ts"
import "./nurse-app.css"

interface Props {
  plan: Plan
  status: NurseRequestState
  clock: string
  onAnswer: (answer: "yes" | "no") => void
  onReturn: () => void
}

/** A personal schedule, sharing the manager demo's plan and request; no second store. */
export function NurseApp({ plan, status, clock, onAnswer, onReturn }: Props) {
  const [selected, setSelected] = useState<IsoDate>(GAP.date)
  const [detail, setDetail] = useState(false)
  const [declinedHere, setDeclinedHere] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [detail, status])
  const nurse = person(PREVIEW_NURSE)
  const option = OPTIONS.find((o) => o.id === PREVIEW_NURSE)!
  const assignments = plan.assignments.filter((a) => a.staffId === nurse.id)
  const assignment = assignments.find((a) => a.date === selected)
  const absence = plan.absences.find((a) => a.staffId === nurse.id && a.date === selected)
  const currentLabel = assignment ? SHIFT_NAME[assignment.shift] : absence ? SHORT[ABSENCE_KIND[absence.reason]] : "Day off"
  const week = Math.floor(plan.days.indexOf(selected) / 7)
  const dates = plan.days.slice(week * 7, week * 7 + 7)
  const upcoming = assignments.filter((a) => a.date > selected).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3)
  const scheduledOnRequestDay = assignments.find((a) => a.date === GAP.date)
  const before = scheduledOnRequestDay ? SHIFT_NAME[scheduledOnRequestDay.shift] : "Day off"
  const pending = status === "pending"
  const accepted = status === "accepted"
  const assigned = status === "assigned"
  const requestTitle = pending ? "Could you cover this afternoon?" : accepted ? "Waiting for manager to apply" : assigned ? "Cover confirmed" : declinedHere ? "Response recorded" : status === "closed" ? "Request closed" : "No pending requests"
  const requestText = pending ? "Wed 10 Feb · 15:00 to 23:00" : accepted ? "You said yes. Your schedule stays unchanged until Carme applies the change." : assigned ? "Carme applied the change. The afternoon shift is now in your schedule." : declinedHere ? "You declined. Your schedule is unchanged." : status === "closed" ? "This request is no longer waiting for an answer. Your schedule is unchanged." : "Your confirmed schedule is below."
  const RequestIcon = pending ? BellRinging : accepted ? Hourglass : assigned ? CheckCircle : CalendarBlank
  const answer = (value: "yes" | "no") => {
    if (!pending) return
    setDeclinedHere(value === "no")
    onAnswer(value)
  }
  const changeWeek = (delta: number) => setSelected(plan.days[(week + delta) * 7]!)

  return (
    <IconStyle weight="fill">
      <div className="bw-shell bn-stage">
        <header className="bn-demo-bar">
          <span className="bn-tag">Prototype · Nurse app</span>
          <Button label="Back to manager" iconStart="arrow-left" size="lg" onPress={onReturn} />
        </header>
        <main className="bn-phone" aria-label="Ainhoa’s nurse app">
          <header className="bn-header">
            <div className="bn-identity"><Avatar name={nurse.name} src={portrait(nurse.id)} size="md" /><div><strong>{nurse.name}</strong><span>Surgical ward</span></div></div>
            <span className="bn-clock">{clock}<span>Wed 10 Feb</span></span>
          </header>
          <div className="bn-content">
            {detail && <div><Button label="My schedule" iconStart="arrow-left" variant="tertiary" size="lg" onPress={() => setDetail(false)} /></div>}
            <div className="bn-title"><span className="bn-eyebrow">{detail ? "From Carme Ribas · Nurse manager" : "February 2027"}</span><h1 ref={title} tabIndex={-1}>{detail ? "Cover request" : "My schedule"}</h1></div>
            {(!detail || !pending) && (
              <section className="bn-request" data-state={status} aria-label="Request status" aria-live="polite">
                <RequestIcon size={22} weight="fill" aria-hidden />
                <div><h2>{requestTitle}</h2><p>{requestText}</p>
                  {pending && <><span className="bn-deadline">Answer by 10:20</span><Button label="View request" variant="primary" iconEnd="arrow-right" size="lg" onPress={() => setDetail(true)} /></>}
                </div>
              </section>
            )}
            {detail ? (
              <>
                <section className="bn-shift-detail" aria-label="Requested shift">
                  <ShiftMark shift={GAP.shift} />
                  <div><span className="bn-eyebrow">{dayLabel(GAP.date)}</span><h2>{SHIFT_NAME[GAP.shift]}</h2><p>{shiftHours(GAP.shift)} · {SHIFT_TIME[GAP.shift].hours} h</p><p>Surgical ward</p></div>
                </section>
                {pending && <>
                  <section className="bn-change"><h2>What changes for you</h2><div className="bn-before-after"><span>{before}</span><ArrowRight size={18} weight="fill" aria-hidden /><strong>{SHIFT_NAME[GAP.shift]} shift</strong></div><p>+{option.owed}. No other shift moves.</p></section>
                  <p className="bn-explanation">Your choice. You can decline without giving a reason. If you accept, Carme will check and apply the change before it appears in your schedule.</p>
                  <div className="bn-reply"><span className="bn-deadline"><Clock size={16} weight="fill" aria-hidden /> Answer by 10:20 today</span><Button label="Accept request" variant="primary" size="lg" iconStart="check" onPress={() => answer("yes")} /><Button label="Decline request" size="lg" onPress={() => answer("no")} /></div>
                </>}
              </>
            ) : (
              <>
                <section className="bn-calendar" aria-label="February schedule">
                  <div className="bn-week-head"><Button label="Previous week" iconStart="chevron-left" hideLabel size="lg" isDisabled={week === 0} onPress={() => changeWeek(-1)} /><h2>{Number(dates[0]!.slice(8))}–{Number(dates[dates.length - 1]!.slice(8))} February</h2><Button label="Next week" iconStart="chevron-right" hideLabel size="lg" isDisabled={week === 3} onPress={() => changeWeek(1)} /></div>
                  <div className="bn-days">{dates.map((date) => {
                    const shift = assignments.find((a) => a.date === date)?.shift
                    return <button type="button" key={date} aria-label={`${dayLabel(date)}${date === GAP.date ? ", today" : ""}, ${shift ? SHIFT_NAME[shift] : "no shift"}`} aria-pressed={selected === date} aria-current={date === GAP.date ? "date" : undefined} onClick={() => setSelected(date)}><span>{dayLabel(date).slice(0, 3)}</span><strong>{Number(date.slice(8))}</strong><span className="bn-day-mark" data-kind={shift ?? "off"}>{shift ? SHIFT_NAME[shift].slice(0, 1) : "–"}</span></button>
                  })}</div>
                </section>
                <section className="bn-selected" aria-label="Selected day">
                  <div className="bn-selected-head"><h2>{selected === GAP.date ? "Today" : dayLabel(selected)}<span>{selected === GAP.date ? dayLabel(selected) : "2027"}</span></h2>{assignment ? <ShiftMark shift={assignment.shift} /> : <CalendarBlank size={24} weight="fill" aria-hidden />}</div>
                  <h3>{currentLabel}</h3><p>{assignment ? `${shiftHours(assignment.shift)}${assignment.shift === "N" ? " · ends next day" : ""}` : absence ? "No shift scheduled" : "Time for yourself"}</p>
                  {assignment && <p>Surgical ward{assignment.source === "cover" ? " · Confirmed cover" : ""}</p>}
                  {selected === GAP.date && (pending || accepted) && <span className="bn-pending">{pending ? "Cover requested · not scheduled" : "Cover accepted · not yet scheduled"}</span>}
                </section>
                <section className="bn-upcoming"><h2>Next shifts</h2>{upcoming.length ? <ul>{upcoming.map((a) => <li key={`${a.date}-${a.shift}`}><button type="button" onClick={() => setSelected(a.date)}><ShiftMark shift={a.shift} /><span><strong>{dayLabel(a.date)}</strong><span>{SHIFT_NAME[a.shift]} · {shiftHours(a.shift)}{a.shift === "N" ? " (+1 day)" : ""}</span></span><ArrowRight size={18} weight="fill" aria-hidden /></button></li>)}</ul> : <p>No more shifts in February.</p>}</section>
                <p className="bn-footnote">Your confirmed shifts for February. Requests only join your schedule after the manager applies them.</p>
              </>
            )}
          </div>
        </main>
      </div>
    </IconStyle>
  )
}

function ShiftMark({ shift }: { shift: Shift }) {
  const Glyph = CELL[shift].Glyph
  return <span className="bn-shift-mark" data-kind={shift}><Glyph size={22} weight="fill" aria-hidden /></span>
}
