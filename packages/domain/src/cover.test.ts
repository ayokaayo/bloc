import { describe, expect, it } from "vitest"
import { publishedPlan, history } from "./plan.ts"
import { checkPlan, timeline } from "./check.ts"
import { extraCoverOptions, applyExtraCover } from "./cover.ts"
import type { Plan } from "./types.ts"

const incident = (): Plan => ({ ...publishedPlan,
  assignments: publishedPlan.assignments.filter(a => !(a.staffId === "n12" && a.date >= "2027-02-10" && a.date <= "2027-02-16")),
  absences: [...publishedPlan.absences, ...publishedPlan.days.filter(date => date >= "2027-02-10" && date <= "2027-02-16").map(date => ({ staffId: "n12", date, reason: "sick-leave" as const }))],
})
describe("extra cover against the current plan", () => {
  it("can cover all three dates without losing earlier assignments or breaking rules", () => {
    let plan = incident()
    for (const gap of [{ date: "2027-02-10", shift: "T" as const }, { date: "2027-02-12", shift: "T" as const }, { date: "2027-02-15", shift: "M" as const }]) {
      const option = extraCoverOptions(plan, gap, history)[0]!
      expect(option).toBeDefined()
      const before = plan.assignments
      plan = applyExtraCover(plan, gap, option.staffId, history)!
      expect(plan.assignments).toEqual(expect.arrayContaining(before))
      expect(checkPlan(timeline(...history, plan))).toEqual([])
      expect(applyExtraCover(plan, gap, option.staffId, history)).toBeUndefined()
    }
  })
  it("excludes absence, occupied days, wrong patterns and candidates who break rest", () => {
    const plan = incident(), gap = { date: "2027-02-12", shift: "T" as const }
    const options = extraCoverOptions(plan, gap, history)
    expect(options.some(o => o.staffId === "n12")).toBe(false)
    for (const o of options) {
      expect(plan.assignments.some(a => a.staffId === o.staffId && a.date === gap.date)).toBe(false)
      expect(plan.absences.some(a => a.staffId === o.staffId && a.date === gap.date)).toBe(false)
      expect(o.hoursAfter).toBeLessThanOrEqual(o.hoursDue)
    }
    const selected = options[0]!
    const changed = { ...plan, absences: [...plan.absences, { staffId: selected.staffId, date: gap.date, reason: "training" as const }] }
    expect(applyExtraCover(changed, gap, selected.staffId, history)).toBeUndefined()
    expect(applyExtraCover(plan, gap, "n21", history)).toBeUndefined()
  })
  it("does not offer an extra nurse where target staffing is already met", () => {
    expect(extraCoverOptions(publishedPlan, { date: "2027-02-12", shift: "T" }, history)).toEqual([])
  })
})
