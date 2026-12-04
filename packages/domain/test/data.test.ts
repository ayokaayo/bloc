import { describe, expect, it } from "vitest"
import { basePlan, countingNurses, incidentLog, leaveStatus, staffStatus, ward } from "../src/index.ts"

describe("ward", () => {
  it("matches the decided scenario", () => {
    const nurses = countingNurses()
    expect(ward.beds).toBe(32)
    expect(nurses).toHaveLength(30)
    expect(nurses.filter((n) => n.contract === "rotating" && !n.flags.newGrad)).toHaveLength(20)
    expect(nurses.filter((n) => n.flags.pregnant)).toHaveLength(3)
    expect(nurses.filter((n) => n.contract === "night-only")).toHaveLength(8)
    expect(nurses.filter((n) => n.flags.newGrad)).toHaveLength(2)
    expect(ward.staff.filter((s) => s.role === "student")).toHaveLength(2)
    expect(ward.floatPool).toHaveLength(6)
  })

  it("has unique ids and names", () => {
    const all = [...ward.staff, ...ward.floatPool]
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length)
    expect(new Set(all.map((s) => s.name)).size).toBe(all.length)
  })
})

describe("base plan", () => {
  const known = new Set([...ward.staff, ...ward.floatPool].map((s) => s.id))

  it("names only known staff, on days of the month", () => {
    expect(basePlan.assignments.every((a) => known.has(a.staffId) && basePlan.days.includes(a.date))).toBe(true)
  })

  it("staffs every shift to its minimum with ward, float or agency nurses", () => {
    for (const date of basePlan.days) {
      for (const shift of ["M", "T", "N"] as const) {
        const n = basePlan.assignments.filter((a) => a.date === date && a.shift === shift && !a.staffId.startsWith("s")).length
        expect(n, `${shift} ${date}`).toBeGreaterThanOrEqual(ward.minimums[shift])
      }
    }
  })
})

describe("incident history", () => {
  it("records every absence and never rosters the absent", () => {
    expect(incidentLog.length).toBeGreaterThan(5)
    const absent = new Set(basePlan.absences.map((a) => `${a.staffId}|${a.date}`))
    expect(basePlan.assignments.some((a) => absent.has(`${a.staffId}|${a.date}`))).toBe(false)
  })

  it("covers incidents with extra shifts, a few nurses more than others", () => {
    const extra = new Map<string, number>()
    for (const a of basePlan.assignments) if (a.source === "cover") extra.set(a.staffId, (extra.get(a.staffId) ?? 0) + 1)
    expect([...extra.values()].some((n) => n >= 3)).toBe(true)
    expect([...extra.keys()].some((id) => id.startsWith("f"))).toBe(true)
  })
})

describe("staffStatus", () => {
  const nurse = (id: string) => {
    const s = ward.staff.find((x) => x.id === id)
    if (!s) throw new Error(id)
    return s
  }
  const firstShift = basePlan.assignments.find((a) => a.shift === "M" && a.date === "2027-01-12")
  if (!firstShift) throw new Error("no morning shift on the 12th")

  it("sees someone on shift, then resting for 12h, then available", () => {
    const s = nurse(firstShift.staffId)
    expect(staffStatus(basePlan, s, { date: "2027-01-12", hour: 10 }).rest).toEqual({ state: "on-shift", shift: "M" })
    expect(staffStatus(basePlan, s, { date: "2027-01-12", hour: 20 }).rest).toEqual({ state: "resting", until: { date: "2027-01-13", hour: 3 } })
  })

  it("counts hours, due hours and weekends up to the moment", () => {
    const s = nurse(firstShift.staffId)
    const st = staffStatus(basePlan, s, { date: "2027-01-31", hour: 23 })
    const planned = basePlan.assignments.filter((a) => a.staffId === s.id).length * 8
    expect(st.hoursToDate).toBeLessThanOrEqual(planned)
    expect(st.annualHours).toBe(1726)
    expect(st.weekendsSoFar).toBe(5)
  })
})

describe("leaveStatus", () => {
  const person = (id: string) => ward.staff.find((s) => s.id === id)!

  it("sees maternity, vacation and long sick leave on 12 January", () => {
    expect(leaveStatus(basePlan, person("n03"), "2027-01-12").current?.kind).toBe("maternity")
    expect(leaveStatus(basePlan, person("n22"), "2027-01-12").current).toEqual({ kind: "vacation", until: "2027-01-17" })
    expect(leaveStatus(basePlan, person("n19"), "2027-01-12").current).toEqual({ kind: "sick", until: "2027-01-24" })
  })

  it("never books more vacation than the entitlement", () => {
    for (const s of countingNurses()) expect(leaveStatus(basePlan, s, "2027-01-12").vacation.remaining).toBeGreaterThanOrEqual(0)
  })
})
