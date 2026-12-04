import { checkPlan, createWard, daysOf, type Assignment, type Plan, type RuleId, type Shift } from "../src/index.ts"

export const MONTH = "2027-01"
export const ward = createWard({ seed: 7, month: MONTH })

/** A plan holding only the given shifts: "n05", ["2027-01-04", "T"], ... */
export function planWith(rows: [string, string, Shift][], extra: Partial<Plan> = {}): Plan {
  const assignments: Assignment[] = rows.map(([staffId, date, shift]) => ({ staffId, date, shift, source: "plan" }))
  return { month: MONTH, days: daysOf(MONTH), assignments, absences: [], demand: [], ...extra }
}

/** Violations of one rule, for one person when given. */
export function hits(plan: Plan, rule: RuleId, staffId?: string) {
  const r = checkPlan(ward, plan)
  return [...r.hard, ...r.soft].filter((v) => v.rule === rule && (staffId === undefined || v.staffId === staffId))
}

/** One shift on each of a run of days. */
export function run(staffId: string, from: number, count: number, shift: Shift): [string, string, Shift][] {
  return Array.from({ length: count }, (_, i) => [staffId, `2027-01-${String(from + i).padStart(2, "0")}`, shift])
}
