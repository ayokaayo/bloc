import {
  basePlan,
  CONTRACTS,
  LANGUAGES,
  staffStatus,
  ward,
  weekday,
  type Moment,
  type StaffMember,
  type StaffStatus,
} from "@bloc/domain"
import { DatePicker, Drawer, Link, List, ListItem, PageHeader, Select, Stack, Table, type TableProps } from "@dna/web"
import { useMemo, useState } from "react"

type Columns = TableProps["columns"]
type Cell = TableProps["rows"][number]["cells"][string]

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`
const when = (m: Moment) => `${DAY[weekday(m.date)]} ${Number(m.date.slice(8))}, ${hh(m.hour)}`

/**
 * The columns, in order. Each has a DNA icon, which doubles as the platform's icon for that idea.
 * To add one: a column here and its cell in cellsOf. DNA's Table holds 8 at most.
 */
const COLUMNS = [
  { id: "nurse", header: "Nurse", icon: "user", kind: "person", isRowHeader: true, allowsSorting: true, width: "fill" },
  { id: "role", header: "Role", icon: "graduation-cap", kind: "badge" },
  { id: "pattern", header: "Shifts", icon: "sun", kind: "badge" },
  { id: "restrictions", header: "Restrictions", icon: "shield", kind: "badge", isSecondary: true },
  { id: "rest", header: "Rest", icon: "hourglass", kind: "badge" },
  { id: "hours", header: "Annual hours", icon: "clock", kind: "badge", isSecondary: true },
  { id: "extra", header: "Extra shifts", icon: "plus", kind: "number", allowsSorting: true, isSecondary: true },
  { id: "weekends", header: "Weekends", icon: "calendar", isSecondary: true },
] satisfies Columns

const homeUnit = (s: StaffMember) => (s.role === "float" ? "Float pool" : "This ward")

/** The role badge carries the home unit as its icon: a house for this ward, people for the float pool. */
function role(s: StaffMember): Cell {
  if (s.role === "float") return { label: "Float pool", tone: "accent", icon: "users" }
  if (s.role === "student") return { label: "Student", icon: "home" }
  if (s.flags.newGrad) return { label: "New graduate", tone: "info", icon: "home" }
  return { label: "Senior", icon: "home" }
}

function pattern(s: StaffMember): Cell {
  const p = CONTRACTS[s.contract].pattern
  if (p.length === 1 && p[0] === "N") return { label: "Nights", icon: "moon" }
  if (p.includes("N")) return { label: "Any shift", icon: "clock" }
  return { label: "Mornings, afternoons", icon: "sun" }
}

function rest(s: StaffMember, st: StaffStatus, date: string): Cell {
  const r = st.rest
  if (r.state !== "on-shift" && (ward.floatUnavailable[s.id] ?? []).includes(date)) return { label: "In another ward" }
  if (r.state === "absent") return { label: "Absent", tone: "danger" }
  if (r.state === "on-shift") return { label: `On shift ${r.shift}`, tone: "accent" }
  if (r.state === "resting") return { label: `Resting until ${when(r.until)}`, tone: "warning" }
  return { label: r.next ? `Free, next ${DAY[weekday(r.next.date)]} ${Number(r.next.date.slice(8))} ${r.next.shift}` : "Free", tone: "success" }
}

function cellsOf(s: StaffMember, st: StaffStatus, date: string): Record<string, Cell> {
  const cells: Record<string, Cell> = {
    nurse: { kind: "person", label: s.name, description: homeUnit(s) },
    role: role(s),
    pattern: pattern(s),
    rest: rest(s, st, date),
    extra: st.extraShifts,
    weekends: `${st.weekendsWorked} of ${st.weekendsSoFar}`,
  }
  if (s.flags.pregnant) cells.restrictions = { label: "No nights", tone: "warning", icon: "baby" }
  else if (s.flags.weekendVolunteer) cells.restrictions = { label: "Extra weekends", icon: "heart" }
  if (st.annualHours !== undefined && st.hoursDue !== undefined)
    cells.hours = { label: `${st.hoursToDate} of ${st.hoursDue} h due`, tone: st.hoursToDate > st.hoursDue + 8 ? "warning" : "neutral" }
  return cells
}

const HOURS = [8, 16, 23]

export function Nurses() {
  const [date, setDate] = useState("2027-01-12")
  const [hour, setHour] = useState(8)
  const [open, setOpen] = useState<string | null>(null)
  const people = useMemo(() => [...ward.staff, ...ward.floatPool], [])
  const rows = useMemo(
    () => people.map((s) => ({ id: s.id, cells: cellsOf(s, staffStatus(basePlan, s, { date, hour }), date) })),
    [people, date, hour],
  )
  const selected = people.find((s) => s.id === open)

  return (
    <Stack padding="lg" gap="lg">
      <PageHeader
        title="Nurses"
        description={`${ward.name}, ${ward.beds} beds. The January 2027 plan, as it stands at a moment you pick. Select a row for details.`}
      />
      <Stack direction="row" gap="md" align="end" wrap>
        <DatePicker label="Date" value={date} minValue={basePlan.days[0] ?? date} maxValue={basePlan.days.at(-1) ?? date} onChange={(v) => typeof v === "string" && setDate(v)} />
        <Select label="Time" options={HOURS.map((h) => ({ value: String(h), label: hh(h) }))} defaultValue={String(hour)} onChange={(v) => setHour(Number(v))} />
        <Link label="Back to the canvas" href="/" />
      </Stack>
      <Table label="Nurses" columns={COLUMNS} rows={rows} density="compact" defaultSort={{ column: "nurse" }} onRowAction={setOpen} />
      {selected && (
        <Drawer mode="overlay" isOpen title={selected.name} description={[role(selected), pattern(selected)].map((c) => (c && typeof c === "object" && "label" in c ? c.label : "")).join(", ")} onClose={() => setOpen(null)}>
          <List label="Profile" boxed={false}>
            <ListItem icon="briefcase" title="Experience" meta={selected.profile.yearsExperience === 0 ? "Under a year" : `${selected.profile.yearsExperience} years`} />
            <ListItem icon="globe" title="Languages" description={selected.profile.languages.map((l) => LANGUAGES[l]).join(", ")} />
            <ListItem icon="hand" title="Open to extra shifts" meta={selected.preferences.openToExtraShifts ? "Yes" : "No"} />
            <ListItem icon="home" title="Home unit" meta={selected.role === "float" ? "Float pool" : ward.name.split(",")[0] ?? ward.name} />
          </List>
        </Drawer>
      )}
    </Stack>
  )
}
