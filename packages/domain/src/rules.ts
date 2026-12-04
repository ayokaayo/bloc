import { interval, isWeekend, weekendsOf, weeksOf } from "./calendar.ts"
import { CONTRACTS, MAX_CONSECUTIVE_NIGHTS, MIN_REST_HOURS, MONTHLY_HOURS_TOLERANCE, monthlyHoursTarget, WEEKLY_REST_HOURS } from "./contracts.ts"
import { agencyNurse, allStaff } from "./ward.ts"
import { SHIFTS, type Assignment, type CheckResult, type IsoDate, type Plan, type Shift, type StaffMember, type Violation, type Ward } from "./types.ts"

/** Finds anyone the plan may name: ward staff, the float pool, or an agency nurse. */
export function staffLookup(ward: Ward): (id: string) => StaffMember {
  const byId = new Map(allStaff(ward).map((s) => [s.id, s]))
  return (id) => {
    const s = byId.get(id)
    if (s) return s
    if (id.startsWith("agency-")) return agencyNurse(Number(id.slice(7)))
    throw new Error(`Unknown staff ${id}`)
  }
}

/** The minimum for a shift on a day, after any demand change. */
export function minimumFor(ward: Ward, plan: Plan, date: IsoDate, shift: Shift): number {
  return plan.demand.find((d) => d.date === date && d.shift === shift)?.minimum ?? ward.minimums[shift]
}

/** Counts towards minimums: ward nurses, float and agency nurses. Students never count. */
export function counts(s: StaffMember): boolean {
  return s.role !== "student"
}

/** Can supervise a new graduate: an experienced ward or float nurse. Agency nurses do not know the ward. */
function isSenior(s: StaffMember): boolean {
  return (s.role === "nurse" && !s.flags.newGrad) || s.role === "float"
}

export function hoursOf(plan: Plan, staffId: string): number {
  return plan.assignments.filter((a) => a.staffId === staffId).length * 8
}

/** Checks a plan against every hard and soft rule. */
export function checkPlan(ward: Ward, plan: Plan): CheckResult {
  const staff = staffLookup(ward)
  const dayIndex = new Map(plan.days.map((d, i) => [d, i]))
  const absent = new Set(plan.absences.map((a) => `${a.staffId}|${a.date}`))
  const hard: Violation[] = []
  const soft: Violation[] = []
  const add = (v: Violation) => (v.severity === "hard" ? hard : soft).push(v)

  const byStaff = new Map<string, Assignment[]>()
  for (const a of plan.assignments) {
    if (!dayIndex.has(a.date)) continue
    const list = byStaff.get(a.staffId) ?? []
    list.push(a)
    byStaff.set(a.staffId, list)
  }

  for (const [id, list] of byStaff) {
    const s = staff(id)
    const name = s.name
    const sorted = [...list].sort((a, b) => (dayIndex.get(a.date) ?? 0) - (dayIndex.get(b.date) ?? 0) || SHIFTS.indexOf(a.shift) - SHIFTS.indexOf(b.shift))
    const contract = CONTRACTS[s.contract]

    // One shift a day, availability, pregnancy, contract pattern, requests.
    const perDay = new Map<IsoDate, number>()
    const floatOff = new Set(ward.floatUnavailable[id] ?? [])
    for (const a of sorted) {
      perDay.set(a.date, (perDay.get(a.date) ?? 0) + 1)
      if (perDay.get(a.date) === 2) add({ rule: "one-shift-per-day", severity: "hard", staffId: id, date: a.date, message: `${name} has two shifts on ${a.date}.` })
      if (absent.has(`${id}|${a.date}`)) add({ rule: "unavailable", severity: "hard", staffId: id, date: a.date, shift: a.shift, message: `${name} is absent on ${a.date}.` })
      if (floatOff.has(a.date)) add({ rule: "unavailable", severity: "hard", staffId: id, date: a.date, shift: a.shift, message: `${name} is working in another ward on ${a.date}.` })
      if (a.shift === "N" && s.flags.pregnant) add({ rule: "pregnant-no-nights", severity: "hard", staffId: id, date: a.date, shift: a.shift, message: `${name} is pregnant and cannot work nights.` })
      if (s.role === "nurse" && !contract.pattern.includes(a.shift))
        add({ rule: "outside-pattern", severity: "soft", staffId: id, date: a.date, shift: a.shift, message: `${name} works ${a.shift} on ${a.date}, outside their ${contract.label.toLowerCase()} pattern.` })
      if (s.preferences.daysOff.includes(a.date)) add({ rule: "request-ignored", severity: "soft", staffId: id, date: a.date, shift: a.shift, message: `${name} asked for ${a.date} off.` })
      if (s.role === "float") add({ rule: "external-cost", severity: "soft", staffId: id, date: a.date, shift: a.shift, message: `${name} is borrowed from the float pool on ${a.date}.` })
      if (s.role === "agency") add({ rule: "external-cost", severity: "soft", staffId: id, date: a.date, shift: a.shift, message: `An agency nurse is booked for ${a.shift} on ${a.date}.` })
    }

    if (s.role === "student") continue

    // 12h rest between shifts.
    const times = sorted.map((a) => ({ a, ...interval(dayIndex.get(a.date) ?? 0, a.shift) }))
    for (let i = 1; i < times.length; i++) {
      const prev = times[i - 1]
      const cur = times[i]
      if (!prev || !cur || prev.a.date === cur.a.date) continue
      const rest = cur.start - prev.end
      if (rest < MIN_REST_HOURS)
        add({ rule: "rest-12h", severity: "hard", staffId: id, date: cur.a.date, shift: cur.a.shift, message: `${name} gets ${rest}h rest before ${cur.a.shift} on ${cur.a.date}, under ${MIN_REST_HOURS}h.` })
    }

    // Nights in a row.
    let run = 0
    let lastNight = -2
    for (const a of sorted) {
      if (a.shift !== "N") continue
      const i = dayIndex.get(a.date) ?? 0
      run = i === lastNight + 1 ? run + 1 : 1
      lastNight = i
      if (run === MAX_CONSECUTIVE_NIGHTS + 1)
        add({ rule: "consecutive-nights", severity: "hard", staffId: id, date: a.date, shift: "N", message: `${name} works more than ${MAX_CONSECUTIVE_NIGHTS} nights in a row up to ${a.date}.` })
    }

    if (s.role !== "nurse") continue

    // 36h uninterrupted weekly rest, in each Monday-to-Sunday week wholly inside the month.
    // A rest counts for a week when at least 36h of it falls inside that week. The month's edges count as worked, which is conservative.
    const gaps: { start: number; end: number }[] = []
    let cursor = 0
    for (const t of times) {
      gaps.push({ start: cursor, end: t.start })
      cursor = Math.max(cursor, t.end)
    }
    gaps.push({ start: cursor, end: plan.days.length * 24 })
    for (const week of weeksOf(plan.days)) {
      if (week.length < 7) continue
      const ws = (week[0] ?? 0) * 24
      const we = ws + 7 * 24
      const rested = gaps.some((g) => Math.min(g.end, we) - Math.max(g.start, ws) >= WEEKLY_REST_HOURS)
      if (!rested) {
        const date = plan.days[week[0] ?? 0]
        add({ rule: "weekly-rest-36h", severity: "hard", staffId: id, ...(date ? { date } : {}), message: `${name} has no ${WEEKLY_REST_HOURS}h break in the week of ${date}.` })
      }
    }

    // Annual hours, paced monthly.
    const target = monthlyHoursTarget(contract)
    if (target !== undefined) {
      const hours = sorted.length * 8
      if (hours > target + MONTHLY_HOURS_TOLERANCE)
        add({ rule: "annual-hours", severity: "hard", staffId: id, message: `${name} is planned ${hours}h this month, over the ${Math.round(target)}h share of their annual hours by more than ${MONTHLY_HOURS_TOLERANCE}h.` })
      else if (hours > target)
        add({ rule: "hours-over-target", severity: "soft", staffId: id, message: `${name} is planned ${hours}h, ${Math.round(hours - target)}h over this month's share of their annual hours.` })
    }

    // Fair weekends: about 1 in 2 off, unless the nurse volunteers for more.
    if (!s.flags.weekendVolunteer) {
      const weekends = weekendsOf(plan.days)
      const worked = weekends.filter(([sat, sun]) => sorted.some((a) => a.date === plan.days[sat] || a.date === plan.days[sun])).length
      const fair = Math.ceil(weekends.length / 2)
      if (worked > fair) add({ rule: "weekend-fairness", severity: "soft", staffId: id, message: `${name} works ${worked} of ${weekends.length} weekends, more than ${fair}.` })
    }
  }

  // Coverage and supervision, per day and shift.
  const coverage: CheckResult["coverage"] = []
  for (const date of plan.days) {
    for (const shift of SHIFTS) {
      const on = plan.assignments.filter((a) => a.date === date && a.shift === shift && !absent.has(`${a.staffId}|${date}`)).map((a) => staff(a.staffId))
      const staffed = on.filter(counts).length
      const minimum = minimumFor(ward, plan, date, shift)
      coverage.push({ date, shift, staffed, minimum })
      if (staffed < minimum)
        add({ rule: "below-minimum", severity: "hard", date, shift, message: `${shift} on ${date} has ${staffed} of ${minimum} nurses${isWeekend(date) ? " (weekend)" : ""}.` })
      for (const grad of on.filter((s) => s.flags.newGrad)) {
        if (!on.some(isSenior)) add({ rule: "new-grad-unsupervised", severity: "hard", staffId: grad.id, date, shift, message: `${grad.name} is a new graduate with no senior nurse on ${shift} on ${date}.` })
      }
    }
  }

  return { hard, soft, coverage }
}

/** The gaps a plan leaves: shifts below their minimum. */
export function gapsOf(ward: Ward, plan: Plan): { date: IsoDate; shift: Shift; missing: number }[] {
  return checkPlan(ward, plan)
    .coverage.filter((c) => c.staffed < c.minimum)
    .map((c) => ({ date: c.date, shift: c.shift, missing: c.minimum - c.staffed }))
}

const keyOf = (v: Violation) => `${v.rule}|${v.staffId ?? ""}|${v.date ?? ""}|${v.shift ?? ""}`

/** What changed between two checks: the violations a change added, and the ones it resolved. */
export function compareChecks(before: CheckResult, after: CheckResult): { added: Violation[]; resolved: Violation[] } {
  const was = new Set([...before.hard, ...before.soft].map(keyOf))
  const now = new Set([...after.hard, ...after.soft].map(keyOf))
  return {
    added: [...after.hard, ...after.soft].filter((v) => !was.has(keyOf(v))),
    resolved: [...before.hard, ...before.soft].filter((v) => !now.has(keyOf(v))),
  }
}
