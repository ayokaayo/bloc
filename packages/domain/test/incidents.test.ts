import { describe, expect, it } from "vitest"
import { applyIncident, checkPlan, coverOptions, gapsOf, mockIncidents, mockPlan, mockWard } from "../src/index.ts"

const sick = mockIncidents.find((i) => i.kind === "sick-leave")
if (!sick || sick.kind !== "sick-leave") throw new Error("mock sick leave missing")

describe("applyIncident", () => {
  it("takes the nurse off every shift of the leave and records the absence", () => {
    const { plan, removed } = applyIncident(mockPlan, sick)
    expect(removed.length).toBeGreaterThan(0)
    expect(removed.every((a) => a.staffId === sick.staffId && a.date >= sick.from && a.date <= sick.to)).toBe(true)
    expect(plan.absences).toHaveLength(3)
    expect(plan.assignments).toHaveLength(mockPlan.assignments.length - removed.length)
    expect(mockPlan.absences).toHaveLength(0)
  })

  it("adds a demand change as a new minimum", () => {
    const demand = mockIncidents.find((i) => i.kind === "demand-change")
    if (!demand) throw new Error("mock demand change missing")
    const { plan } = applyIncident(mockPlan, demand)
    expect(plan.demand).toHaveLength(1)
  })

  it("every mock incident hits a planned shift or changes demand", () => {
    for (const incident of mockIncidents) {
      const { plan, removed } = applyIncident(mockPlan, incident)
      expect(removed.length > 0 || plan.demand.length > 0).toBe(true)
    }
  })
})

describe("coverOptions", () => {
  // A night absence: nights are staffed at their minimum, so it always leaves a gap.
  const absence = mockIncidents.find((i) => i.kind === "absence")
  if (!absence) throw new Error("mock absence missing")
  const { plan } = applyIncident(mockPlan, absence)
  const [gap] = gapsOf(mockWard, plan)

  it("an absence on nights leaves a gap", () => {
    expect(gap).toMatchObject({ shift: "N", missing: 1 })
  })

  it("ranks safe options first, and the best one closes the gap with no new hard violation", () => {
    if (!gap) throw new Error("no gap")
    const options = coverOptions(mockWard, plan, gap)
    const best = options[0]
    expect(best?.safe).toBe(true)
    expect(checkPlan(mockWard, best?.plan ?? plan).hard).toEqual([])
    const firstUnsafe = options.findIndex((o) => !o.safe)
    expect(options.slice(firstUnsafe).every((o) => !o.safe)).toBe(true)
  })

  it("never offers a pregnant nurse a night as safe", () => {
    if (!gap) throw new Error("no gap")
    const pregnant = new Set(mockWard.staff.filter((s) => s.flags.pregnant).map((s) => s.id))
    const offered = coverOptions(mockWard, plan, gap).filter((o) => pregnant.has(o.staffId))
    expect(offered.length).toBeGreaterThan(0)
    expect(offered.every((o) => !o.safe && o.hard.some((v) => v.rule === "pregnant-no-nights"))).toBe(true)
  })

  it("always has an agency option", () => {
    if (!gap) throw new Error("no gap")
    expect(coverOptions(mockWard, plan, gap).some((o) => o.kind === "agency")).toBe(true)
  })
})
