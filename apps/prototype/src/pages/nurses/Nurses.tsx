import {
  basePlan,
  CONTRACTS,
  history,
  LANGUAGES,
  leaveStatus,
  staffStatus,
  type LeaveStatus,
  ward,
  weekday,
  type AgencyTerms,
  type Moment,
  type StaffMember,
  type StaffStatus,
} from "@bloc/domain"
import { DatePicker, Drawer, Image, List, ListItem, PageHeader, Section, Select, Stack, Surface, Table, Tabs, Text, type TableProps } from "@dna/web"
import { useMemo, useState } from "react"
import manifest from "../../../public/portraits/manifest.json"

type Columns = TableProps["columns"]
type Cell = TableProps["rows"][number]["cells"][string]

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`
const when = (m: Moment) => `${DAY[weekday(m.date)]} ${Number(m.date.slice(8))}, ${hh(m.hour)}`
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
/** The plan's month, short, such as Feb. */
const MONTH = MONTHS[Number(basePlan.month.slice(5)) - 1] ?? ""

/**
 * The columns, in order. Each has a DNA icon, which doubles as the platform's icon for that idea.
 * To add one: a column here and its cell in cellsOf. DNA's Table holds 8 at most.
 */
const COLUMNS = [
  { id: "nurse", header: "Staff member", icon: "user", kind: "person", isRowHeader: true, allowsSorting: true },
  { id: "role", header: "Role", icon: "graduation-cap", kind: "badge" },
  { id: "availability", header: "Availability", icon: "sun", kind: "badge" },
  { id: "rest", header: "Rest", icon: "hourglass", kind: "badge" },
  { id: "hours", header: `Hours (${MONTH})`, icon: "clock", kind: "badge", isSecondary: true },
  { id: "extra", header: "Extra shifts", icon: "plus", kind: "badge", isSecondary: true },
  { id: "weekends", header: `Weekends (${MONTH})`, icon: "calendar", isSecondary: true },
] satisfies Columns

/**
 * The Agency view: the agency's terms in place of hours, extra shifts and weekends, which only mean something
 * for the ward's own staff.
 */
const AGENCY_COLUMNS = [
  { id: "nurse", header: "Staff member", icon: "user", kind: "person", isRowHeader: true, allowsSorting: true },
  { id: "rest", header: "On this date", icon: "calendar", kind: "badge" },
  { id: "availability", header: "Shifts", icon: "sun", kind: "badge" },
  { id: "ward", header: "Shifts here (12 mo)", icon: "home", kind: "badge" },
  { id: "confirms", header: "Confirms in", icon: "hourglass", kind: "badge", isSecondary: true },
  { id: "rate", header: "Rate", icon: "briefcase", kind: "badge", isSecondary: true },
] satisfies Columns

/** A Now request waits 15 minutes; someone who usually takes longer is unlikely to answer in time. */
const NOW_MINUTES = 15
const knowsWard = (n: number): Cell => (n === 0 ? { label: "Never worked here", tone: "warning" } : { label: `${n} shift${n === 1 ? "" : "s"}`, ...(n >= 10 ? { tone: "success" as const } : {}) })
const confirms = (m: number): Cell => ({ label: `~${m} min`, ...(m > NOW_MINUTES ? { tone: "warning" as const } : {}) })

/** Portraits exist for the ward, the students and the first 6 agency nurses (public/portraits/manifest.json); the rest show initials. */
const PORTRAITS = new Set(manifest.portraits.map((p) => p.id))
const hasPortrait = (id: string) => PORTRAITS.has(id)

/** The line under the name: ward staff by their specialty, agency nurses by theirs plus "Agency", so the two never blur. */
const subtitle = (s: StaffMember) =>
  s.role === "agency" ? `${s.profile.specialty} Nurse • Agency` : s.role === "student" ? "Nursing Student" : `${s.profile.specialty} Nurse`

/** Agency nurses' badge is accent-toned with a globe, so they stand apart even in the All view. */
function role(s: StaffMember): Cell {
  if (s.role === "agency") return { label: "Agency", tone: "accent", icon: "globe" }
  if (s.role === "student") return { label: "Student, not counted" }
  if (s.flags.newGrad) return { label: "New graduate", tone: "info" }
  return { label: "Senior" }
}

/**
 * Which shifts someone can take, in one badge: the pattern's icon and word, then the one constraint that
 * narrows it. Warning tone marks a hard limit on cover; a new graduate's limit is in their role.
 */
const LEAVE = {
  sick: { word: "sick", icon: "alert-circle" },
  maternity: { word: "maternity", icon: "baby" },
  vacation: { word: "vacation", icon: "map-pin" },
} as const
const dayMonth = (d: string) => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]}`

function availability(s: StaffMember, leave?: LeaveStatus): Cell {
  if (s.agency) return s.agency.nights ? { label: "Any shift", icon: "clock" } : { label: "Days only", icon: "sun", tone: "warning" }
  if (leave?.current) {
    const l = LEAVE[leave.current.kind]
    return { label: `On leave, ${l.word} to ${dayMonth(leave.current.until)}`, icon: l.icon, tone: "warning" }
  }
  const p = CONTRACTS[s.contract].pattern
  const nights = p.length === 1 && p[0] === "N"
  const base = nights ? "Nights" : p.includes("N") ? "Any shift" : "Days"
  const icon = nights ? "moon" : p.includes("N") ? "clock" : "sun"
  // The restriction, never its reason: occupational health tells the ward what someone cannot work, not why.
  if (s.flags.restriction === "mornings-only") return { label: "Mornings only", icon: "sun", tone: "warning" }
  if (s.flags.restriction === "no-nights") return { label: `${base}, never nights`, icon, tone: "warning" }
  if (s.flags.weekendVolunteer) return { label: `${base}, extra weekends`, icon: "heart" }
  return { label: base, icon }
}

function rest(s: StaffMember, st: StaffStatus, date: string): Cell {
  const r = st.rest
  if (r.state !== "on-shift" && (ward.agencyBooked[s.id] ?? []).includes(date)) return { label: "Booked elsewhere" }
  if (s.agency && r.state !== "on-shift") return { label: "Free", tone: "success" }
  if (r.state === "absent") return "—"
  if (r.state === "on-shift") return { label: `On shift ${r.shift}`, tone: "accent" }
  if (r.state === "resting") return { label: `Resting until ${when(r.until)}`, tone: "warning" }
  return { label: r.next ? `Free, next ${DAY[weekday(r.next.date)]} ${Number(r.next.date.slice(8))} ${r.next.shift}` : "Free", tone: "success" }
}

/** Shifts beyond the published plan, taken to cover incidents. Three or more in a month is a lot. */
const EXTRA_WARNING = 3
function extra(st: StaffStatus): Cell {
  if (st.extraShifts === 0) return "—"
  return { label: `+${st.extraShifts} shift${st.extraShifts === 1 ? "" : "s"}`, tone: st.extraShifts >= EXTRA_WARNING ? "warning" : "neutral" }
}

/**
 * One marker per weekend of the month: ● working, ○ off. The bar splits weekends already past from those
 * still to come. Then how many the plan has them working.
 */
function weekends(st: StaffStatus): string {
  const mark = (w: StaffStatus["weekends"][number]) => (w.working ? "●" : "○")
  const past = st.weekends.filter((w) => w.past).map(mark).join("")
  const coming = st.weekends.filter((w) => !w.past).map(mark).join("")
  const working = st.weekends.filter((w) => w.working).length
  return `${past}${past && coming ? "│" : ""}${coming}  ${working} of ${st.weekends.length}`
}

function cellsOf(s: StaffMember, st: StaffStatus, date: string, leave: LeaveStatus): Record<string, Cell> {
  const cells: Record<string, Cell> = {
    nurse: { kind: "person", label: s.name, description: subtitle(s), ...(hasPortrait(s.id) ? { src: `/portraits/${s.id}.jpg` } : {}) },
    role: role(s),
    availability: availability(s, leave),
    rest: rest(s, st, date),
  }
  if (s.agency) {
    cells.ward = knowsWard(s.agency.shiftsOnWard)
    cells.confirms = confirms(s.agency.confirmsInMinutes)
    cells.rate = { label: `€${s.agency.hourlyRate}/h` }
    return cells
  }
  cells.extra = extra(st)
  // The weekend rotation is the ward's: it means nothing for agency nurses or students.
  if (s.role === "nurse") cells.weekends = weekends(st)
  if (st.annualHours !== undefined && st.hoursDue !== undefined)
    cells.hours = { label: `${st.hoursToDate} of ${st.hoursDue} h`, tone: st.hoursToDate > st.hoursDue + 8 && !leave.current ? "warning" : "neutral" }
  return cells
}

const HOURS = [8, 16, 23]

type Group = "all" | "ward" | "agency"
const GROUPS: { id: Group; label: string; icon: "users" | "home" | "globe"; count: number }[] = [
  { id: "all", label: "All", icon: "users", count: ward.staff.length + ward.agency.length },
  { id: "ward", label: "Ward", icon: "home", count: ward.staff.length },
  { id: "agency", label: "Agency", icon: "globe", count: ward.agency.length },
]

export function Nurses() {
  const [date, setDate] = useState(basePlan.days[0] ?? "")
  const [hour, setHour] = useState(8)
  const [open, setOpen] = useState<string | null>(null)
  const [group, setGroup] = useState<Group>("all")
  const everyone = useMemo(() => [...ward.staff, ...ward.agency], [])
  const people = useMemo(() => everyone.filter((s) => group === "all" || (group === "agency") === (s.role === "agency")), [everyone, group])
  const columns = group === "agency" ? AGENCY_COLUMNS : COLUMNS
  // The Table takes only cells that belong to its columns, so each view keeps its own.
  const ids = new Set<string>(columns.map((c) => c.id))
  const rows = useMemo(
    () => people.map((s) => ({
      id: s.id,
      cells: Object.fromEntries(Object.entries(cellsOf(s, staffStatus(basePlan, s, { date, hour }, history), date, leaveStatus(basePlan, s, date))).filter(([k]) => ids.has(k))),
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [people, date, hour, group],
  )
  const selected = everyone.find((s) => s.id === open)

  return (
    <main style={{ paddingBottom: "calc(var(--dna-space-3xl) * 2)" }}>
      <Stack padding="lg" gap="lg">
        <PageHeader
          back={{ label: "Project overview", href: "/index" }}
          title="Staff Sheet"
          description={`${everyone.length} people · ${ward.name}. Profiles, availability and workload. Select a person for details.`}
        />
        <Surface border padding="md" background="sunken">
          <Stack gap="sm">
            <Stack direction="row" gap="sm" align="baseline" wrap>
              <Text style="label.md">Roster snapshot</Text>
              <div aria-live="polite" aria-atomic="true"><Text style="body.md">{dayMonth(date)} {date.slice(0, 4)} · {hh(hour)}</Text></div>
            </Stack>
            <Text style="body.sm" color="muted">Rest, leave and hours are shown for this moment in the {MONTH} demo roster.</Text>
            <details>
              <summary className="font-text text-label-md text-fg-default" style={{ cursor: "pointer" }}>Change snapshot</summary>
              <div style={{ marginTop: "var(--dna-space-md)" }}>
                <Stack gap="sm">
                  <Stack direction="row" gap="md" align="end" wrap>
                    <DatePicker label="Snapshot date" value={date} minValue={basePlan.days[0] ?? date} maxValue={basePlan.days.at(-1) ?? date} onChange={(v) => typeof v === "string" && setDate(v)} />
                    <Select label="Snapshot time" options={HOURS.map((h) => ({ value: String(h), label: hh(h) }))} defaultValue={String(hour)} onChange={(v) => setHour(Number(v))} />
                  </Stack>
                  <Text style="body.sm" color="muted">Changing the snapshot recalculates the table and profile status. It does not edit the roster.</Text>
                </Stack>
              </div>
            </details>
          </Stack>
        </Surface>
        <Tabs label="Show" tabs={GROUPS} defaultValue={group} onChange={(id) => setGroup(id as Group)} />
        <Table key={group} label="Staff Sheet" columns={columns} rows={rows} density="regular" defaultSort={{ column: "nurse" }} onRowAction={setOpen} />
        <Text style="body.sm" color="muted">Mock roster · Portraits are AI-generated illustrations of fictional staff.</Text>
        {selected && <Details person={selected} at={{ date, hour }} onClose={() => setOpen(null)} />}
      </Stack>
    </main>
  )
}

const textOf = (c: Cell | undefined): string => (c === undefined ? "" : typeof c === "object" ? c.label : String(c))

/**
 * Everything about one person in one place: the table's columns first, each with a line on what it means,
 * then their profile.
 */
function Details({ person, at, onClose }: { person: StaffMember; at: Moment; onClose: () => void }) {
  const st = staffStatus(basePlan, person, at, history)
  const leave = leaveStatus(basePlan, person, at.date)
  const cells = cellsOf(person, st, at.date, leave)
  const isNurse = person.role === "nurse"
  const nights = CONTRACTS[person.contract].pattern.join("") === "N"
  return (
    <Drawer mode="overlay" size="lg" isOpen title={person.name} description={subtitle(person)} onClose={onClose}>
      <Stack gap="lg">
        <Stack direction="row" align="center" gap="lg" wrap>
          {hasPortrait(person.id) && (
            <div style={{ width: "calc(var(--dna-size-dialog-sm) / 2)", flexShrink: 0 }}>
              <Image src={`/portraits/${person.id}.jpg`} alt={`Fictional portrait of ${person.name}`} aspectRatio="square" />
            </div>
          )}
          <Stack gap="xs">
            <Text style="heading.sm">{textOf(role(person))}</Text>
            <Text style="body.sm" color="muted">{person.profile.languages.map(l => LANGUAGES[l]).join(" · ")}</Text>
            <Text style="body.sm">{person.profile.yearsExperience === 0 ? "Beginning their nursing career" : `${person.profile.yearsExperience} years of nursing experience`}</Text>
            {hasPortrait(person.id) && <Text style="label.sm" color="muted">Fictional portrait</Text>}
          </Stack>
        </Stack>
        {person.agency && <AgencyDetails person={person} terms={person.agency} cells={cells} at={at} />}
        {!person.agency && <Section title={`At snapshot: ${dayMonth(at.date)} ${at.date.slice(0, 4)}, ${hh(at.hour)}`} level={3}>
          <List label="At selected time" boxed={false}>
            {leave.current && <ListItem icon={LEAVE[leave.current.kind].icon} title={textOf(cells.availability)} description="Leave: away from the ward, so not available for cover." />}
            {!leave.current && <ListItem icon="hourglass" title={textOf(cells.rest)} description="Rest: 12 h must pass between two shifts." />}
            {st.hoursDue !== undefined && (
              <ListItem
                icon="clock"
                title={`${st.hoursToDate} of ${st.hoursDue} h`}
                description={`Hours (${MONTH}): worked so far this month vs expected by now, less leave.`}
              />
            )}
            <ListItem
              icon="plus"
              title={st.extraShifts === 0 ? "No extra shifts this month" : textOf(cells.extra)}
              description="Extra shifts: cover taken beyond the plan this month. 3 or more stands out."
            />
            {isNurse && (
              <ListItem
                icon="calendar"
                title={`${textOf(cells.weekends).split("  ")[0]}  Working ${st.weekends.filter((w) => w.working).length} of ${st.weekends.length} weekends`}
                description="Weekends: ● working, ○ off, │ marks today. Aim: 1 in 2 off."
              />
            )}
          </List>
        </Section>}
        {isNurse && (
          <Section title="2027" level={3}>
            <List label="2027" boxed={false}>
              {st.annualHours !== undefined && (
                <ListItem
                  icon="clock"
                  title={`${st.hoursYearToDate} of ${st.annualHours.toLocaleString("en")} h, ${(st.annualHours - st.hoursYearToDate).toLocaleString("en")} h to go`}
                  description="Annual hours: the year's contract hours, set by the collective agreement."
                />
              )}
              <ListItem
                icon="map-pin"
                title={`${leave.vacation.remaining} of ${leave.vacation.entitlement} vacation days left to book`}
                description={`Vacation: ${leave.vacation.taken} taken, ${leave.vacation.booked} booked ahead.`}
              />
            </List>
          </Section>
        )}
        {!person.agency && <Section title="Role and availability" level={3}>
          <List label="Role and availability" boxed={false}>
            <ListItem icon="graduation-cap" title={textOf(cells.role)} description="Role: who counts, and who needs a senior on shift." />
            <ListItem icon={nights ? "moon" : "sun"} title={textOf(availability(person))} description="Availability: shifts they can cover, and hard limits." />
            <ListItem
              icon="home"
              title={person.role === "agency" ? `${person.profile.specialty} nurse, through the agency` : ward.name}
              description="Home unit: this ward, or borrowed from another unit."
            />
          </List>
        </Section>}
        <Section title="Profile" level={3}>
          <List label="Profile" boxed={false}>
            <ListItem icon="briefcase" title={person.profile.yearsExperience === 0 ? "Under a year" : `${person.profile.yearsExperience} years`} description="Experience as a nurse." />
            <ListItem icon="globe" title={person.profile.languages.map((l) => LANGUAGES[l]).join(", ")} description="Languages, for patients and families." />
            {!person.agency && (
              <ListItem
                icon="hand"
                title={person.preferences.openToExtraShifts ? "Open to extra shifts" : "Prefers not to take extra shifts"}
                description="Whether they are happy to be called on a day off."
              />
            )}
          </List>
        </Section>
      </Stack>
    </Drawer>
  )
}

/** An agency nurse: whether they can come, on what terms, and how well they know the ward. */
function AgencyDetails({ person, terms, cells, at }: { person: StaffMember; terms: AgencyTerms; cells: Record<string, Cell>; at: Moment }) {
  return (
    <>
      <Section title={`On ${dayMonth(at.date)} ${at.date.slice(0, 4)}`} level={3}>
        <List label="On this date" boxed={false}>
          <ListItem icon="calendar" title={textOf(cells.rest)} description="Availability: booked by another client, free to ask, or already on a shift here." />
          <ListItem icon={terms.nights ? "clock" : "sun"} title={textOf(cells.availability)} description="Shifts they take. Days-only agency nurses are never offered for a night." />
        </List>
      </Section>
      <Section title="Terms" level={3}>
        <List label="Terms" boxed={false}>
          <ListItem icon="briefcase" title={`€${terms.hourlyRate} an hour, €${terms.hourlyRate * 8} a shift`} description="Rate charged by the agency. Illustrative figures." />
          <ListItem icon="hourglass" title={`Usually confirms in ~${terms.confirmsInMinutes} min`} description={`A Now request waits ${NOW_MINUTES} min, so slower nurses are less likely to answer in time.`} />
          <ListItem icon="shield" title="Needs the manager's approval" description="The manager approves the cost on the spot, when choosing this nurse (H-AGENCY-APPROVAL)." />
          <ListItem icon="alert-circle" title="Cannot be a new graduate's senior" description="They do not know the ward well enough to supervise (H-SENIOR-NEWGRAD)." />
        </List>
      </Section>
      <Section title="This ward" level={3}>
        <List label="This ward" boxed={false}>
          <ListItem icon="home" title={terms.shiftsOnWard === 0 ? "Never worked here" : `${terms.shiftsOnWard} shifts here in the last 12 months`} description="How well they know the ward. Among agency nurses, knowing the ward ranks first." />
          <ListItem icon="globe" title={`${person.profile.specialty} nurse`} description="Their usual field." />
        </List>
      </Section>
    </>
  )
}
