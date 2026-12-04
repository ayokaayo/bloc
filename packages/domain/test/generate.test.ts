import { describe, expect, it } from "vitest"
import { checkPlan, createWard, generatePlan, mockPlan, mockWard } from "../src/index.ts"

describe("generatePlan", () => {
  it("is deterministic", () => {
    expect(generatePlan(mockWard, { month: "2027-01", seed: 1 })).toEqual(mockPlan)
  })

  it.each(["2027-01", "2027-02", "2027-03", "2027-06", "2027-08", "2027-12"])("breaks no hard rule in %s", (month) => {
    for (const seed of [1, 2, 3]) {
      const ward = createWard({ seed: seed + 6, month })
      const result = checkPlan(ward, generatePlan(ward, { month, seed }))
      expect(result.hard.map((v) => v.message)).toEqual([])
    }
  })

  it("staffs every shift to its minimum, and mostly to its target", () => {
    const { coverage } = checkPlan(mockWard, mockPlan)
    expect(coverage.every((c) => c.staffed >= c.minimum)).toBe(true)
    const atTarget = coverage.filter((c) => c.staffed >= mockWard.targets[c.shift]).length
    expect(atTarget / coverage.length).toBeGreaterThan(0.9)
  })

  it("keeps soft warnings rare", () => {
    expect(checkPlan(mockWard, mockPlan).soft.length).toBeLessThan(10)
  })
})
