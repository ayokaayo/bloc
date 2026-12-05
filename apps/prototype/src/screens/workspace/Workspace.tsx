import { publishedPlan, type Gap, type IsoDate, type Plan } from "@bloc/domain"
import { AppShell, Avatar, Button, IconStyle, Sidebar, TopNav } from "@dna/web"
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react"
import { dayLabel, figuresOf, newGaps, person, shortName, SHIFT_NAME, staffedOn, withAbsence, type IncidentInput } from "./model.ts"
import { applyOption, GAP, OPTIONS, SCENARIO } from "./options.ts"
import { attrsOf, ATTR_ORDER, type Attr, type FigureKey } from "./glyphs.tsx"
import { figureShifts } from "./highlights.ts"
import { Filters, MonthStrip } from "./parts.tsx"
import { Panel, shiftsOf, type Flow, type Step, type View } from "./Panel.tsx"
import { Canvas } from "../../canvas/Canvas.tsx"
import { Index } from "../../canvas/Index.tsx"
import { Documents } from "../../pages/documents/Documents.tsx"
import { documents } from "../../pages/documents/catalog.ts"
import { Nurses } from "../../pages/nurses/Nurses.tsx"
import { Incidents } from "./Incidents.tsx"
import { incidentsOf } from "./incidents.ts"
import { Roster, rosterStaff, type CellRef } from "./Roster.tsx"
import { Alternatives } from "../alternatives/Alternatives.tsx"
import { NurseApp } from "./NurseApp.tsx"
import { answerNurseRequest, nurseRequestState } from "./nurse-request.ts"
import { coverPreview } from "./cover-preview.ts"
import { FollowUpPanel } from "./FollowUpPanel.tsx"
import { applyFollowUps, followUpFor, gapKey, pending, startFollowUp, transitionFollowUp, type FollowUpAction } from "./follow-up.ts"
import "./workspace.css"

/** Each canvas link opens the workspace at its moment; ?step= opens any state, for review. */
const ROUTE_STEP: Record<string, Step> = {
  "/prototype": "overview",
  "/prototype/incident": "report",
  "/prototype/cover": "options",
  "/prototype/review": "recheck",
  "/prototype/incidents": "incident",
  "/prototype/nurse-app": "waiting",
}
const STEPS: Step[] = ["overview", "report", "impact", "options", "ask", "waiting", "recheck", "applied", "cover", "incident"]

/** Where each page lives, so a link, the back button and a reload all land on it. */
const VIEW_PATH: Record<View, string> = {
  roster: "/prototype",
  nurse: "/prototype/nurse-app",
  incidents: "/prototype/incidents",
  staff: "/prototype/staff",
  flow: "/prototype/flow",
  alternatives: "/prototype/alternatives",
  assumptions: "/prototype/assumptions",
  documents: "/prototype/documents",
}
const pathOf = (view: View, doc?: string) => (view === "documents" && doc ? `${VIEW_PATH.documents}/${doc}` : VIEW_PATH[view])

/** A page of the app from a path, including the site's own pages, which open here instead of on their own. */
function viewAt(path: string): { view: View; doc?: string } | undefined {
  const p = path.replace(/\/+$/, "") || "/"
  const own = (Object.entries(VIEW_PATH) as [View, string][]).find(([, v]) => v === p)
  if (own) return { view: own[0] }
  if (p === "/flow") return { view: "flow" }
  if (p === "/index") return { view: "documents" }
  if (p === "/nurses") return { view: "staff" }
  const slug = p.match(/^\/(?:prototype\/)?documents\/([\w-]+)$/)?.[1]
  if (slug === "assumptions" || slug === "alternatives") return { view: slug }
  if (slug && documents.some((d) => d.slug === slug)) return { view: "documents", doc: slug }
  return undefined
}

export const INCIDENT: IncidentInput = { staffId: SCENARIO.staffId, date: GAP.date, shift: GAP.shift, reason: SCENARIO.reason }

function initialFlow(): Flow {
  const path = window.location.pathname.replace(/\/+$/, "")
  const asked = new URLSearchParams(window.location.search).get("step") as Step | null
  const step = asked && STEPS.includes(asked) ? asked : (ROUTE_STEP[path] ?? "overview")
  const past = STEPS.indexOf(step)
  return {
    followUps: [],
    activeFollowUp: undefined,
    step,
    reported: past >= STEPS.indexOf("impact") && step !== "incident",

    chosen: OPTIONS[0]!.id,
    declined: [],
    outcome: step === "applied" || step === "cover" ? "covered" : undefined,
    draft: { staffId: SCENARIO.staffId, start: SCENARIO.start, end: SCENARIO.end, reason: SCENARIO.reason },
    source: step === "report" ? "manager" : "app",
    seen: step !== "overview" && step !== "incident",
    asked: step === "waiting",
    answer: step === "recheck" ? "yes" : undefined,
    withdrawn: false,
    view: viewAt(path)?.view ?? (step === "incident" ? "incidents" : "roster"),
    doc: viewAt(path)?.doc,
    profile: "feb-01",
  }
}

/** The views that keep the incident panel beside them. */
const WITH_PANEL: View[] = ["roster", "incidents"]

export function Workspace() {
  const [flow, setFlow] = useState<Flow>(initialFlow)
  const { draft } = flow
  // Every shift of the nurse in the reported period comes off the plan.
  const incidentPlan = useMemo(() => {
    let next = publishedPlan
    for (const date of daysBetween(draft.start, draft.end)) {
      const reason = draft.reason === "conflict" ? "absence" : draft.reason
      const shift = shiftsOf(draft).find(a => a.date === date)?.shift ?? "M"
      next = withAbsence(next, { staffId: draft.staffId, date, shift, reason })
    }
    return next
  }, [draft])
  const chosen = OPTIONS.find((o) => o.id === flow.chosen) ?? OPTIONS[0]!
  const covered = flow.outcome === "covered"
  const basePlan: Plan = covered ? applyOption(incidentPlan, chosen) : flow.reported ? incidentPlan : publishedPlan
  const plan = applyFollowUps(basePlan, flow.followUps)
  const activeFollowUp = flow.followUps.find(d => gapKey(d.gap) === flow.activeFollowUp)
  const originalGap = activeFollowUp && newGaps(basePlan).find(g => gapKey(g) === gapKey(activeFollowUp.gap))
  const followUpGap = originalGap && { ...originalGap, staffed: staffedOn(plan, originalGap.date, originalGap.shift) }
  const preview = coverPreview(flow, plan)
  const version = 1 + Number(covered) + flow.followUps.filter(d => d.phase === "covered").length
  const manageGap = (gap: Gap) => setFlow(f => {
    // Keep the sampled first-shift decision intact; then continue through the remaining gaps.
    if (!f.outcome) return f
    const outstanding = pending(f.followUps)
    const target = outstanding?.gap ?? gap
    return { ...f, view: "roster", activeFollowUp: gapKey(target), followUps: followUpFor(f.followUps, target) ? f.followUps : [...f.followUps, startFollowUp(target, gapKey(target) === gapKey(GAP) && f.outcome === "left")] }
  })
  const actOnFollowUp = (action: FollowUpAction) => setFlow(f => {
    const o = OPTIONS.find(o => o.id === f.chosen) ?? OPTIONS[0]!
    const currentBase = f.outcome === "covered" ? applyOption(incidentPlan, o) : incidentPlan
    const currentPlan = applyFollowUps(currentBase, f.followUps)
    const currentVersion = 1 + Number(f.outcome === "covered") + f.followUps.filter(d => d.phase === "covered").length
    return { ...f, followUps: f.followUps.map(d => gapKey(d.gap) === f.activeFollowUp ? transitionFollowUp(d, action.type === "apply" ? { ...action, version: currentVersion + 1 } : action, currentPlan) : d) }
  })
  const published = useMemo(() => figuresOf(publishedPlan), [])
  const now = useMemo(() => figuresOf(plan), [plan])

  const away = person(draft.staffId)
  const gaps = new Map<string, string>()
  const covers = new Map<string, { role: "from" | "to"; note: string }>()
  const waiting = new Map<string, string>()
  if (flow.asked && !flow.answer && !covered && chosen.staffId) {
    waiting.set(`${away.id}:${GAP.date}`, `Waiting for ${shortName(person(chosen.staffId))}, answer by 10:20`)
  }
  if (flow.reported) {
    const opened = newGaps(plan)
    for (const a of shiftsOf(draft)) {
      if (opened.some((g) => g.date === a.date && g.shift === a.shift))
        gaps.set(`${away.id}:${a.date}`, `Uncovered: ${shortName(away)} can't work, ${SHIFT_NAME[a.shift].toLowerCase()} ${dayLabel(a.date)}`)
    }
  }
  // A cover marks both ends: the nurse who can't work, and the nurse who covers.
  if (covered && chosen.staffId) {
    const by = person(chosen.staffId)
    covers.set(`${away.id}:${GAP.date}`, { role: "from", note: `Replaced: covered by ${shortName(by)}` })
    covers.set(`${by.id}:${GAP.date}`, { role: "to", note: `Covering ${shortName(away)}'s ${SHIFT_NAME[GAP.shift].toLowerCase()}` })
    // The knock-on: the shift the nurse gave up to keep her rest, now a gap of its own.
    if (chosen.gives) gaps.set(`${by.id}:${chosen.gives.date}`, `Gave up her ${SHIFT_NAME[chosen.gives.shift].toLowerCase()} ${dayLabel(chosen.gives.date)} to keep 12 h rest after covering`)
  }

  for (const d of flow.followUps) {
    const owner = covered && chosen.gives && gapKey(chosen.gives) === gapKey(d.gap) ? chosen.staffId! : away.id
    if (d.phase === "covered" && d.staffId) {
      gaps.delete(`${owner}:${d.gap.date}`)
      covers.set(`${owner}:${d.gap.date}`, { role: "from", note: `Replaced: covered by ${shortName(person(d.staffId))}` })
      covers.set(`${d.staffId}:${d.gap.date}`, { role: "to", note: `Covering ${SHIFT_NAME[d.gap.shift].toLowerCase()} ${dayLabel(d.gap.date)}` })
    }
    if (d.phase === "waiting") waiting.set(`${owner}:${d.gap.date}`, `Waiting for ${shortName(person(d.staffId!))}`)
  }

  // The roster shows what the panel is about: the reported period, or the option being looked at.
  const selected: CellRef[] =
    activeFollowUp?.staffId && !["covered", "left"].includes(activeFollowUp.phase)
      ? [{ staffId: activeFollowUp.staffId, date: activeFollowUp.gap.date }]
      : flow.step === "report"
      ? daysBetween(draft.start, draft.end).map((date) => ({ staffId: draft.staffId, date }))
      : (flow.step === "options" || flow.step === "ask" || flow.step === "waiting") && chosen.staffId
        ? [{ staffId: chosen.staffId, date: GAP.date }, ...(chosen.gives ? [{ staffId: chosen.staffId, date: chosen.gives.date }] : [])]
        : []

  const onSelect = (cell: CellRef, extend: boolean) => {
    const date = cell.date as IsoDate
    if (covers.has(`${cell.staffId}:${date}`) && (flow.step === "overview" || flow.step === "cover")) {
      const decision = flow.followUps.find(d => d.phase === "covered" && d.gap.date === date && (d.staffId === cell.staffId || cell.staffId === away.id || (chosen.gives && gapKey(d.gap) === gapKey(chosen.gives) && cell.staffId === chosen.staffId)))
      setFlow((f) => ({ ...f, ...(decision ? { activeFollowUp: gapKey(decision.gap) } : { activeFollowUp: undefined, step: f.step === "cover" ? "overview" : "cover" }) }))
      return
    }
    if (!["overview", "report"].includes(flow.step) || flow.reported || flow.outcome || flow.asked) return
    if (flow.step === "report" && extend && cell.staffId === draft.staffId) {
      const start = date < draft.start ? date : draft.start
      const end = date > draft.end ? date : draft.end
      setFlow((f) => ({ ...f, draft: { ...f.draft, start, end } }))
      return
    }
    // Clicking the one selected cell again lets it go.
    if (flow.step === "report" && cell.staffId === draft.staffId && draft.start === date && draft.end === date) {
      setFlow((f) => ({ ...f, step: "overview", draft: { staffId: SCENARIO.staffId, start: SCENARIO.start, end: SCENARIO.end, reason: SCENARIO.reason } }))
      return
    }
    setFlow((f) => ({ ...f, step: "report", draft: { ...f.draft, staffId: cell.staffId, start: date, end: date } }))
  }

  const [lit, setLit] = useState<FigureKey[]>([])
  const toggleLit = (f: FigureKey) => setLit((l) => (l.includes(f) ? l.filter((x) => x !== f) : [...l, f]))
  const shifts = useMemo(() => figureShifts(plan), [plan])
  const [filters, setFilters] = useState<Set<Attr>>(new Set())
  const toggleFilter = (a: Attr) => setFilters((s) => (s.has(a) ? new Set([...s].filter((x) => x !== a)) : new Set([...s, a])))
  const counts = useMemo(() => {
    const c = Object.fromEntries(ATTR_ORDER.map((a) => [a, 0])) as Record<Attr, number>
    for (const s of rosterStaff(plan)) for (const a of attrsOf(s)) c[a]++
    return c
  }, [plan])
  const [staffingOpen, setStaffingOpen] = useState(true)
  const [focusDay, setFocusDay] = useState<IsoDate | undefined>(undefined)

  useEffect(() => {
    if (activeFollowUp) setFocusDay(day => day ? activeFollowUp.gap.date : day)
  }, [activeFollowUp?.gap.date])

  // Bring the day being handled into view: the roster scrolls on its own.
  const rosterRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // After layout, since the panel's width changes with the step.
    const frame = requestAnimationFrame(() => {
      const today = rosterRef.current?.querySelector<HTMLElement>(`th[data-date="${preview?.target.date ?? activeFollowUp?.gap.date ?? focusDay ?? GAP.date}"]`)
      const scroller = rosterRef.current?.querySelector<HTMLElement>(".bw-grid-scroll")
      const names = rosterRef.current?.querySelector<HTMLElement>(".bw-corner")
      if (!today || !scroller || !names) return
      const box = scroller.getBoundingClientRect()
      const day = today.getBoundingClientRect()
      const visible = box.width - names.offsetWidth
      const offset = day.left - box.left - names.offsetWidth - (visible - day.width) / 2
      scroller.scrollLeft = Math.max(0, scroller.scrollLeft + offset)
    })
    return () => cancelAnimationFrame(frame)
  }, [flow.step, activeFollowUp?.gap.date, focusDay, preview?.candidateId, preview?.target.date])

  const incidents = incidentsOf(flow, incidentPlan, plan)
  // The rail keeps incidents still to solve in sight: a count of those that need the manager, and a quiet
  // Waiting tag while an answer is out. Both stay until the incident settles, the rail collapsed or not.
  const toSolve = incidents.filter((i) => i.status === "opened").length
  const waitingAnswer = incidents.some((i) => i.status === "waiting")
  const open = (view: View, doc?: string) =>
    setFlow((f) => ({
      ...f,
      view,
      activeFollowUp: undefined,
      doc,
      step: view === "incidents" ? "incident" : view === "roster" && f.step === "incident" ? "overview" : f.step,
    }))
  const navigate = (id: string) => open(id as View)

  // The address follows the page, and the browser's back button walks the pages.
  useEffect(() => {
    const path = pathOf(flow.view, flow.doc)
    if (window.location.pathname.replace(/\/+$/, "") !== path) window.history.pushState(null, "", path)
  }, [flow.view, flow.doc])
  useEffect(() => {
    const back = () => {
      const at = viewAt(window.location.pathname)
      if (at) open(at.view, at.doc)
    }
    window.addEventListener("popstate", back)
    return () => window.removeEventListener("popstate", back)
  }, [])

  // Links inside an embedded page stay in the app: the site's pages open in the main panel, prototype links at
  // their moment. Links to other sites still open on their own.
  const keepInside = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a")
    const href = a?.getAttribute("href")
    if (!a || !href || !href.startsWith("/") || e.metaKey || e.ctrlKey) return
    const [path] = href.split("#")
    const at = viewAt(path!)
    const step = ROUTE_STEP[path!.replace(/\/+$/, "")]
    if (at) {
      e.preventDefault()
      open(at.view, at.doc)
    } else if (step) {
      e.preventDefault()
      window.history.pushState(null, "", path)
      const next = initialFlow()
      setFlow({ ...next, view: step === "incident" ? "incidents" : "roster" })
    }
  }

  const restart = () => {
    window.history.replaceState(null, "", "/prototype")
    setFlow({ ...initialFlow(), step: "overview", reported: false, outcome: undefined, declined: [], seen: false, asked: false, answer: undefined, source: "app", view: "roster" })
  }

  if (flow.view === "nurse") return (
    <NurseApp
      plan={plan}
      status={nurseRequestState(flow)}
      clock={clockOf(flow.step, flow.outcome, flow)}
      onAnswer={(answer) => setFlow((f) => answerNurseRequest(f, answer))}
      onReturn={() => open("roster")}
    />
  )

  // Bloc draws every icon filled: easier to read at roster size than outlines.
  return (
    <IconStyle weight="fill">
    <div className="bw-app">
    <AppShell
      layout="across"
      inset="none"
      contentLabel="Workspace"
      header={
        <TopNav
          brand={{ name: "Bloc", href: "/" }}
          title="Surgical ward"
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
          current={flow.view}
          onNavigate={navigate}
          defaultCollapsed
          groups={[
            {
              label: "Prototype",
              items: [
                { id: "roster", label: "Roster", icon: "calendar", href: VIEW_PATH.roster },
                { id: "incidents", label: "Incidents", icon: "bell", href: VIEW_PATH.incidents, ...(toSolve > 0 ? { count: toSolve } : waitingAnswer ? { badge: "Waiting" } : {}) },
                { id: "staff", label: "Staff", icon: "users", href: VIEW_PATH.staff },
              ],
            },
            {
              // In the order of the walkthrough: the flow, then the three moments above, then what else was weighed.
              label: "Case study",
              items: [
                { id: "flow", label: "Flow", icon: "share", href: VIEW_PATH.flow },
                { id: "nurse", label: "Nurse app", icon: "phone", href: VIEW_PATH.nurse },
                { id: "alternatives", label: "Alternatives", icon: "grid", href: VIEW_PATH.alternatives },
                { id: "assumptions", label: "Assumptions", icon: "help", href: VIEW_PATH.assumptions },
                { id: "documents", label: "Documents", icon: "book", href: VIEW_PATH.documents },
              ],
            },
          ]}
        />
      }
    >
      <div className="bw-body">
        {!WITH_PANEL.includes(flow.view) ? (
          <div className="bw-embed" data-view={flow.view} onClickCapture={keepInside}>
            <EmbeddedPage view={flow.view} doc={flow.doc} />
          </div>
        ) : (
        <div className="bw-main">
          {flow.view === "incidents" ? (
            <Incidents
              rows={incidents}
              selected={flow.profile}
              onOpen={(id) => setFlow((f) => ({ ...f, step: "incident", activeFollowUp: undefined, profile: id, ...(id === "feb-01" ? { seen: true } : {}) }))}
              canReport={!flow.reported && !flow.outcome && !flow.asked && flow.followUps.length === 0}
              onReport={() => setFlow((f) => f.reported || f.outcome || f.asked || f.followUps.length ? f : ({ ...f, view: "roster", activeFollowUp: undefined, step: "report" }))}
            />
          ) : (
          <div className="bw-month">
          <header className="bw-head">
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--dna-space-3xs)" }}>
              <span className="font-text text-label-sm text-fg-muted">
                {dayLabel(GAP.date)} 2027 · {clockOf(flow.step, flow.outcome, flow)}
              </span>
              <h1 className="font-heading text-heading-lg text-fg-default" style={{ margin: 0 }}>
                February 2027
              </h1>
            </div>
            <span className="font-text text-label-sm text-fg-muted">
              Plan version {version} · {version === 1 ? "published 20 Jan" : `applied ${clockOf("applied")}`}
            </span>
          </header>
          <MonthStrip now={now} published={published} lit={lit} onToggle={toggleLit} />
          <Filters counts={counts} on={filters} onToggle={toggleFilter} onClear={() => setFilters(new Set())} />
          <div className="bw-roster" ref={rosterRef}>
            <Roster
              plan={plan}
              today={GAP.date}
              gaps={gaps}
              covers={covers}
              waiting={waiting}
              selected={selected}
              onSelect={onSelect}
              lit={lit}
              shifts={shifts}
              filters={filters}
              staffingOpen={staffingOpen}
              onStaffingOpen={setStaffingOpen}
              focusDay={preview ? undefined : focusDay}
              onFocusDay={setFocusDay}
              preview={preview}
            />
          </div>
          </div>
          )}
        </div>
        )}
        {WITH_PANEL.includes(flow.view) && (
          <div className="bw-panel">
            {activeFollowUp && followUpGap ? (
              <FollowUpPanel decision={activeFollowUp} gap={followUpGap} plan={plan} nextVersion={version + 1} onAction={actOnFollowUp} onClose={() => setFlow(f => ({ ...f, activeFollowUp: undefined, step: "overview", view: "roster" }))} />
            ) : <Panel incidents={incidents} flow={flow} setFlow={setFlow} incidentPlan={incidentPlan} plan={plan} onManageGap={manageGap} />}
          </div>
        )}
      </div>
    </AppShell>
    </div>
    </IconStyle>
  )
}

/** The demo's clock moves with the flow, as the morning would. */
export function clockOf(step: Step, outcome?: Flow["outcome"], flow?: Pick<Flow, "asked" | "answer">): string {
  if (step === "overview" && outcome) return outcome === "covered" ? "09:06" : "08:16"
  if ((step === "overview" || step === "incident") && flow?.answer === "yes") return "09:04"
  if ((step === "overview" || step === "incident") && flow?.asked) return "08:21"
  return { overview: "06:40", report: "06:40", impact: "06:42", options: "08:15", ask: "08:18", waiting: "08:20", recheck: "09:04", applied: "09:05", cover: "09:10", incident: "06:45" }[step]
}

function daysBetween(start: IsoDate, end: IsoDate): IsoDate[] {
  const out: IsoDate[] = []
  for (let d = new Date(`${start}T12:00:00Z`); d.toISOString().slice(0, 10) <= end; d.setUTCDate(d.getUTCDate() + 1))
    out.push(d.toISOString().slice(0, 10) as IsoDate)
  return out
}

/** The site's own pages, opened inside the app. */
function EmbeddedPage({ view, doc }: { view: View; doc: string | undefined }) {
  const find = (slug: string) => documents.find((d) => d.slug === slug)
  if (view === "staff") return <Nurses />
  if (view === "flow") return <Canvas />
  if (view === "alternatives") return <Alternatives />
  if (view === "assumptions") return <Documents key={view} document={find(view)!} />
  const open = doc ? find(doc) : undefined
  return open ? <Documents key={open.slug} document={open} /> : <Index />
}
