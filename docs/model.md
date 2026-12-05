# Re-planning model

The decisions the workflow, the canvas and the prototype are built on. **Status: confirmed by the owner on 4 December 2026, tightened on 5 December.** Where this page and the earlier research ([incidents.md](incidents.md), [journey.md](journey.md), [cover-ranking.md](cover-ranking.md)) disagree, this page wins. The research still says supervisor, duty supervisor, nursing management and P1 to P4: read manager, and Now to Later.

Gaps and priority are code: `packages/domain/src/gaps.ts`, with tests. The rest is specification for the prototype.

## 1 · What counts as a gap

A shift has one of three problems, measured against **what the shift needs now**: its minimum and its target, which an incident can change.

| Gap | When | What the manager must do |
| --- | --- | --- |
| **Shortage** | Fewer counted nurses than the minimum (H-MIN-STAFF). | Find cover. Leaving it needs a reason. |
| **Fit** | Enough nurses, but a new graduate has no senior (H-SENIOR-NEWGRAD). | Find a senior, or move the graduate. Leaving it needs the manager's reason. |
| **Margin** | At or above the minimum, but below target and with less spare than when the plan was published. | Cover it or leave it. Both are logged, so losing the spare is a decision, not an accident. |

Two things open a gap:

- **A nurse cannot work a shift:** sick leave, an absence, a training day, a schedule conflict. The shift has one nurse fewer.
- **The need on a shift changes:** more patients or heavier care raise its minimum, and its target moves with it, one above. The shift has the same nurses but needs more. When the need drops instead, nothing opens: the shift simply shows a spare.

One incident can open several gaps, such as a week of sick leave. Each gap belongs to a shift and may need more than one nurse. Each is handled on its own, and the effect of one cover on the others is part of "what it changes" (section 5). After applying a change, reassess every affected shift, including a shift a nurse moved from. Partial cover leaves the remaining need open; one covered gap does not mean the whole month is covered. An incident update that removes the need withdraws outstanding requests for it.

A shift published at its minimum (5 in February, all on Sundays) is **tight, not a gap**: nothing changed since the plan was made. It shows as having no spare.

**Why below target counts.** An afternoon going from 5 to 4 against a minimum of 4 and a target of 5 (scenario A, Sergi's afternoon, in [scenarios.md](scenarios.md)) is still safe, but one more absence makes it a shortage. Showing it as a margin gap lets the manager act early; letting them leave it keeps the tool from treating every lost spare as an emergency.

## 2 · Priority

Priority comes from the gap and the time to the shift's start, never from the incident's type. The names say when to act, not when the shift is.

| Priority | Shortage or fit | Margin |
| --- | --- | --- |
| **Now** | Starts within 12 h, or under way | (none) |
| **Soon** | Starts within 72 h | Starts within 12 h |
| **This week** | Starts later than 72 h | Starts within 72 h |
| **Later** | (none) | Starts later than 72 h |

A gap's priority rises as its shift gets closer, also when it was left open. Shifts past the estimated end of a sick leave are **at risk** (H-SICK-HORIZON): shown with the impact, not counted as gaps. When the leave is confirmed, runs on or ends early, the incident is updated and goes through the flow again.

## 3 · How each rule is enforced

[rules.md](rules.md) says where a rule comes from. This table says what Bloc does with it. A rule's source does not decide its enforcement: a nurse cannot sign away a legal or agreement right just by saying yes (ET art. 3.5).

| Enforcement | What Bloc does | Rules |
| --- | --- | --- |
| **Blocked** | The option is never offered. Counted in the "can't" summary with its reason. | L-REST-12H, L-WEEKLY-REST, L-DAY-MAX, L-WEEK-48H, L-NIGHT-8H, L-NIGHT-NO-OT, L-NIGHT-ROTATION, L-NIGHT-HEALTH, L-PREGNANCY, L-UNAVAILABLE, L-BIRTH-20W, L-LEAVE-PAID, L-BREASTFEED, L-CARE-REDUCED, L-OT-80H (at the cap), L-SUBSTANTIAL, L-AGENCY-STRIKE, C-REST-12H, C-SUNDAYS, C-VACATION, C-LEAVE-CONFIRMED, H-NO-DOUBLE, H-STUDENTS |
| **Needs the nurse's yes** | Offered as a request the nurse can refuse without a reason. Their yes is recorded with what they are owed. | L-NOTICE-5D (any change inside 5 days), L-OT-80H (overtime below the cap is voluntary), C-HOURS-YEAR (hours beyond the year are overtime), C-FLEX-BAG (only with 5 days' notice; inside it, a request), H-PATTERN (a shift outside their contract pattern) |
| **Needs the manager's confirmation** | Offered, marked with the rule. The manager confirms on the spot, before the request goes out: a reason, or for an agency nurse the cost shown. Nothing waits for anyone else. | H-MAX-STREAK, H-SENIOR-NEWGRAD (when no senior can be found), H-COVER-ORDER, H-AGENCY-APPROVAL, H-MIN-STAFF (leaving a shortage) |
| **Ranks** | Never blocks. Orders the options and explains them. | F-WEEKENDS, F-EXTRA-SPREAD, F-HOURS-BALANCE, F-HOLIDAYS, F-NIGHTS, F-DISRUPTION, P-DAYS-OFF, P-SHIFT |

- **Never used to rank anyone:** sick leave, pregnancy, age or attendance (F-NO-SICK-PENALTY).
- **Leaving a margin gap** needs no reason: it is logged (H-TARGET-STAFF).
- **Rules that only shape data or cost** change no option and have no level here: L-SICK-CERT, L-RETURN-CHECK, L-RECORD, C-HOURS-55, C-HOLIDAY-PAY, C-SICK-VACATION, C-SICK-PAY, C-EXTRA-DAYS, C-SHIFT-SENIORITY, C-CALENDAR, H-SICK-NOTICE, H-SICK-HOURS, P-CALL-LIST, P-VACATION-SPLIT.

C-SUNDAYS and C-VACATION are blocked, not asked, because we could not verify that a nurse can waive them. If the hospital confirms they can, they move to "Needs the nurse's yes".

## 4 · Ordering cover options

No weights. Options are compared in this fixed order, and the first difference decides:

1. **Allowed.** Blocked options are out.
2. **Reachable.** For Now and Soon gaps, nurses on the call list who can be reached now (P-CALL-LIST) come first. This is what the nurse declared, not a prediction of their answer.
3. **Effect on the rest of the month.** Fewer new problems later in the month: shortages, margins lost, rules touched, compared with the plan's figures before the choice (`figures.ts`).
4. **Fewer permissions.** No request beats a nurse's yes, which beats an option that also needs the manager's confirmation.
5. **Cost.** A move within the ward, then hours still due, then flexibility hours, then overtime, then an agency nurse.
    - **Among agency nurses** fairness does not apply. They are compared by how well they know the ward (shifts here in the last 12 months), then how fast they usually confirm, then their rate. A cheaper nurse who has never worked here is not the better fit.
6. **Fairness**, in this order: fewest extra shifts this year (F-EXTRA-SPREAD), then furthest behind on their hours (F-HOURS-BALANCE), then fewest weekends worked this year (F-WEEKENDS), then fewest changes in the last 30 days (F-DISRUPTION).
7. **Preference.** Preferred shift type, days not asked off (P-SHIFT, P-DAYS-OFF).
8. **Ties.** Asked least recently, then a stable order.

In scenario A this puts Ainhoa first: the move from the morning loses at step 3, the four volunteers tie on steps 4 and 5, and she is furthest behind on her hours among those with 1 extra shift. Worked through in [scenarios.md](scenarios.md).

Because effect on the month (3) comes before cost (5), an agency nurse is suggested over a ward nurse when every ward option damages the month. Agency nurses are options in the same list, never a separate escalation step: the manager approves the cost when choosing one.

**Leave it open** is always the last option, so the manager sees what covering would cost before deciding not to.

## 5 · Best fit, and what it changes

The first option is marked **Best fit**, with a panel titled **What it changes**. It replaces the parked "recommended pick with a prognosis" idea. "Best fit" alone does not say best for what, so it always comes with its reason in one line, and the nurse is always asked, never told.

- **What it shows:** the plan's figures (shifts below minimum, shifts with no spare, rules touched, extra and outside shifts) now, if this option is applied, and if the gap is left. Each change is linked to its dates on the roster.
- **Why it is the best fit,** in one line under the badge, always: the first step of the order above where it beat the next option, such as "Leaves Thursday's spare nurse in place".
- **If [name] says no:** what the next option would change. Recalculated whenever the plan changes.
- **Worded as "if nothing else changes".** Arithmetic on the plan, never a probability. When a sick leave's end is uncertain, the figures show both: the leave ends as estimated, or runs on.
- **No clean option.** When every option needs the manager's confirmation, Bloc says so before showing them, and never suggests breaking a blocked rule.
- **A Now gap with several nurses asked at once:** the best fit is a group of up to 3, and the panel shows the worst case among them.

## 6 · A request, from sent to applied

| State | Meaning |
| --- | --- |
| **Sent** | The nurse has the shift, the date, why they were asked, what they are owed and a deadline. |
| **Answered** | Yes, no, or nothing by the deadline. A no needs no reason. A request the manager withdraws closes like a no. |
| **Applied** | A yes is first re-checked against the plan as it stands now. If it still fits, the plan changes, as a new version, and the nurse and the shift's team are told. The gap closes only when the shift's need is met, not when a nurse says yes. Partial cover leaves the remaining need open and returns to options. If it no longer fits, the nurse is told and the next option is offered. |

- **Deadline:** set by the priority (Now 15 min, Soon 2 h, This week 12 h; Later uses 12 h when the manager chooses to request cover), within contact hours. Before the final hour, cap it at 1 h before the start. In the final hour or during the shift, use an urgent deadline 15 min from now, capped at the shift's end. A new request never has a deadline already in the past; the start of the shift does not end the search.
- **Several yeses:** re-check and apply each against the remaining need. If two nurses are needed, two suitable acceptances can be applied. Once the need is met, withdraw outstanding requests and thank surplus respondents without applying them. For a single vacancy, the first suitable acceptance applied wins.
- **A yes after the deadline or after cover is found:** thanked, not applied.
- **Contact hours:** no requests during a nurse's stated quiet hours, except Now requests to nurses who opted in for them.
- **Unresolved during the shift (contingency):** at the actual start, record any unresolved shortage or fit gap as “Shift running with an unresolved gap”, including gaps waiting for an answer or deliberately left open. The same applies to a gap that arises during the shift. Log what was tried and continue seeking cover until the need is met or the shift ends. Clinical measures on the floor are out of scope.

## Decisions

- **Confirmed, 4 December:** Sundays and vacation are blocked until the hospital says nurses can waive them (section 3).
- **Confirmed, 4 December:** the top option is marked "Best fit", always with its one-line reason, and its panel is titled "What it changes" (section 5).
- **Confirmed, 5 December, the tightening:**
  - One role, the manager. The split between a ward supervisor, a duty supervisor and nursing management was ours, not the brief's. The manager approves an agency nurse on the spot.
  - Gaps are measured against what the shift needs now, so a change in demand opens gaps like an absence does.
  - A margin gap goes through the same options as any gap, with "leave it open" as one of them. This replaces "restore or monitor". Leaving a margin gap needs no reason.
  - Agency nurses are ranked options, not an escalation step.
  - Four enforcement levels instead of seven, three request states instead of nine.
  - Priorities are named Now, Soon, This week and Later, not P1 to P4, so they no longer read like the preference rule IDs (P-).
