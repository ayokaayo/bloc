import { CONTRACTS, monthlyHoursTarget } from "./contracts.ts"
import { checkPlan, compareChecks, hoursOf, minimumFor, staffLookup } from "./rules.ts"
import { countingNurses } from "./ward.ts"
import type { CoverKind, CoverOption, IsoDate, Plan, Shift, Ward } from "./types.ts"

/** Cost of each kind of cover, before the rules weigh in. Moving a surplus nurse is cheapest, an agency dearest. */
const COST: Record<CoverKind, number> = { move: 0, "extra-shift": 1, float: 3, agency: 6 }

/**
 * Every way to fill one more place on a shift, each checked against the whole month.
 * Safe options (no new hard violation) come first, then by cost and by the soft warnings they add.
 */
export function coverOptions(ward: Ward, plan: Plan, gap: { date: IsoDate; shift: Shift }): CoverOption[] {
  const staff = staffLookup(ward)
  const baseline = checkPlan(ward, plan)
  const { date, shift } = gap
  const absent = new Set(plan.absences.filter((a) => a.date === date).map((a) => a.staffId))
  const working = new Map(plan.assignments.filter((a) => a.date === date).map((a) => [a.staffId, a.shift]))
  const staffed = (s: Shift) => baseline.coverage.find((c) => c.date === date && c.shift === s)?.staffed ?? 0

  const candidates: { kind: CoverKind; staffId: string; fromShift?: Shift }[] = []
  for (const n of countingNurses(ward)) {
    if (absent.has(n.id)) continue
    const current = working.get(n.id)
    if (current === undefined) candidates.push({ kind: "extra-shift", staffId: n.id })
    else if (current !== shift && staffed(current) > minimumFor(ward, plan, date, current)) candidates.push({ kind: "move", staffId: n.id, fromShift: current })
  }
  for (const f of ward.floatPool) {
    if (!working.has(f.id) && !(ward.floatUnavailable[f.id] ?? []).includes(date)) candidates.push({ kind: "float", staffId: f.id })
  }
  const agencyCount = new Set(plan.assignments.filter((a) => a.staffId.startsWith("agency-")).map((a) => a.staffId)).size
  candidates.push({ kind: "agency", staffId: `agency-${agencyCount + 1}` })

  const options = candidates.map((c): CoverOption => {
    const assignments = plan.assignments.filter((a) => !(c.kind === "move" && a.staffId === c.staffId && a.date === date))
    assignments.push({ staffId: c.staffId, date, shift, source: "cover" })
    const next: Plan = { ...plan, assignments }
    const { added } = compareChecks(baseline, checkPlan(ward, next))
    const hard = added.filter((v) => v.severity === "hard")
    const soft = added.filter((v) => v.severity === "soft")
    const s = staff(c.staffId)
    const target = monthlyHoursTarget(CONTRACTS[s.contract])
    const load = target ? hoursOf(plan, c.staffId) / target : 0
    return {
      kind: c.kind,
      staffId: c.staffId,
      date,
      shift,
      ...(c.fromShift ? { fromShift: c.fromShift } : {}),
      safe: hard.length === 0,
      hard,
      soft,
      score: hard.length * 100 + COST[c.kind] * 10 + soft.length * 3 + load,
      plan: next,
    }
  })
  return options.sort((a, b) => a.score - b.score)
}
