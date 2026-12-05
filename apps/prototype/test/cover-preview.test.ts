import { test } from "node:test"
import assert from "node:assert/strict"
import { publishedPlan } from "@bloc/domain"
import { coverPreview } from "../src/screens/workspace/cover-preview.ts"
import { applyOption, OPTIONS, SCENARIO } from "../src/screens/workspace/options.ts"
import { staffedOn } from "../src/screens/workspace/model.ts"
import type { Flow } from "../src/screens/workspace/Panel.tsx"
const plan = { ...publishedPlan, assignments: publishedPlan.assignments.filter(a => !(a.staffId === "n12" && a.date >= SCENARIO.start && a.date <= SCENARIO.end)) }
const flow = (chosen = "n13"): Flow => ({ followUps: [], activeFollowUp: undefined, step: "options", reported: true, chosen, declined: [], outcome: undefined, draft: { ...SCENARIO }, source: "app", seen: true, asked: false, answer: undefined, withdrawn: false, view: "roster", doc: undefined, profile: "feb-01" })
test("preview adds cover without changing the actual plan", () => {
  const before = JSON.stringify(plan), preview = coverPreview(flow(), plan)!
  assert.equal(preview.affectedId, "n12"); assert.equal(preview.candidateId, "n13")
  assert.equal(staffedOn(preview.after, "2027-02-10", "T"), 5)
  assert.equal(JSON.stringify(plan), before)
})
test("moves preview the destination and the lost source shift", () => {
  for (const [id, sourceDate] of [["n11", "2027-02-11"], ["n17", "2027-02-10"]]) {
    const preview = coverPreview(flow(id), plan)!
    assert.equal(staffedOn(preview.after, "2027-02-10", "T"), 5)
    assert.equal(staffedOn(preview.after, sourceDate!, "M"), 5)
    assert(preview.dates.includes(sourceDate!))
  }
})
test("agency is previewable, waiting stays proposed, applying removes the preview", () => {
  const f = flow("f5"); assert.equal(coverPreview(f, plan)!.candidateId, "f5")
  f.step = "waiting"; f.asked = true; assert.equal(coverPreview(f, plan)!.status, "Waiting for an answer")
  f.outcome = "covered"; f.step = "applied"; assert.equal(coverPreview(f, plan), undefined)
})
test("a follow-up to Meritxell's knock-on pins Meritxell, not Sergi", () => {
  const f = flow("n11"); f.outcome = "covered"; f.step = "overview"; f.activeFollowUp = "2027-02-11:M"
  f.followUps = [{ gap: { date: "2027-02-11", shift: "M" }, staffId: "n04", phase: "ask", declined: [], log: [], version: undefined }]
  const preview = coverPreview(f, applyOption(plan, OPTIONS.find(o => o.id === "n11")!))!
  assert.equal(preview.affectedId, "n11"); assert.equal(preview.target.date, "2027-02-11")
  f.followUps[0]!.phase = "covered"; assert.equal(coverPreview(f, plan), undefined)
})
