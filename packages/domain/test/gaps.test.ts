import { describe, expect, it } from "vitest"
import { gapsAt, history, PRIORITIES, priorityOf, publishedPlan, staffOn, timeline, ward, type Assignment, type Plan } from "../src/index.ts"

const without = (drop: (a: Assignment) => boolean, add: Assignment[] = []): Plan => ({
  ...publishedPlan,
  assignments: [...publishedPlan.assignments.filter((a) => !drop(a)), ...add],
})
const counted = (date: string, shift: Assignment["shift"]) => staffOn(timeline(...history, publishedPlan), date, shift)
const shiftAt = (n: number) => {
  const all = publishedPlan.days.flatMap((date) => (["M", "T", "N"] as const).map((shift) => ({ date, shift, n: counted(date, shift).length })))
  const s = all.find((x) => x.n === ward.targets[x.shift] && x.date >= "2027-02-09" && x.shift === "T")
  if (!s) throw new Error("no afternoon at target")
  return { ...s, ids: counted(s.date, s.shift).slice(0, n) }
}

describe("priorityOf", () => {
  it("ranks by what is wrong and how soon, not by the incident", () => {
    expect(priorityOf("shortage", 6)).toBe("now")
    expect(priorityOf("fit", -2)).toBe("now")
    expect(priorityOf("shortage", 48)).toBe("soon")
    expect(priorityOf("shortage", 100)).toBe("this-week")
    expect(priorityOf("margin", 8)).toBe("soon")
    expect(priorityOf("margin", 30)).toBe("this-week")
    expect(priorityOf("margin", 200)).toBe("later")
  })
})

describe("gapsAt", () => {
  it("finds nothing in the plan as published, even on shifts published at their minimum", () => {
    expect(gapsAt(publishedPlan, publishedPlan, { date: "2027-02-01", hour: 6 }, history)).toEqual([])
  })

  it("sees a lost spare nurse as margin, and a second loss as a shortage", () => {
    const one = shiftAt(1)
    const now = { date: one.date, hour: 8 }
    const margin = gapsAt(without((a) => a.date === one.date && a.shift === "T" && one.ids.includes(a.staffId)), publishedPlan, now, history)
    expect(margin[0]).toMatchObject({ date: one.date, shift: "T", kind: "margin", staffed: 4, hoursToStart: 7, priority: "soon" })
    const two = shiftAt(2)
    const shortage = gapsAt(without((a) => a.date === two.date && a.shift === "T" && two.ids.includes(a.staffId)), publishedPlan, now, history)
    expect(shortage[0]).toMatchObject({ kind: "shortage", staffed: 3, priority: "now" })
  })

  it("ignores shifts already over, and puts the most urgent first", () => {
    const one = shiftAt(1)
    const plan = without((a) => a.date === one.date && a.shift === "T" && one.ids.includes(a.staffId))
    expect(gapsAt(plan, publishedPlan, { date: one.date, hour: 23 }, history)).toEqual([])
    const p = gapsAt(plan, publishedPlan, { date: "2027-02-01", hour: 6 }, history)
    const order = p.map((g) => PRIORITIES.indexOf(g.priority))
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it("opens a gap when a shift needs more nurses, with nobody away", () => {
    const one = shiftAt(0)
    const now = { date: one.date, hour: 8 }
    const need = (minimum: number): Plan => ({ ...publishedPlan, demand: [...publishedPlan.demand, { date: one.date, shift: "T", minimum }] })
    const margin = gapsAt(need(ward.minimums.T + 1), publishedPlan, now, history)
    expect(margin[0]).toMatchObject({ kind: "margin", staffed: 5, minimum: 5, target: 6, priority: "soon" })
    const shortage = gapsAt(need(ward.minimums.T + 2), publishedPlan, now, history)
    expect(shortage[0]).toMatchObject({ kind: "shortage", staffed: 5, minimum: 6, priority: "now" })
    expect(gapsAt(need(ward.minimums.T - 1), publishedPlan, now, history)).toEqual([])
  })
})
