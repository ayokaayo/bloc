import { describe, expect, it } from "vitest"
import { countingNurses, createWard } from "../src/index.ts"

describe("mock ward", () => {
  const ward = createWard()

  it("matches the decided scenario", () => {
    const nurses = countingNurses(ward)
    expect(ward.beds).toBe(32)
    expect(nurses).toHaveLength(30)
    expect(nurses.filter((n) => n.contract === "rotating" && !n.flags.newGrad)).toHaveLength(20)
    expect(nurses.filter((n) => n.flags.pregnant)).toHaveLength(3)
    expect(nurses.filter((n) => n.contract === "night-only")).toHaveLength(8)
    expect(nurses.filter((n) => n.flags.newGrad)).toHaveLength(2)
    expect(ward.staff.filter((s) => s.role === "student")).toHaveLength(2)
    expect(ward.floatPool).toHaveLength(6)
    expect(ward.minimums).toEqual({ M: 5, T: 4, N: 3 })
  })

  it("is the same on every run, and names are unique", () => {
    expect(createWard()).toEqual(ward)
    const names = [...ward.staff, ...ward.floatPool].map((s) => s.name)
    expect(new Set(names).size).toBe(names.length)
  })
})
