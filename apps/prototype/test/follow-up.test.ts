import { test } from "node:test"
import assert from "node:assert/strict"
import { extraCoverOptions, history, publishedPlan } from "@bloc/domain"
import { applyFollowUps, startFollowUp, transitionFollowUp } from "../src/screens/workspace/follow-up.ts"
import { liveIncident } from "../src/screens/workspace/incidents.ts"
import { applyOption, OPTIONS, SCENARIO } from "../src/screens/workspace/options.ts"
import { figuresOf } from "../src/screens/workspace/model.ts"
import type { Flow } from "../src/screens/workspace/Panel.tsx"
const incident = { ...publishedPlan, assignments: publishedPlan.assignments.filter(a => !(a.staffId === "n12" && a.date >= SCENARIO.start && a.date <= SCENARIO.end)), absences: [...publishedPlan.absences, ...publishedPlan.days.filter(date => date >= SCENARIO.start && date <= SCENARIO.end).map(date => ({ staffId: "n12", date, reason: "sick-leave" as const }))] }
const base = applyOption(incident, OPTIONS[0]!)
const gap = { date: "2027-02-12", shift: "T" as const }
const flow = (): Flow => ({ followUps: [], activeFollowUp: undefined, step: "overview", reported: true, chosen: "n13", declined: [], outcome: "covered", draft: { ...SCENARIO }, source: "app", seen: true, asked: false, answer: undefined, withdrawn: false, view: "roster", doc: undefined, profile: "feb-01" })
const ask = () => {
  const selected = transitionFollowUp(startFollowUp(gap), { type: "select", staffId: extraCoverOptions(base, gap, history)[0]!.staffId }, base)
  return transitionFollowUp(selected, { type: "send" }, base)
}
test("a timely yes is not an assignment; application is idempotent and keeps earlier cover", () => {
  const agreed = transitionFollowUp(ask(), { type: "yes" }, base)
  assert.deepEqual(applyFollowUps(base, [agreed]), base)
  const applied = transitionFollowUp(agreed, { type: "apply", version: 3 }, base)
  const plan = applyFollowUps(base, [applied])
  assert.equal(figuresOf(plan).noSpare, 6)
  assert(base.assignments.every(a => plan.assignments.includes(a)))
  assert.deepEqual(transitionFollowUp(applied, { type: "apply", version: 4 }, plan), applied)
})
test("timeout and withdrawal reject late responses and preserve staffing", () => {
  for (const type of ["no", "timeout", "withdraw"] as const) {
    const closed = transitionFollowUp(ask(), { type }, base)
    assert.equal(closed.phase, "options")
    assert.equal(transitionFollowUp(closed, { type: "yes" }, base).phase, "options")
    assert.deepEqual(applyFollowUps(base, [closed]), base)
    assert.equal(closed.declined.length, type === "withdraw" ? 0 : 1)
  }
})
test("all gaps decided settles the incident; left-open staffing remains truthful and can reopen", () => {
  const f = flow()
  f.followUps = [gap, { date: "2027-02-15", shift: "M" as const }].map(g => transitionFollowUp(startFollowUp(g), { type: "leave" }, base))
  const row = liveIncident(f, incident, applyFollowUps(base, f.followUps))
  assert.equal(row.status, "settled")
  assert.deepEqual(row.gaps.map(g => g.state), ["covered", "left", "left"])
  assert.equal(figuresOf(applyFollowUps(base, f.followUps)).noSpare, 7)
  f.followUps[0] = transitionFollowUp(f.followUps[0]!, { type: "reopen" }, base)
  assert.equal(liveIncident(f, incident, base).status, "opened")
})
test("incident status follows a later request and an accepted agreement", () => {
  const f = flow(); f.followUps = [ask()]
  assert.equal(liveIncident(f, incident, base).status, "waiting")
  f.followUps[0] = transitionFollowUp(f.followUps[0]!, { type: "yes" }, base)
  assert.equal(liveIncident(f, incident, base).status, "opened")
})
test("a newly unavailable nurse cannot be applied after agreeing", () => {
  const agreed = transitionFollowUp(ask(), { type: "yes" }, base)
  const changed = { ...base, absences: [...base.absences, { staffId: agreed.staffId!, date: gap.date, reason: "training" as const }] }
  assert.equal(transitionFollowUp(agreed, { type: "apply", version: 3 }, changed).phase, "options")
})

test("reviewing the first left-open decision does not reopen a settled incident", () => {
  const f = flow(); f.outcome = "left"
  f.followUps = [gap, { date: "2027-02-15", shift: "M" as const }].map(g => transitionFollowUp(startFollowUp(g), { type: "leave" }, incident))
  assert.equal(liveIncident(f, incident, incident).status, "settled")
  const first = startFollowUp({ date: "2027-02-10", shift: "T" }, true)
  f.followUps.push(first)
  assert.equal(first.phase, "left")
  assert.equal(liveIncident(f, incident, incident).status, "settled")
  f.followUps[2] = transitionFollowUp(first, { type: "reopen" }, incident)
  assert.equal(liveIncident(f, incident, incident).status, "opened")
  assert(f.followUps[2]!.log.includes("Reopened to find cover."))
})
test("returning to options clears the selected nurse", () => {
  const selected = transitionFollowUp(startFollowUp(gap), { type: "select", staffId: extraCoverOptions(base, gap, history)[0]!.staffId }, base)
  assert.equal(transitionFollowUp(selected, { type: "back" }, base).staffId, undefined)
})
