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
import { DatePicker, Drawer, Link, List, ListItem, PageHeader, Select, Stack, Table, Tabs, type TableProps } from "@dna/web"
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
  { id: "availability", header: "Availability", icon: "sun", kind: "badge" },
  { id: "rest", header: "Rest", icon: "hourglass", kind: "badge" },
  { id: "hours", header: "Annual hours", icon: "clock", kind: "badge", isSecondary: true },
  { id: "extra", header: "Extra shifts", icon: "plus", kind: "number", allowsSorting: true, isSecondary: true },
  { id: "weekends", header: "Weekends", icon: "calendar", isSecondary: true },
] satisfies Columns

/** The line under the name: ward staff by their specialty, pool nurses by theirs plus "Pool", so the two never blur. */
const subtitle = (s: StaffMember) =>
  s.role === "float" ? `${s.profile.specialty} Nurse • Pool` : s.role === "student" ? "Nursing Student" : `${s.profile.specialty} Nurse`

/** Pool nurses' badge is accent-toned with the pool's globe, so they stand apart even in the All view. */
function role(s: StaffMember): Cell {
  if (s.role === "float") return { label: "Pool, senior", tone: "accent", icon: "globe" }
  if (s.role === "student") return { label: "Student, not counted" }
  if (s.flags.newGrad) return { label: "New graduate", tone: "info" }
  return { label: "Senior" }
}

/**
 * Which shifts someone can take, in one badge: the pattern's icon and word, then the one constraint that
 * narrows it. Warning tone marks a hard limit on cover; a new graduate's limit is in their role.
 */
function availability(s: StaffMember): Cell {
  const p = CONTRACTS[s.contract].pattern
  const nights = p.length === 1 && p[0] === "N"
  const base = nights ? "Nights" : p.includes("N") ? "Any shift" : "Days"
  const icon = nights ? "moon" : p.includes("N") ? "clock" : "sun"
  if (s.flags.pregnant) return { label: `${base}, never nights`, icon: "baby", tone: "warning" }
  if (s.flags.weekendVolunteer) return { label: `${base}, extra weekends`, icon: "heart" }
  return { label: base, icon }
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
    nurse: { kind: "person", label: s.name, description: subtitle(s) },
    role: role(s),
    availability: availability(s),
    rest: rest(s, st, date),
    extra: st.extraShifts,
  }
  // The weekend rotation is the ward's: it means nothing for pool nurses or students.
  if (s.role === "nurse") cells.weekends = `${st.weekendsWorked} of ${st.weekendsSoFar}`
  if (st.annualHours !== undefined && st.hoursDue !== undefined)
    cells.hours = { label: `${st.hoursToDate} of ${st.hoursDue} h due`, tone: st.hoursToDate > st.hoursDue + 8 ? "warning" : "neutral" }
  return cells
}

const HOURS = [8, 16, 23]

type Group = "all" | "ward" | "pool"
const GROUPS: { id: Group; label: string; icon: "users" | "home" | "globe"; count: number }[] = [
  { id: "all", label: "All", icon: "users", count: ward.staff.length + ward.floatPool.length },
  { id: "ward", label: "Ward", icon: "home", count: ward.staff.length },
  { id: "pool", label: "Pool", icon: "globe", count: ward.floatPool.length },
]

export function Nurses() {
  const [date, setDate] = useState("2027-01-12")
  const [hour, setHour] = useState(8)
  const [open, setOpen] = useState<string | null>(null)
  const [group, setGroup] = useState<Group>("all")
  const everyone = useMemo(() => [...ward.staff, ...ward.floatPool], [])
  const people = useMemo(() => everyone.filter((s) => group === "all" || (group === "pool") === (s.role === "float")), [everyone, group])
  const rows = useMemo(
    () => people.map((s) => ({ id: s.id, cells: cellsOf(s, staffStatus(basePlan, s, { date, hour }), date) })),
    [people, date, hour],
  )
  const selected = everyone.find((s) => s.id === open)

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
      <Tabs label="Show" tabs={GROUPS} defaultValue={group} onChange={(id) => setGroup(id as Group)} />
      <Table label="Nurses" columns={COLUMNS} rows={rows} density="compact" defaultSort={{ column: "nurse" }} onRowAction={setOpen} />
      {selected && (
        <Drawer mode="overlay" isOpen title={selected.name} description={[role(selected), availability(selected)].map((c) => (c && typeof c === "object" && "label" in c ? c.label : "")).join(", ")} onClose={() => setOpen(null)}>
          <List label="Profile" boxed={false}>
            <ListItem icon="briefcase" title="Experience" meta={selected.profile.yearsExperience === 0 ? "Under a year" : `${selected.profile.yearsExperience} years`} />
            <ListItem icon="globe" title="Languages" description={selected.profile.languages.map((l) => LANGUAGES[l]).join(", ")} />
            <ListItem icon="hand" title="Open to extra shifts" meta={selected.preferences.openToExtraShifts ? "Yes" : "No"} />
            <ListItem icon="home" title="Home unit" meta={selected.role === "float" ? `${selected.profile.specialty}, via the float pool` : ward.name.split(",")[0] ?? ward.name} />
          </List>
        </Drawer>
      )}
    </Stack>
  )
}
