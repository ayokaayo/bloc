# Cover ranking

How Bloc turns a gap into a short, explained list of cover options, and how it asks for cover until the gap is filled. This is research track 3. It builds on [rules.md](rules.md) (what is allowed), [incidents.md](incidents.md) (what happens and how urgent it is) and [competitors.md](competitors.md) (what to copy and where to stand out). Weights and timeouts are assumptions, to tune with a supervisor.

## The job

**Input:** a gap, meaning a shift on a date that is short by one or more nurses, with its priority (P1 to P4) and notice class (N0 to N3) from [incidents.md](incidents.md).

**Output:** three to five options, best first. Each says who would cover, what it costs, what it uses up later in the month, and whether the nurse has to agree. Then a request loop that runs until someone says yes, or the supervisor decides to leave the gap.

Ranking alone is not enough. Under 5 days' notice nobody can be ordered in (L-NOTICE-5D), so the best option on paper is worthless if that nurse will not say yes. The ranking has to weigh what the rules allow, who is likely to agree, and what each choice does to the rest of the month.

## 1 · Candidate sources

Options are generated from five sources, in the order H-COVER-ORDER sets. The order is a cost and disruption band: an option from a lower band only outranks one from a higher band if the higher one is blocked or breaks a rule.

| Band | Source | What happens | Typical cost |
| --- | --- | --- | --- |
| **A · Reshuffle** | **Move**: a nurse on the same day, on a shift above its target, moves to the short shift. **Swap**: a nurse working another day swaps with a nurse who is off today. | No extra hours. Uses up margin elsewhere. | € (none) |
| **B · Ward extra** | A ward nurse who is off works an extra shift: as hours still due if they are behind their target (F-HOURS-BALANCE), as flexibility hours (C-FLEX-BAG), or as paid overtime (L-OT-80H). | Extra hours for someone who knows the ward. | €€ (overtime +25 %, holiday +75 % or +100 %) |
| **C · Float pool** | A float nurse who is free that day. | Hospital staff, knows the hospital, may not know the ward. | €€ |
| **D · External** | An agency nurse or an external pool. A hand-off: Bloc posts the need and tracks the answer. Needs approval (H-AGENCY-APPROVAL). | Fast, dearest, cannot supervise a new graduate. | €€€ |
| **E · Leave it** | Run the shift as it is: below target is fine; below minimum needs a reason and notifies management (H-MIN-STAFF). | Always shown, last, so leaving the gap is a decision, not an accident. | Risk, not money |

## 2 · Filters

Every candidate is placed into the plan and the whole month is re-checked. The result sorts it into one of three groups.

| Group | When | What the supervisor sees |
| --- | --- | --- |
| **Blocked** | Breaks any tier 1 rule | Hidden, with a count ("6 nurses can't: rest or leave"). |
| **Needs consent** | Breaks a tier 2 rule, or the shift is inside the 5-day notice window | Shown, marked "asks [name] to agree", with the compensation owed. |
| **Needs a reason** | Breaks a tier 3 rule | Shown, marked with the rule; the supervisor gives a reason to send it. |

The checks that matter most for cover:

| Check | Rule IDs | Typical catch |
| --- | --- | --- |
| On leave or unavailable | L-UNAVAILABLE, L-SICK-CERT, L-LEAVE-PAID, C-LEAVE-CONFIRMED | Nurse on vacation or sick |
| Rest before and after | L-REST-12H, L-WEEKLY-REST, H-NO-DOUBLE | An afternoon nurse asked for the next morning |
| Night limits | L-NIGHT-NO-OT, L-NIGHT-8H, L-PREGNANCY | A night-only nurse asked for an extra night as overtime |
| Hours | L-OT-80H, L-WEEK-48H, C-HOURS-YEAR, C-FLEX-BAG | Overtime cap reached |
| Notice | L-NOTICE-5D | Any gap under 5 days away: consent needed |
| Sundays | C-SUNDAYS | Covering a Sunday breaks 2 off in 4 |
| Mix | H-SENIOR-NEWGRAD | Agency nurse on a shift with a new graduate and no other senior |
| Streak | H-MAX-STREAK | A seventh day in a row |

## 3 · Scoring

Inside each band, options are scored on six factors, each from 0 to 1. The score is a weighted sum, but it is never shown as a number: the supervisor sees the reasons.

| Factor | Weight | What raises it | Inputs and rules |
| --- | --- | --- | --- |
| **Likely yes** | 30 % | Opted in to the call list, behind on hours, not asked recently, the shift sits next to a day they already work, more notice | P-CALL-LIST, hours due, last ask, the nurse's past answers when there is data |
| **Fairness** | 25 % | Fewest extra shifts, weekends, holidays and disruptions so far this year | F-EXTRA-SPREAD, F-WEEKENDS, F-HOLIDAYS, F-DISRUPTION, F-HOURS-BALANCE |
| **Month impact** | 20 % | Adds no new warnings later in the month, spends no other shift's margin, keeps Sundays free | Diff of the month's checks before and after, C-SUNDAYS, H-TARGET-STAFF |
| **Rest margin** | 10 % | More than the minimum rest either side, so a later change does not break it | Hours to the nearest L-REST-12H and L-WEEKLY-REST boundary |
| **Continuity** | 10 % | Knows the ward and its patients; the same nurse can cover the next days of the same absence | Ward nurse or float who worked here recently; consecutive gaps from one incident |
| **Preference** | 5 % | Prefers this shift type, did not ask for this day off | P-SHIFT, P-DAYS-OFF |

**Cost** sets the band and, inside band B, puts hours still due ahead of flexibility hours, ahead of overtime.

**Never used:** sick leave history (F-NO-SICK-PENALTY), pregnancy, age, gender, or any attendance score.

**Ties** break in this order: fewer warnings, lower cost, further behind on hours, asked least recently. For a shift change two nurses both asked for, seniority decides (C-SHIFT-SENIORITY).

**Priority changes the weights.** For a P1 gap (under 12 h), likely yes rises to 50 % and fairness drops to 15 %: speed matters most, and the fairness debt is recorded to be paid back later. For P3, fairness rises to 35 %.

## 4 · Explaining each option

Each option reads in plain words, with the reasons that ranked it and what it uses up. For example (names from the mock ward, dates from the January draft, numbers illustrative):

> **Gemma Batlle · extra shift · Wed 13, morning**
> Likely to say yes: on the call list, 16 h behind on hours, not asked this month.
> Fair: 1 extra shift this year, the ward average is 3.
> Uses: nothing later in the month.
> Asks Gemma to agree (under 5 days' notice). Paid as hours due, no overtime.

> **Jordi Casals · move from afternoon to morning · Wed 13**
> No extra hours. Afternoon drops from 5 to 4, its minimum: no margin left.
> Asks Jordi to agree (under 5 days' notice).

> **Agency nurse · Wed 13, morning**
> Needs management approval. Cannot supervise Jasmine (new graduate), who is on this shift: needs a reason.

Blocked nurses are summarised, not listed: "8 can't: 5 on leave, 2 resting after an afternoon, 1 at the overtime cap." That answers the supervisor's "what about...?" without a long list.

## 5 · The request loop

Once the supervisor picks an option, Bloc asks the nurse and tracks the answer.

**States:** Draft, Sent, Waiting, then Accepted, Declined or Timed out. An acceptance is re-checked against the plan as it stands at that moment, then applied. A decline or timeout moves to the next option.

**How many to ask at once** depends on priority:

| Priority | Mode | Timeout | Why |
| --- | --- | --- | --- |
| **P1** (under 12 h) | Ask the top 3 at once; first yes wins, the others get "covered, thanks" | 15 min | Speed beats fairness; the fairness debt is recorded |
| **P2** (under 72 h) | One at a time, in rank order | 2 h | Fair and calm, with time to spare |
| **P3** (later) | One at a time | 12 h, never at night | No rush; respects quiet hours |

**The message** says the shift, the date, why they were asked (in one line), the compensation, and the deadline. A nurse can answer yes, no, or "not this time" without giving a reason.

**Fallbacks**, in order, when the list runs out:

1. Re-rank with the options that needed a reason, if the supervisor allows.
2. Hand off to the float pool coordinator or the duty supervisor (nights and weekends).
3. Post to an external pool, with approval.
4. Leave the gap: below target with a note, below minimum with a reason and a notice to management (H-MIN-STAFF).

**Everything is logged** (L-RECORD): who was asked, when, the answer, who applied the change and why. That log is also the fairness ledger for the next ranking.

## 6 · Long absences

A sick leave of weeks makes many gaps from one incident. Bloc ranks the first gap as usual, then offers to extend the chosen cover to the next days if the same nurse stays valid (continuity), and marks shifts past the estimated end as at risk (H-SICK-HORIZON). Each extension is its own request: one yes does not commit a nurse to a week.

## Planned: the recommendation and its prognosis

A parked idea, not yet designed in detail. The top-ranked option is shown as **Recommended**, with a **Prognosis** panel beside it. Other names considered: Triage pick, Rx, Best fit.

- **Not a guess.** It is the first option from the ranking above, with the month impact factor promoted to the headline. No model predicts anything; the same inputs always give the same pick.
- **Lead with what it prevents later.** For example (names from the mock ward, facts illustrative): "Choosing Jordi keeps Pau under the hours cap on the 28th, protects Ainhoa's Sunday off and keeps a spare nurse on nights next week."
- **Show what the runner-up would cost.** "Neus would reach 7 days in a row."
- **A few high-level figures**, such as shifts with no spare left, Sundays at risk and overtime hours this month, before and after the choice.
- **Outside cover can be the pick.** When every internal option damages the month, the float pool or an external pool is recommended, with the reason shown.
- **Worded as "if nothing else changes"**, never as a probability.

The goal is to cover today while protecting the rest of the month, so each decision makes the next one easier. It is the "Create" column of the ERRC grid in [competitors.md](competitors.md) and belongs to the "choose cover" moment in [journey.md](journey.md).

## What the parked engine draft can reuse

The pushed branch `claude/domain-engine-draft` already has:

- **`checkPlan` and `compareChecks`**: re-check the whole month and diff violations before and after. This is the filter and the month impact factor.
- **`coverOptions`**: candidate generation for move, extra shift, float and agency, each placed into a copy of the plan. A good base for bands A to D.
- **Tests** for rest, nights, weekly rest, pregnancy, minimums, new graduates and demand changes.

What it needs before it is restored:

- Rule IDs and tiers from [rules.md](rules.md) instead of a hard or soft flag, and 1,726 h instead of 1,688 h.
- Weekly rest averaged over 14 days, not per calendar week; drop the 4-night cap, which no source supports.
- Swaps, band E, the notice and consent check, the overtime and flexibility split, and the factor scores above, in place of a single cost number.

## Open questions for a supervisor

- Who do you ask first today, and why them?
- Would nurses accept being asked by message from a tool, and how fast do they answer?
- Is it fair to ask three nurses at once when the shift is tonight?
- Should fairness be visible to nurses, or only to the supervisor?
