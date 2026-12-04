import { describe, expect, it } from "vitest"
import {
  basePlan,
  checkPlan,
  countingNurses,
  figures,
  history,
  incidentLog,
  januaryPlan,
  leaveStatus,
  publishedPlan,
  staffStatus,
  timeline,
  ward,
  weekday,
  type Assignment,
  type Plan,
} from "../src/index.ts"

const person = (id: string) => {
  const s = [...ward.staff, ...ward.agency].find((x) => x.id === id)
  if (!s) throw new Error(id)
  return s
}

/** A copy of February with some assignments added and some removed, to test the checker. */
function edited(add: Assignment[], drop: (a: Assignment) => boolean = () => false): Plan {
  return { ...publishedPlan, assignments: [...publishedPlan.assignments.filter((a) => !drop(a)), ...add] }
}
const rulesBroken = (p: Plan) => new Set(checkPlan(timeline(januaryPlan, p)).map((v) => v.rule))
const worksOn = (id: string, date: string) => publishedPlan.assignments.some((a) => a.staffId === id && a.date === date)

describe("ward", () => {
  it("matches the decided scenario", () => {
    const nurses = countingNurses()
    expect(ward.beds).toBe(32)
    expect(nurses).toHaveLength(30)
    expect(nurses.filter((n) => n.contract === "rotating" && !n.flags.newGrad)).toHaveLength(20)
    expect(nurses.filter((n) => n.flags.restriction === "mornings-only")).toHaveLength(3)
    expect(nurses.filter((n) => n.contract === "night-only")).toHaveLength(8)
    expect(nurses.filter((n) => n.flags.newGrad)).toHaveLength(2)
    expect(ward.staff.filter((s) => s.role === "student")).toHaveLength(2)
    expect(ward.agency).toHaveLength(12)
  })

  it("gives every agency nurse their terms, and only them", () => {
    expect(ward.agency.every((a) => a.agency !== undefined)).toBe(true)
    expect(ward.staff.some((s) => s.agency !== undefined)).toBe(false)
  })

  it("leaves two agency nurses who can work the night of scenario B", () => {
    const free = ward.agency.filter((a) => !(ward.agencyBooked[a.id] ?? []).includes("2027-02-21") && a.agency?.nights)
    expect(free.map((a) => a.id)).toEqual(["f1", "f9"])
  })

  it("has unique ids and names", () => {
    const all = [...ward.staff, ...ward.agency]
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length)
    expect(new Set(all.map((s) => s.name)).size).toBe(all.length)
  })
})

describe("published February plan", () => {
  it("is February 2027 on top of January, and nothing has changed it yet", () => {
    expect(basePlan).toBe(publishedPlan)
    expect(publishedPlan.month).toBe("2027-02")
    expect(publishedPlan.days).toHaveLength(28)
    expect(weekday(publishedPlan.days[0] ?? "")).toBe(0)
    expect(history.map((p) => p.month)).toEqual(["2027-01"])
    expect(publishedPlan.assignments.every((a) => a.source === "plan")).toBe(true)
  })

  it("is frozen, so a re-plan has to work on a copy", () => {
    expect(Object.isFrozen(publishedPlan.assignments)).toBe(true)
    expect(() => (publishedPlan.assignments as Assignment[]).push({ staffId: "n04", date: "2027-02-01", shift: "M", source: "cover" })).toThrow()
  })

  it("breaks no rule across January and February", () => {
    expect(checkPlan(timeline(januaryPlan, publishedPlan))).toEqual([])
  })

  it("has margin on most shifts and a few tight spots, so options can differ later in the month", () => {
    const f = figures(publishedPlan, history)
    expect(f).toMatchObject({ belowMinimum: 0, ruleBreaks: {}, extraShifts: 0, outsideShifts: 0 })
    expect(f.noSpare).toBeGreaterThan(0)
    expect(f.noSpare).toBeLessThan(10)
  })
})

describe("checkPlan", () => {
  it("catches a short rest: an afternoon, then the next morning", () => {
    const n = countingNurses().find((s) => s.contract === "rotating" && !s.flags.restriction && worksOn(s.id, "2027-02-02") && !worksOn(s.id, "2027-02-01"))
    if (!n) throw new Error("no nurse to move")
    const morning = publishedPlan.assignments.find((a) => a.staffId === n.id && a.date === "2027-02-02")
    const plan = edited(
      [
        { staffId: n.id, date: "2027-02-01", shift: "T", source: "cover" },
        { staffId: n.id, date: "2027-02-02", shift: "M", source: "cover" },
      ],
      (a) => a === morning,
    )
    expect(rulesBroken(plan)).toContain("L-REST-12H")
  })

  it("catches a night-only nurse on a day shift, and a restricted nurse after 22:00", () => {
    expect(rulesBroken(edited([{ staffId: "n21", date: "2027-02-10", shift: "M", source: "cover" }]))).toContain("H-PATTERN")
    expect(rulesBroken(edited([{ staffId: "n01", date: "2027-02-10", shift: "T", source: "cover" }]))).toContain("L-PREGNANCY")
  })

  it("catches a seventh day in a row and a third Sunday in four", () => {
    const week = ["2027-02-01", "2027-02-02", "2027-02-03", "2027-02-04", "2027-02-05", "2027-02-06", "2027-02-07"]
    const streak = edited(week.map((date) => ({ staffId: "n04", date, shift: "M" as const, source: "cover" as const })), (a) => a.staffId === "n04" && week.includes(a.date))
    expect(rulesBroken(streak)).toContain("H-MAX-STREAK")
    const sundays = ["2027-02-07", "2027-02-14", "2027-02-21"]
    const plan = edited(sundays.map((date) => ({ staffId: "n05", date, shift: "M" as const, source: "cover" as const })), (a) => a.staffId === "n05" && sundays.includes(a.date))
    expect(rulesBroken(plan)).toContain("C-SUNDAYS")
  })

  it("catches leave, a shift below its minimum, and a new graduate with no senior", () => {
    expect(rulesBroken(edited([{ staffId: "n03", date: "2027-02-10", shift: "M", source: "cover" }]))).toContain("L-UNAVAILABLE")
    const shift = (a: Assignment) => a.date === "2027-02-09" && a.shift === "T"
    expect(rulesBroken(edited([], (a) => shift(a) && !a.staffId.startsWith("s")))).toContain("H-MIN-STAFF")
    expect(rulesBroken(edited([{ staffId: "n29", date: "2027-02-09", shift: "T", source: "cover" }], (a) => shift(a) && a.staffId !== "n29"))).toContain("H-SENIOR-NEWGRAD")
  })
})

describe("figures", () => {
  it("shows what a loss does to the month", () => {
    const tight = publishedPlan.days.flatMap((date) => (["M", "T", "N"] as const).map((shift) => ({ date, shift })))
    const before = figures(publishedPlan, history)
    const { date, shift } = tight[9] ?? { date: "", shift: "M" }
    const one = publishedPlan.assignments.find((a) => a.date === date && a.shift === shift && !a.staffId.startsWith("s"))
    const after = figures(edited([], (a) => a === one), history)
    expect(after.belowMinimum + after.noSpare + after.belowTarget).toBeGreaterThan(before.belowMinimum + before.noSpare + before.belowTarget)
  })
})

describe("January history", () => {
  it("records every incident, keeps no notes, and never rosters the absent", () => {
    expect(incidentLog.length).toBeGreaterThanOrEqual(10)
    expect(incidentLog.every((i) => !("note" in i))).toBe(true)
    const absent = new Set(januaryPlan.absences.map((a) => `${a.staffId}|${a.date}`))
    expect(januaryPlan.assignments.some((a) => absent.has(`${a.staffId}|${a.date}`))).toBe(false)
  })

  it("spreads cover across volunteers, with the agency as a fallback", () => {
    const extra = new Map<string, number>()
    for (const a of januaryPlan.assignments) if (a.source === "cover") extra.set(a.staffId, (extra.get(a.staffId) ?? 0) + 1)
    expect(extra.size).toBeGreaterThan(10)
    expect(Math.max(...extra.values())).toBeLessThanOrEqual(3)
    expect([...extra.keys()].some((id) => id.startsWith("f"))).toBe(true)
    expect([...extra.keys()].some((id) => person(id).flags.newGrad)).toBe(false)
  })
})

describe("staffStatus", () => {
  const first = publishedPlan.assignments.find((a) => a.shift === "M" && a.date === "2027-02-09" && a.staffId.startsWith("n"))
  if (!first) throw new Error("no morning shift on the 9th")

  it("sees someone on shift, then resting for 12h", () => {
    const s = person(first.staffId)
    expect(staffStatus(basePlan, s, { date: "2027-02-09", hour: 10 }).rest).toEqual({ state: "on-shift", shift: "M" })
    expect(staffStatus(basePlan, s, { date: "2027-02-09", hour: 20 }).rest).toEqual({ state: "resting", until: { date: "2027-02-10", hour: 3 } })
  })

  it("counts this month's hours, the year's hours and the weekends", () => {
    const s = person(first.staffId)
    const st = staffStatus(basePlan, s, { date: "2027-02-28", hour: 23 }, history)
    expect(st.hoursToDate).toBeLessThanOrEqual(publishedPlan.assignments.filter((a) => a.staffId === s.id).length * 8)
    expect(st.hoursYearToDate).toBeGreaterThan(st.hoursToDate)
    expect(st.annualHours).toBe(1726)
    expect(st.weekendsSoFar).toBe(4)
  })
})

describe("leaveStatus", () => {
  it("sees birth leave and an out-of-season vacation in February", () => {
    expect(leaveStatus(basePlan, person("n03"), "2027-02-10").current).toEqual({ kind: "maternity", until: "2027-05-20" })
    expect(leaveStatus(basePlan, person("n22"), "2027-02-16").current).toEqual({ kind: "vacation", until: "2027-02-21" })
  })

  it("never books more vacation than the entitlement, and keeps no sick-day count", () => {
    for (const s of countingNurses()) {
      const l = leaveStatus(basePlan, s, "2027-02-09")
      expect(l.vacation.remaining).toBeGreaterThanOrEqual(0)
      expect("sickDays" in l).toBe(false)
    }
  })
})
