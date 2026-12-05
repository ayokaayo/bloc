# Alternatives

[Open the two interactive storyboards](/prototype/alternatives).

The brief asks for **two alternative directions at low fidelity**. We interpret that as rough screens that make a different interaction model tangible: real scenario content, a few clickable transitions and visible decision states, without a complete product or production styling. Both have three grayscale screens. Their local sketch state is separate from the main prototype.

Codex and Claude each conceived, implemented and checked one direction. The comparison is about where the manager starts and how the work is organised, not a visual reskin. Strengths and weaknesses are hypotheses, not user-research findings.

| | Chosen · Roster workspace | A · Guided worklist (Codex) | B · Plan futures (Claude) |
| --- | --- | --- | --- |
| Starts from | The month and its shifts | The next incident requiring a decision | Alternative outcomes of the incident |
| Main interaction | Explore the roster beside a decision panel | Follow a suggested action, then return to the queue | Compare draft outcomes, pursue one, then apply it to the live plan |
| Month impact | The surrounding roster and computed figures remain visible | Compact figures; a comparison opens on demand | The same figures appear on every draft |
| Likely strength | Connect the local incident with its neighbours | Resume quickly after interruption | Compare consequences before committing |
| Likely weakness | More to scan | Anchoring on the suggestion; wider effects are less visible | More comparison effort; draft/version language may feel abstract |
| Deliverable | Clickable scenario prototype | Three rough screens and response recovery | Three rough screens and response recovery |

## Shared task

Both explore [scenario A](scenarios.md): Sergi cannot work the afternoon of 10 February. Staffing falls from 5 to 4, minimum 4, target 5. This is a margin gap, not a shortage. February's no-spare shifts rise from 5 to 6.

- Ainhoa's extra shift restores afternoon coverage to 5 and no-spare shifts to 5, with 8 h paid as hours still due.
- Moving Sofia restores the afternoon but drops the morning from 6 to 5; no-spare shifts stay at 6.
- A nurse's yes is an agreement. Only a reviewed, applied change updates the live plan.
- Ainhoa declining leads to Jordi as the next illustrated option.

Figures and checks in the sketches are scenario illustrations, not a second planning engine.

## A · Guided worklist

**Author: Codex.** The manager starts with a queue of decisions. One incident becomes one action card.

1. **What needs me next?** A worklist card states the gap, priority and shift. Pending requests remain visible but leave the action queue.
2. **What should I do?** One suggested action leads: ask Ainhoa. Coverage, monthly no-spare shifts and extra hours explain the impact. A comparison reveals why moving Sofia costs a spare elsewhere.
3. **What happens next?** The request waits; a yes opens the apply step. A no returns the gap to the queue with Jordi suggested. Leaving the margin gap open stays a recorded, visible decision.

**Try:** Review next action → Compare with moving Sofia → Send request → Simulate decline → Send to Jordi → Simulate yes → Apply accepted cover. Reset also lets the reviewer try leaving the gap open.

**What we would test:** after an interruption and a decline, can a manager resume correctly and explain why the morning move is worse for the month?

**Stress case:** the storyboard includes an annotation for scenario B. A Sunday-night shortage starts with agency choices after ward options are ruled out; unanswered requests remain actionable through shift start. This is an annotated variation, not another implemented flow.

## B · Plan futures

**Author: Claude.** The manager compares possible outcomes before pursuing one. Requests sit on drafts, visually separated from the live plan.

1. **Compare futures:** leave the gap open, move Sofia or add Ainhoa. Every draft shows afternoon staffing, morning staffing and February's no-spare shifts.
2. **Pursue one:** the request waits on its draft. The live plan still has 4 afternoon nurses, at minimum with no spare.
3. **Apply or try another:** a yes requires re-check and apply. A no closes Ainhoa's draft and introduces Jordi. Applying Sofia explicitly leaves the new morning margin gap visible.

**Try:** pursue Ainhoa → simulate no → pursue Jordi → simulate yes → re-check → apply. Reset and pursue Sofia to see the remaining morning gap.

**What we would test:** do managers notice the morning consequence without prompting, distinguish drafts from the live plan and recover after a decline? Does the draft/version language help or slow them down?

## Why keep the roster workspace?

The worklist makes the next action clear. Plan futures makes comparisons explicit. The chosen design keeps the incident and the surrounding month together while the manager decides. It combines a recommendation and its impact with direct roster inspection, without requiring the manager to track several drafts.

That choice still needs validation with managers. The alternatives are credible tradeoffs, not deliberately weaker examples.
