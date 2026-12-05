import { history, incidentLog, publishedPlan, type Gap, type Incident, type IsoDate, type Plan, type Shift } from "@bloc/domain"
import { dayLabel, firstName, newGaps, person, shiftHours, shortName, SHIFT_NAME } from "./model.ts"
import { applyOption, GAP, OPTIONS } from "./options.ts"
import type { Flow } from "./Panel.tsx"
import { followUpFor, gapKey, pending, gapLabel } from "./follow-up.ts"
import type { GapState } from "./parts.tsx"

/**
 * Incidents as the manager sees them. Most arrive on their own: a nurse reports from her phone and the incident
 * lands here with an alert. Reporting by hand is the backup. An incident's status comes from its gaps.
 */

export type IncidentStatus = "opened" | "waiting" | "settled" | "withdrawn"

export interface TimelineStep {
  time: string
  text: string
  tone: "brand" | "info" | "success" | "neutral" | "danger"
}

export interface IncidentRow {
  id: string
  staffId: string
  /** What the plan has to absorb, in a few words. */
  what: string
  when: string
  reason: string
  source: "app" | "manager"
  reported: string
  /** Sorts the list, newest first. */
  at: string
  status: IncidentStatus
  /** Unread: arrived and not opened yet. */
  isNew: boolean
  gaps: { date: IsoDate; shift: Shift; label: string; state: GapState; detail: string }[]
  /** One line on where it stands. */
  outcome: string
  timeline: TimelineStep[]
  /** The one the demo walks through. */
  live?: boolean
}

export const STATUS_LABEL: Record<IncidentStatus, string> = { opened: "Opened", waiting: "Waiting answer", settled: "Settled", withdrawn: "Withdrawn" }

export const REASON: Record<string, string> = { "sick-leave": "Sick leave", absence: "Absence", training: "Training", conflict: "Schedule conflict", "demand-change": "Need changed" }

/** January, as it was worked: every incident settled, with the cover the history recorded. */
function january(i: Incident): IncidentRow {
  const staffId = "staffId" in i ? i.staffId : ""
  const from = ("from" in i ? i.from : "date" in i ? i.date : "2027-01-01") as IsoDate
  const to = ("to" in i ? i.to : from) as IsoDate
  const covers = history.flatMap((p) => p.assignments).filter((a) => a.source === "cover" && a.date >= from && a.date <= to).length
  const when = from === to ? dayLabel(from) : `${dayLabel(from)} to ${dayLabel(to)}`
  const source = i.kind === "training" ? "manager" : "app"
  return {
    id: i.id,
    staffId,
    what: "Can't work",
    when,
    reason: REASON[i.kind] ?? i.kind,
    source,
    reported: dayLabel(from),
    at: `${from}T06:00`,
    status: "settled",
    isNew: false,
    gaps: [],
    outcome: covers === 0 ? "No gap opened" : covers === 1 ? "1 shift covered" : `${covers} shifts covered`,
    timeline: [
      { time: dayLabel(from), text: source === "app" ? `Reported from ${firstName(person(staffId))}'s app` : "Reported by you", tone: "brand" },
      { time: dayLabel(to), text: covers === 0 ? "Settled: no shift fell below what it needs" : `Settled: ${covers} cover${covers === 1 ? "" : "s"} applied`, tone: "success" },
    ],
  }
}

/** Aitor reported early, then could work after all: withdrawn, and the plan never changed. */
function withdrawn(): IncidentRow {
  const shift = publishedPlan.assignments.find((a) => a.staffId === "n07" && a.date > GAP.date)!
  const aitor = person("n07")
  return {
    id: "feb-02",
    staffId: aitor.id,
    what: "Can't work",
    when: `${SHIFT_NAME[shift.shift]}, ${dayLabel(shift.date)}`,
    reason: "Absence",
    source: "app",
    reported: "Today 05:52",
    at: "2027-02-10T05:52",
    status: "withdrawn",
    isNew: false,
    gaps: [],
    outcome: "Withdrawn before any change: the plan is as it was",
    timeline: [
      { time: "05:52", text: `Reported from ${firstName(aitor)}'s app`, tone: "brand" },
      { time: "06:21", text: `${firstName(aitor)} withdrew it: can work after all`, tone: "neutral" },
    ],
  }
}

const PRIORITY_LABEL: Record<Gap["priority"], string> = { now: "Now", soon: "Soon", "this-week": "This week", later: "Later" }
const gapRow = (g: Gap, state: GapState) => ({
  date: g.date, shift: g.shift,
  label: `${SHIFT_NAME[g.shift]}, ${dayLabel(g.date)}`,
  state,
  detail: `${shiftHours(g.shift)} · ${state === "covered" ? "cover applied" : g.kind === "shortage" ? "below minimum" : "no spare"} · priority ${PRIORITY_LABEL[g.priority]}`,
})

/**
 * The incident the demo handles, as the flow has it now. Its gaps are the domain's: the shifts the leave opened,
 * then any the chosen cover opened further ahead.
 */
export function liveIncident(flow: Flow, incidentPlan: Plan, plan: Plan): IncidentRow {
  const nurse = person(flow.draft.staffId)
  const o = OPTIONS.find((x) => x.id === flow.chosen) ?? OPTIONS[0]!
  const asked = o.staffId ? firstName(person(o.staffId)) : ""
  const app = flow.source === "app"
  const waitingNow = flow.asked && !flow.answer && !flow.outcome
  const gapState: GapState = flow.outcome === "covered" ? "covered" : flow.outcome === "left" ? "left" : waitingNow ? "waiting" : "open"
  const isToday = (g: Gap) => g.date === GAP.date && g.shift === GAP.shift
  const opened = newGaps(incidentPlan)
  const knockOn = newGaps(flow.outcome === "covered" ? applyOption(incidentPlan, o) : plan).filter((g) => !opened.some((x) => x.date === g.date && x.shift === g.shift))
  const laterRequest = pending(flow.followUps)
  const gaps = flow.withdrawn ? [] : [...opened, ...knockOn].map(g => {
    const d = followUpFor(flow.followUps, g)
    const state: GapState = d?.phase === "covered" ? "covered" : d?.phase === "left" ? "left" : d?.phase === "waiting" || d?.phase === "review" ? "waiting" : d ? "open" : isToday(g) ? gapState : "open"
    return gapRow(g, state)
  })
  const stillOpen = gaps.filter((g) => g.state === "open").length
  // A request out wins while it waits; then any gap open with nobody asked; settled once none is left.
  const status: IncidentStatus = flow.withdrawn ? "withdrawn" : waitingNow || laterRequest?.phase === "waiting" ? "waiting" : stillOpen > 0 || flow.answer === "yes" || laterRequest?.phase === "review" ? "opened" : "settled"
  const timeline: TimelineStep[] = [{ time: app ? "06:38" : "06:40", text: app ? `Reported from ${firstName(nurse)}'s app` : "Reported by you", tone: "brand" }]
  if (flow.seen) timeline.push({ time: "06:42", text: `Impact seen: ${opened.length} gaps opened this week, the first priority Soon`, tone: "neutral" })
  if (flow.asked) timeline.push({ time: "08:20", text: `${asked} asked, answer by 10:20`, tone: "info" })
  for (const id of flow.declined) timeline.push({ time: "—", text: `${firstName(person(id))} did not confirm cover`, tone: "neutral" })
  if (flow.answer === "yes" || flow.outcome === "covered") timeline.push({ time: "09:04", text: `${asked} said yes`, tone: "success" })
  if (flow.outcome === "covered") timeline.push({ time: "09:05", text: `Applied: ${o.title} covers, plan version 2`, tone: "success" })
  if (flow.outcome === "covered" && knockOn.length > 0) timeline.push({ time: "09:05", text: `Knock-on: ${knockOn.map((g) => `${SHIFT_NAME[g.shift].toLowerCase()} ${dayLabel(g.date)}`).join(", ")} lost its spare`, tone: "danger" })
  if (flow.outcome === "left") timeline.push({ time: "08:16", text: "Left open: the afternoon stays at its minimum", tone: "neutral" })
  if (flow.withdrawn) timeline.push({ time: "07:05", text: `${firstName(nurse)} withdrew it: can work after all`, tone: "neutral" })
  for (const d of flow.followUps) for (const text of d.log) timeline.push({ time: "—", text, tone: d.phase === "covered" ? "success" : "neutral" })
  const ahead = stillOpen - Number(gapState === "open")
  const firstOutcome = flow.withdrawn
    ? "Withdrawn: the plan is as it was"
    : flow.outcome === "covered"
      ? `This afternoon covered by ${shortName(person(o.staffId!))}${ahead > 0 ? ` · ${ahead} ${ahead === 1 ? "gap" : "gaps"} still open` : ""}`
      : flow.outcome === "left"
        ? `This afternoon left open${ahead > 0 ? ` · ${ahead} ${ahead === 1 ? "gap" : "gaps"} still open` : ""}`
        : flow.answer === "yes"
          ? `${asked} said yes: check and apply`
          : flow.asked
            ? `Waiting for ${asked}, answer by 10:20${ahead > 0 ? ` · +${ahead} coming up` : ""}`
            : `${stillOpen} gaps open, nobody asked yet`
  const outcome = flow.followUps.length === 0 || flow.withdrawn ? firstOutcome : laterRequest
    ? `${person(laterRequest.staffId!).name} ${laterRequest.phase === "review" ? "agreed: review and apply" : "asked: waiting for an answer"} · ${gapLabel(laterRequest.gap)}`
    : `${gaps.filter(g => g.state === "covered").length} covered · ${gaps.filter(g => g.state === "left").length} deliberately left open · ${stillOpen} awaiting a decision`
  return {
    id: "feb-01",
    staffId: nurse.id,
    what: "Can't work",
    when: flow.draft.start === flow.draft.end ? `${SHIFT_NAME[GAP.shift]}, ${dayLabel(GAP.date)}` : `${dayLabel(flow.draft.start)} to ${dayLabel(flow.draft.end)}`,
    reason: REASON[flow.draft.reason] ?? "Absence",
    source: flow.source,
    reported: `Today ${app ? "06:38" : "06:40"}`,
    at: "2027-02-10T06:38",
    status,
    isNew: app && !flow.seen && !flow.withdrawn,
    gaps,
    outcome,
    timeline,
    live: true,
  }
}

const JANUARY = incidentLog.map(january).reverse()

export function incidentsOf(flow: Flow, incidentPlan: Plan, plan: Plan): IncidentRow[] {
  return [liveIncident(flow, incidentPlan, plan), withdrawn(), ...JANUARY]
}
