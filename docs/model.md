# Re-planning model

The decisions the workflow, the canvas and the prototype are built on. **Status: confirmed by the owner on 4 December 2026.** It settles the contradictions the review found between [incidents.md](incidents.md), [journey.md](journey.md), [cover-ranking.md](cover-ranking.md) and the canvas. Where this page and an older one disagree, this page wins.

Gaps and priority are code: `packages/domain/src/gaps.ts`, with tests. The rest is specification for the prototype.

## 1 · What counts as a gap

A shift has one of three problems, measured against the plan as published:

| Gap | When | What the supervisor must do |
| --- | --- | --- |
| **Shortage** | Fewer counted nurses than the minimum (H-MIN-STAFF). | Find cover, or escalate. Leaving it needs a reason and notifies nursing management. |
| **Fit** | Enough nurses, but a new graduate has no senior (H-SENIOR-NEWGRAD). | Find a senior, or move the graduate. |
| **Margin** | At or above the minimum, but below target and below what was published: an incident took the spare nurse. | Choose: restore it, or monitor it. Both are logged, so losing the spare is a decision, not an accident. |

A shift published at its minimum (5 in February, all on Sundays) is **tight, not a gap**: nothing changed since the plan was made. It shows as having no spare.

**Why below target counts.** The review found three answers to the same case: an afternoon going from 5 to 4 against a minimum of 4 and a target of 5 (now scenario A, Sergi's afternoon, in [scenarios.md](scenarios.md)). Treating it as a margin gap keeps the journey's story (the supervisor acts on it) and the incident taxonomy's priority, and gives the canvas one rule. Making the restore optional keeps the tool from treating every lost spare as an emergency.

## 2 · Priority

Priority comes from the gap and the time to the shift's start, never from the incident's type.

| Priority | Shortage or fit | Margin |
| --- | --- | --- |
| **P1 · Now** | Starts within 12 h, or under way | (none) |
| **P2 · Today** | Starts within 72 h | Starts within 12 h |
| **P3 · This week** | Starts later than 72 h | Starts within 72 h |
| **P4 · Monitor** | (none) | Starts later than 72 h |

A gap's priority rises as its shift gets closer. Shifts past the estimated end of a sick leave are **at risk** (H-SICK-HORIZON): shown, not counted as gaps, until the leave is confirmed or ends.

## 3 · How each rule is enforced

[rules.md](rules.md) says where a rule comes from. This table says what Bloc does with it. A rule's source does not decide its enforcement: a nurse cannot sign away a legal or agreement right just by saying yes (ET art. 3.5).

| Enforcement | What Bloc does | Rules |
| --- | --- | --- |
| **Block** | The option is never offered. Counted in the "can't" summary with its reason. | L-REST-12H, L-WEEKLY-REST, L-DAY-MAX, L-WEEK-48H, L-NIGHT-8H, L-NIGHT-NO-OT, L-NIGHT-ROTATION, L-NIGHT-HEALTH, L-PREGNANCY, L-UNAVAILABLE, L-BIRTH-20W, L-LEAVE-PAID, L-BREASTFEED, L-CARE-REDUCED, L-OT-80H (at the cap), L-SUBSTANTIAL, L-AGENCY-STRIKE, C-REST-12H, C-SUNDAYS, C-VACATION, C-LEAVE-CONFIRMED, H-NO-DOUBLE, H-STUDENTS |
| **Ask the nurse** | Offered as a request the nurse can refuse without a reason. Their yes is recorded with what they are owed. | L-NOTICE-5D (any change inside 5 days), L-OT-80H (overtime below the cap is voluntary), C-HOURS-YEAR (hours beyond the year are overtime), C-FLEX-BAG (only with 5 days' notice; inside it, a request), H-PATTERN (a shift outside their contract pattern) |
| **Supervisor's reason** | Offered, marked with the rule. The supervisor gives a reason to send it. | H-MAX-STREAK, H-SENIOR-NEWGRAD (when no senior can be found), H-COVER-ORDER, H-TARGET-STAFF (leaving a margin gap) |
| **Management approval** | Offered, but the request waits for nursing management. | H-AGENCY-APPROVAL, H-MIN-STAFF (leaving a shortage) |
| **Rank** | Never blocks. Orders the options and explains them. | F-WEEKENDS, F-EXTRA-SPREAD, F-HOURS-BALANCE, F-HOLIDAYS, F-NIGHTS, F-DISRUPTION, P-DAYS-OFF, P-SHIFT |
| **Never used** | Kept out of ranking and out of sight in cover. | F-NO-SICK-PENALTY: sick leave, pregnancy, age or attendance never rank anyone. |
| **Record only** | Shapes data or cost, not which option is allowed. | L-SICK-CERT, L-RETURN-CHECK, L-RECORD, C-HOURS-55, C-HOLIDAY-PAY, C-SICK-VACATION, C-SICK-PAY, C-EXTRA-DAYS, C-SHIFT-SENIORITY, C-CALENDAR, H-SICK-NOTICE, H-SICK-HOURS, P-CALL-LIST, P-VACATION-SPLIT |

C-SUNDAYS and C-VACATION are blocked, not asked, because we could not verify that a nurse can waive them. If the hospital confirms they can, they move to "Ask the nurse".

## 4 · Ordering cover options

No weights. Options are compared in this fixed order, and the first difference decides:

1. **Allowed.** Blocked options are out.
2. **Reachable.** For P1 and P2, nurses on the call list who can be reached now (P-CALL-LIST) come first. This is what the nurse declared, not a prediction of their answer.
3. **Effect on the rest of the month.** Fewer new problems later in the month: shortages, margins lost, rules touched, compared with the plan's figures before the choice (`figures.ts`).
4. **Fewer permissions.** No request beats a nurse's yes, which beats a supervisor's reason, which beats management approval.
5. **Cost.** A move within the ward, then hours still due, then flexibility hours, then overtime, then an agency nurse.
    - **Among agency nurses** fairness does not apply. They are compared by how well they know the ward (shifts here in the last 12 months), then how fast they usually confirm, then their rate. A cheaper nurse who has never worked here is not the better fit.
6. **Fairness**, in this order: fewest extra shifts this year (F-EXTRA-SPREAD), then furthest behind on their hours (F-HOURS-BALANCE), then fewest weekends worked this year (F-WEEKENDS), then fewest changes in the last 30 days (F-DISRUPTION).
7. **Preference.** Preferred shift type, days not asked off (P-SHIFT, P-DAYS-OFF).
8. **Ties.** Asked least recently, then a stable order.

In scenario A this puts Ainhoa first: the move from the morning loses at step 3, the four volunteers tie on steps 4 and 5, and she is furthest behind on her hours among those with 1 extra shift. Worked through in [scenarios.md](scenarios.md).

Because effect on the month (3) comes before cost (5), an agency nurse is suggested over a ward nurse when every ward option damages the month. That is the threshold the review asked for.

## 5 · Best fit, and what it changes

The first option is marked **Best fit**, with a panel titled **What it changes**. It replaces the parked "recommended pick with a prognosis" idea. "Best fit" alone does not say best for what, so it always comes with its reason in one line, and the nurse is always asked, never told.

- **What it shows:** the plan's figures (shifts below minimum, shifts with no spare, rules touched, extra and outside shifts) now, if this option is applied, and if the gap is left. Each change is linked to its dates on the roster.
- **Why it is the best fit,** in one line under the badge, always: the first step of the order above where it beat the next option, such as "Leaves Thursday's spare nurse in place".
- **If [name] says no:** what the next option would change. Recalculated whenever the plan changes.
- **Worded as "if nothing else changes".** Arithmetic on the plan, never a probability. When a sick leave's end is uncertain, the figures show both: the leave ends as estimated, or runs on.
- **No clean option.** When every option needs a reason or an approval, Bloc says so before showing them, and never suggests breaking a blocked rule.
- **P1 with several nurses asked at once:** the best fit is a group of up to 3, and the panel shows the worst case among them.

## 6 · A request, from sent to applied

| State | Meaning |
| --- | --- |
| **Draft** | Option chosen, not yet sent. |
| **Sent** | The nurse has the shift, the date, why they were asked, what they are owed and a deadline. |
| **Accepted / Declined / Expired / Withdrawn** | Their answer, or none by the deadline, or the supervisor cancelled it. A decline needs no reason. |
| **Re-checked** | An acceptance is checked against the plan as it stands now. If it no longer fits, the nurse is told, and the next option is offered. |
| **Applied** | The plan changes, as a new version of it. The gap closes only here, not when a nurse says yes. |
| **Notified** | The nurse and the shift's team are told. |

- **Deadline:** the priority's timeout (P1 15 min, P2 2 h, P3 12 h, never at night), and never later than 1 h before the shift starts.
- **Two yeses at once:** the first one applied wins; the other nurse is thanked and told the shift is covered.
- **A yes after the deadline or after cover is found:** thanked, not applied.
- **Contact hours:** no requests during a nurse's stated quiet hours, except P1 to nurses who opted in for it.
- **Unresolved:** a gap with no cover keeps an owner and a time to look again. Escalating is logged, but the gap stays open until it is covered or left with a reason.
- **Starts short (contingency):** when no cover is applied by 1 h before the shift, the latest deadline, the gap escalates on its own to the agency, with management's approval. If the shift starts without cover, it runs short: nursing management is told, and what was tried is logged. What the team does on the floor, such as sharing out patients or closing beds, is clinical and out of scope.

## 7 · Out of hours

Nights, weekends and holidays run the same flow, owned by the duty supervisor. Every gap and request shows its owner. In the morning, the ward supervisor sees a short handover: what happened, what is still open, who is waiting for an answer.

## Decisions

- **Confirmed:** a margin gap is optional to restore; the supervisor restores or monitors it (section 1).
- **Confirmed:** Sundays and vacation are blocked until the hospital says nurses can waive them (section 3).
- **Confirmed:** the top option is marked "Best fit", always with its one-line reason, and its panel is titled "What it changes" (section 5).
