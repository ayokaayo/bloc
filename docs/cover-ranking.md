# Cover ranking

How Bloc turns a gap into a short, explained list of cover options, and how it asks for cover until the gap is filled. This is research track 3. It builds on [rules.md](rules.md) (what is allowed), [incidents.md](incidents.md) (what happens and how urgent it is) and [competitors.md](competitors.md) (what to copy and where to stand out). Weights and timeouts are assumptions, to tune with a supervisor.

## The job

**Input:** a gap, meaning a shift on a date that is short by one or more nurses, with its priority (P1 to P4) and notice class (N0 to N3) from [incidents.md](incidents.md).

**Output:** three to five options, best first. Each says who would cover, what it costs, what it uses up later in the month, and whether the nurse has to agree. Then a request loop that runs until someone says yes, or the supervisor decides to leave the gap.

Ranking alone is not enough. Under 5 days' notice nobody can be ordered in (L-NOTICE-5D), so the best option on paper is worthless if that nurse will not say yes. The ranking has to weigh what the rules allow, who is likely to agree, and what each choice does to the rest of the month.

## 1 · Candidate sources

Options are generated from five sources, in the order H-COVER-ORDER sets. The bands are a cost order, not a hard rule: an outside option comes first when every ward option does more damage to the rest of the month ([model.md](model.md), section 4).

| Band | Source | What happens | Typical cost |
| --- | --- | --- | --- |
| **A · Reshuffle** | **Move**: a nurse on the same day, on a shift above its target, moves to the short shift. **Swap**: a nurse working another day swaps with a nurse who is off today. | No extra hours. Uses up margin elsewhere. | € (none) |
| **B · Ward extra** | A ward nurse who is off works an extra shift: as hours still due if they are behind their target (F-HOURS-BALANCE), as flexibility hours (C-FLEX-BAG), or as paid overtime (L-OT-80H). | Extra hours for someone who knows the ward. | €€ (overtime +25 %, holiday +75 % or +100 %) |
| **C · Float pool** | A float nurse who is free that day. | Hospital staff, knows the hospital, may not know the ward. | €€ |
| **D · External** | An agency nurse or an external pool. A hand-off: Bloc posts the need and tracks the answer. Needs approval (H-AGENCY-APPROVAL). | Fast, dearest, cannot supervise a new graduate. | €€€ |
| **E · Leave it** | Run the shift as it is: below target is fine; below minimum needs a reason and notifies management (H-MIN-STAFF). | Always shown, last, so leaving the gap is a decision, not an accident. | Risk, not money |

## 2 · Filters and 3 · Order

Replaced by [model.md](model.md): what each rule does to an option (blocked, ask the nurse, supervisor's reason, management approval, rank) is in section 3, and the order options are compared in, without weights, is in section 4. The checks that catch most options:

| Check | Rule IDs | Typical catch |
| --- | --- | --- |
| On leave or unavailable | L-UNAVAILABLE, L-LEAVE-PAID, C-LEAVE-CONFIRMED | Nurse on vacation or sick |
| Rest before and after | L-REST-12H, L-WEEKLY-REST, H-NO-DOUBLE | An afternoon nurse asked for the next morning |
| Night limits | L-NIGHT-NO-OT, L-NIGHT-8H, L-PREGNANCY | A night-only nurse asked for an extra night as overtime |
| Hours | L-OT-80H, L-WEEK-48H, C-HOURS-YEAR, C-FLEX-BAG | Overtime cap reached |
| Notice | L-NOTICE-5D | Any gap under 5 days away: the nurse can say no |
| Sundays | C-SUNDAYS | A third Sunday in four |
| Pattern | H-PATTERN | A night-only nurse asked for a morning |
| Mix | H-SENIOR-NEWGRAD | Agency nurse as the only senior beside a new graduate |
| Streak | H-MAX-STREAK | A seventh day in a row |

**Never used:** sick leave history (F-NO-SICK-PENALTY), pregnancy, age, gender, or any attendance score.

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

**States:** Draft, Sent, then Accepted, Declined, Expired or Withdrawn; an acceptance is re-checked against the plan as it stands, then applied and notified. The gap closes only when the change is applied. Deadlines, two yeses at once and late answers are in [model.md](model.md), section 6.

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

## The suggestion and its effect on the month

The parked "recommended pick with a prognosis" idea is now part of the model: the first option is shown as **Suggested to ask first**, with an **Effect on the rest of the month** panel that compares the plan's figures with and without it, and with the next option. See [model.md](model.md), section 5, for what it shows and what it never claims.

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
