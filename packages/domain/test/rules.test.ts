import { describe, expect, it } from "vitest"
import { checkPlan, compareChecks, gapsOf, mockPlan, mockWard } from "../src/index.ts"
import { hits, planWith, run, ward } from "./helpers.ts"

// n01 is pregnant, n05 a plain rotating nurse, n21 night-only, n29 a new graduate, n04 a weekend volunteer.

describe("hard rules", () => {
  it("needs 12h between shifts", () => {
    expect(hits(planWith([["n05", "2027-01-04", "T"], ["n05", "2027-01-05", "M"]]), "rest-12h", "n05")).toHaveLength(1)
    expect(hits(planWith([["n21", "2027-01-04", "N"], ["n21", "2027-01-05", "T"]]), "rest-12h", "n21")).toHaveLength(1)
    expect(hits(planWith([["n05", "2027-01-04", "M"], ["n05", "2027-01-05", "T"]]), "rest-12h", "n05")).toHaveLength(0)
    expect(hits(planWith([["n21", "2027-01-04", "N"], ["n21", "2027-01-05", "N"]]), "rest-12h", "n21")).toHaveLength(0)
  })

  it("allows one shift a day", () => {
    expect(hits(planWith([["n05", "2027-01-04", "M"], ["n05", "2027-01-04", "T"]]), "one-shift-per-day", "n05")).toHaveLength(1)
  })

  it("caps nights in a row at 4", () => {
    expect(hits(planWith(run("n21", 4, 4, "N")), "consecutive-nights", "n21")).toHaveLength(0)
    expect(hits(planWith(run("n21", 4, 5, "N")), "consecutive-nights", "n21")).toHaveLength(1)
  })

  it("never puts a pregnant nurse on nights", () => {
    expect(hits(planWith([["n01", "2027-01-04", "N"]]), "pregnant-no-nights", "n01")).toHaveLength(1)
  })

  it("needs a 36h break in every full week", () => {
    // Week of Monday 4 January: seven mornings, no break.
    expect(hits(planWith(run("n05", 4, 7, "M")), "weekly-rest-36h", "n05")).toHaveLength(1)
    // Afternoon, one day off, morning: 32h, too short.
    const short = [...run("n05", 4, 3, "M"), ["n05", "2027-01-07", "T"], ["n05", "2027-01-09", "M"], ["n05", "2027-01-10", "M"]] as const
    expect(hits(planWith(short.map((r) => [...r])), "weekly-rest-36h", "n05")).toHaveLength(1)
    // Two days off in a row is enough.
    expect(hits(planWith([...run("n05", 4, 5, "M")]), "weekly-rest-36h", "n05")).toHaveLength(0)
  })

  it("paces annual hours, with one shift of slack", () => {
    // Rotating: 1688h a year is 140.7h a month; 18 shifts (144h) is a soft warning, 19 (152h) is hard.
    const shifts = (n: number) => [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25].slice(0, n).map((d) => ["n05", `2027-01-${String(d).padStart(2, "0")}`, "M"] as [string, string, "M"])
    expect(hits(planWith(shifts(17)), "hours-over-target", "n05")).toHaveLength(0)
    expect(hits(planWith(shifts(18)), "hours-over-target", "n05")).toHaveLength(1)
    expect(hits(planWith(shifts(19)), "annual-hours", "n05")).toHaveLength(1)
  })

  it("flags a shift under its minimum, and counts no students", () => {
    const plan = planWith([...["n05", "n06", "n07", "n08"].map((id) => [id, "2027-01-04", "M"] as [string, string, "M"]), ["s1", "2027-01-04", "M"]])
    const gap = hits(plan, "below-minimum").find((v) => v.date === "2027-01-04" && v.shift === "M")
    expect(gap?.message).toContain("4 of 5")
  })

  it("follows demand changes", () => {
    const plan = { ...mockPlan, demand: [{ date: "2027-01-18", shift: "M" as const, minimum: 9 }] }
    expect(gapsOf(mockWard, plan)).toEqual([{ date: "2027-01-18", shift: "M", missing: 9 - mockPlan.assignments.filter((a) => a.date === "2027-01-18" && a.shift === "M" && a.staffId.startsWith("n")).length }])
  })

  it("needs a senior with a new graduate; agency does not count as one", () => {
    expect(hits(planWith([["n29", "2027-01-04", "M"], ["agency-1", "2027-01-04", "M"]]), "new-grad-unsupervised", "n29")).toHaveLength(1)
    expect(hits(planWith([["n29", "2027-01-04", "M"], ["f1", "2027-01-04", "M"]]), "new-grad-unsupervised", "n29")).toHaveLength(0)
    expect(hits(planWith([["n29", "2027-01-04", "M"], ["n05", "2027-01-04", "M"]]), "new-grad-unsupervised", "n29")).toHaveLength(0)
  })

  it("never rosters someone who is absent, or a float nurse booked elsewhere", () => {
    const plan = planWith([["n05", "2027-01-04", "M"]], { absences: [{ staffId: "n05", date: "2027-01-04", reason: "sick-leave" }] })
    expect(hits(plan, "unavailable", "n05")).toHaveLength(1)
    const busy = ward.floatUnavailable.f1?.[0]
    expect(busy).toBeDefined()
    expect(hits(planWith([["f1", busy ?? "", "M"]]), "unavailable", "f1")).toHaveLength(1)
  })
})

describe("soft rules", () => {
  it("warns when a nurse works outside their pattern", () => {
    const [v] = hits(planWith([["n05", "2027-01-04", "N"]]), "outside-pattern", "n05")
    expect(v?.severity).toBe("soft")
  })

  it("warns when a requested day off is rostered", () => {
    const n = ward.staff.find((s) => s.preferences.daysOff.length > 0)
    const date = n?.preferences.daysOff[0] ?? ""
    expect(hits(planWith([[n?.id ?? "", date, "M"]]), "request-ignored", n?.id)).toHaveLength(1)
  })

  it("rotates weekends about 1 in 2, unless the nurse volunteers", () => {
    // January 2027 has 5 weekends: 3 is fair, 4 is not.
    const weekends = ["02", "09", "16", "23"].map((d) => `2027-01-${d}`)
    expect(hits(planWith(weekends.map((d) => ["n05", d, "M"])), "weekend-fairness", "n05")).toHaveLength(1)
    expect(hits(planWith(weekends.slice(0, 3).map((d) => ["n05", d, "M"])), "weekend-fairness", "n05")).toHaveLength(0)
    expect(hits(planWith(weekends.map((d) => ["n04", d, "M"])), "weekend-fairness", "n04")).toHaveLength(0)
  })

  it("marks float and agency cover as a cost", () => {
    expect(hits(planWith([["agency-1", "2027-01-04", "N"]]), "external-cost")).toHaveLength(1)
  })
})

describe("compareChecks", () => {
  it("lists what a change adds and resolves", () => {
    const before = checkPlan(ward, planWith([["n05", "2027-01-04", "T"], ["n05", "2027-01-05", "M"]]))
    const after = checkPlan(ward, planWith([["n05", "2027-01-04", "T"], ["n05", "2027-01-05", "T"]]))
    const { added, resolved } = compareChecks(before, after)
    expect(resolved.map((v) => v.rule)).toContain("rest-12h")
    expect(added.map((v) => v.rule)).not.toContain("rest-12h")
  })
})
