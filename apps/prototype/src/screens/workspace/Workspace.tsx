import { publishedPlan, type IsoDate, type Plan } from "@bloc/domain"
import { AppShell, Avatar, Button, RosterGrid, Sidebar, TopNav, type RosterCellRef } from "@dna/web"
import { useEffect, useMemo, useRef, useState } from "react"
import { dayLabel, figuresOf, person, shortName, withAbsence, type IncidentInput } from "./model.ts"
import { applyOption, GAP, OPTIONS } from "./options.ts"
import { MonthStrip } from "./parts.tsx"
import { Panel, type Flow, type Step } from "./Panel.tsx"
import { coverage, LEGEND, rosterRows, type Marks } from "./roster.ts"
import "./workspace.css"

/** Each canvas link opens the workspace at its moment; ?step= opens any state, for review. */
const ROUTE_STEP: Record<string, Step> = {
  "/prototype": "overview",
  "/prototype/incident": "report",
  "/prototype/cover": "options",
  "/prototype/review": "recheck",
}
const STEPS: Step[] = ["overview", "report", "impact", "options", "ask", "waiting", "recheck", "applied"]

export const INCIDENT: IncidentInput = { staffId: "n12", date: GAP.date, shift: GAP.shift, reason: "absence" }

function initialFlow(): Flow {
  const path = window.location.pathname.replace(/\/+$/, "")
  const asked = new URLSearchParams(window.location.search).get("step") as Step | null
  const step = asked && STEPS.includes(asked) ? asked : (ROUTE_STEP[path] ?? "overview")
  const past = STEPS.indexOf(step)
  return {
    step,
    reported: past >= STEPS.indexOf("impact"),
    chosen: OPTIONS[0]!.id,
    declined: [],
    outcome: step === "applied" ? "covered" : undefined,
    draft: { staffId: INCIDENT.staffId, date: INCIDENT.date },
  }
}

export function Workspace() {
  const [flow, setFlow] = useState<Flow>(initialFlow)
  const incidentPlan = useMemo(() => withAbsence(publishedPlan, INCIDENT), [])
  const chosen = OPTIONS.find((o) => o.id === flow.chosen) ?? OPTIONS[0]!
  const plan: Plan = flow.outcome === "covered" ? applyOption(incidentPlan, chosen) : flow.reported ? incidentPlan : publishedPlan
  const published = useMemo(() => figuresOf(publishedPlan), [])
  const now = useMemo(() => figuresOf(plan), [plan])

  const sergi = person(INCIDENT.staffId)
  const marks: Marks = {}
  if (flow.reported && flow.outcome !== "covered") marks.gaps = new Map([[`${sergi.id}:${GAP.date}`, `Uncovered: ${shortName(sergi)} can't work this afternoon`]])
  if (flow.outcome === "covered" && chosen.staffId) marks.changed = new Map([[`${chosen.staffId}:${GAP.date}`, `Covers ${shortName(sergi)}'s afternoon`]])
  const rows = useMemo(() => rosterRows(plan, marks), [plan, flow.reported, flow.outcome, chosen.id])

  // Picking an option shows who it is on the roster, and the shift a move empties.
  const selected: RosterCellRef[] =
    flow.step === "report"
      ? [{ rowId: flow.draft.staffId, date: flow.draft.date }]
      : (flow.step === "options" || flow.step === "ask") && chosen.staffId && rows.some((r) => r.id === chosen.staffId)
        ? [{ rowId: chosen.staffId, date: GAP.date }]
        : flow.reported && flow.outcome !== "covered"
          ? [{ rowId: sergi.id, date: GAP.date }]
          : []

  const onSelect = (cells: RosterCellRef[]) => {
    const cell = cells[0]
    if (!cell || !["overview", "report"].includes(flow.step)) return
    if (person(cell.rowId).role === "student") return
    setFlow((f) => ({ ...f, step: "report", draft: { staffId: cell.rowId, date: cell.date as IsoDate } }))
  }

  // Bring the day being handled into view: the roster scrolls on its own.
  const rosterRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const today = rosterRef.current?.querySelector<HTMLElement>("th[data-today]")
    today?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [flow.step])

  const restart = () => {
    window.history.replaceState(null, "", "/prototype")
    setFlow({ ...initialFlow(), step: "overview", reported: false, outcome: undefined, declined: [] })
  }

  const version = flow.outcome === "covered" ? 2 : 1
  return (
    <AppShell
      layout="across"
      inset="none"
      contentLabel="Workspace"
      header={
        <TopNav
          brand={{ name: "Bloc", href: "/" }}
          title="Surgical ward, 3rd floor"
          actions={
            <>
              <Button label="Restart demo" iconStart="refresh" size="sm" onPress={restart} />
              <Avatar name="Carme Ribas" size="sm" tone="accent" />
            </>
          }
        />
      }
      sidebar={
        <Sidebar
          label="Bloc"
          current="roster"
          defaultCollapsed
          peek
          groups={[
            {
              items: [
                { id: "roster", label: "Roster", icon: "calendar", href: "/prototype" },
                { id: "staff", label: "Staff", icon: "users", href: "/nurses" },
              ],
            },
            {
              label: "Project",
              items: [
                { id: "flow", label: "Flow", icon: "share", href: "/" },
                { id: "docs", label: "Documents", icon: "book", href: "/index" },
              ],
            },
          ]}
        />
      }
    >
      <div className="bw-body">
        <div className="bw-main">
          <div className="bw-month">
          <header className="bw-head">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
              <span className="font-text text-label-sm text-fg-muted">
                {dayLabel(GAP.date)} 2027 · {clockOf(flow.step, flow.outcome)}
              </span>
              <h1 className="font-heading text-heading-lg text-fg-default" style={{ margin: 0 }}>
                February 2027
              </h1>
            </div>
            <span className="font-text text-label-sm text-fg-muted">
              Plan version {version} · {version === 1 ? "published 20 Jan" : `applied ${clockOf("applied")}`}
            </span>
          </header>
          <MonthStrip now={now} published={published} />
          <div className="bw-roster" ref={rosterRef}>
            <RosterGrid
              label="February 2027 roster"
              startDate={publishedPlan.days[0]!}
              days={publishedPlan.days.length}
              rowHeader="Nurse"
              today={GAP.date}
              rows={rows}
              coverage={coverage(plan)}
              legend={LEGEND}
              selectedCells={selected}
              onSelectionChange={onSelect}
            />
          </div>
          </div>
        </div>
        <div className="bw-panel">
          <Panel flow={flow} setFlow={setFlow} incidentPlan={incidentPlan} plan={plan} />
        </div>
      </div>
    </AppShell>
  )
}

/** The demo's clock moves with the flow, as the morning would. */
export function clockOf(step: Step, outcome?: Flow["outcome"]): string {
  if (step === "overview" && outcome) return outcome === "covered" ? "09:06" : "08:16"
  return { overview: "06:40", report: "06:40", impact: "06:42", options: "08:15", ask: "08:18", waiting: "08:20", recheck: "09:04", applied: "09:05" }[step]
}
