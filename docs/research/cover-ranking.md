# Cover ranking

> **Appendix: desk research.** Written before the workflow was settled and kept as background. Where it differs from [model.md](../model.md) or [workflow.md](../workflow.md), those win.

How Bloc turns a gap into a short, explained list of cover options, and how it asks for cover until the gap is filled. This is research track 3. It builds on [rules.md](../rules.md) (what is allowed), [incidents.md](incidents.md) (what happens and how urgent it is) and [competitors.md](competitors.md) (what to copy and where to stand out). The fixed ranking order and request timeouts are assumptions to validate with a manager. [model.md](../model.md) defines them; this page explains their rationale and examples.

## The job

**Input:** a shift with a shortage, fit or margin gap, and its priority (Now, Soon, This week or Later) from [model.md](../model.md). A gap may need more than one nurse. Notice classes in [incidents.md](incidents.md) describe the circumstances, not additional workflow branches.

**Output:** three to five options, best first. Each says who would cover, what it costs, what it uses up later in the month, and whether the nurse has to agree. Then a request loop that keeps the remaining need visible until cover is applied, the need changes or the manager leaves it open.

Ranking alone is not enough. Under 5 days' notice nobody can be ordered in (L-NOTICE-5D), so the best option on paper is worthless if that nurse will not say yes. The ranking compares what the rules allow, who has declared that they can be reached, and what each choice does to the rest of the month.

## 1 · Candidate sources

Ward moves, ward extra shifts and agency nurses appear in one ranked list, with leave open last. These bands describe option types and cost, not successive stages: an outside option comes first when every ward option does more damage to the rest of the month ([model.md](../model.md), section 4).

| Band | Source | What happens | Typical cost |
| --- | --- | --- | --- |
| **A · Reshuffle** | **Move**: a nurse moves from another shift to the affected one; the preview shows any margin or coverage lost at the source. **Swap**: a nurse working another day swaps with a nurse who is off today. | No extra hours. Uses up margin elsewhere. | € (none) |
| **B · Ward extra** | A ward nurse who is off works an extra shift: as hours still due if they are behind their target (F-HOURS-BALANCE), as flexibility hours (C-FLEX-BAG), or as paid overtime (L-OT-80H). | Extra hours for someone who knows the ward. | €€ (extra-hours and holiday terms in rules.md) |
| **C · Agency** | An agency nurse from the short list. Ranked alongside ward nurses; the manager approves the displayed cost when choosing one (H-AGENCY-APPROVAL). | Finite availability; cannot supervise a new graduate. | €€€ |
| **D · Leave it** | Run the shift as it is: a lost margin is logged; a shortage or fit gap needs the manager's reason (H-MIN-STAFF, H-SENIOR-NEWGRAD). | Always shown, last, so leaving the gap is a decision, not an accident. | Risk, not money |

## 2 · Filters and 3 · Order

Defined in [model.md](../model.md): what each rule does to an option (blocked, needs the nurse's yes, needs the manager's confirmation, ranks) is in section 3, and the order options are compared in, without weights, is in section 4. The checks that catch most options:

| Check | Rule IDs | Typical catch |
| --- | --- | --- |
| On leave or unavailable | L-UNAVAILABLE, L-LEAVE-PAID, C-LEAVE-CONFIRMED | Nurse on vacation or sick |
| Rest before and after | L-REST-12H, L-WEEKLY-REST, H-NO-DOUBLE | An afternoon nurse asked for the next morning |
| Night limits | L-NIGHT-NO-OT, L-NIGHT-8H, L-PREGNANCY | A night-only nurse asked for an extra night as overtime |
| Hours | L-OT-80H, L-WEEK-48H, C-HOURS-YEAR, C-FLEX-BAG | Overtime cap reached |
| Notice | L-NOTICE-5D | Any gap under 5 days away: the nurse can say no |
| Sundays | C-SUNDAYS | A third Sunday in four |
| Pattern | H-PATTERN | A night-only nurse asked for a morning |
| Fit | H-SENIOR-NEWGRAD | Agency nurse as the only senior beside a new graduate |
| Streak | H-MAX-STREAK | A seventh day in a row |

**Never used:** sick leave history (F-NO-SICK-PENALTY), pregnancy, age, gender, or any attendance score.

## 4 · Explaining each option

Each option reads in plain words, with the reasons that ranked it and what it changes. From scenario A in [scenarios.md](../scenarios.md), Wednesday 10 February, afternoon, computed from the data:

> **Ainhoa Larrañaga · extra shift · Wed 10, afternoon** · Best fit
> Furthest behind on her hours (112 h of a 132 h pace this month), 1 extra shift this year.
> What it changes: the month back to 5 shifts with no spare. Paid as hours still due, no overtime.
> Asks Ainhoa to agree (under 5 days' notice).

> **Sofia Rossi · move from this morning to the afternoon · Wed 10**
> No extra hours. This morning drops from 6 to 5: no spare left. The month keeps 6 shifts with no spare.
> Asks Sofia to agree (under 5 days' notice).

> **Agency · Wed 10, afternoon**
> Ranks below reachable ward call-list options for this Soon gap.

Blocked nurses are summarised, not listed, such as "9 can't: 4 would break their rest, 4 night nurses who would also break rest, 1 on leave". That answers the manager's "what about...?" without a long list.

## 5 · The request loop

Once the manager picks an option, Bloc asks the nurse and tracks the answer.

**Request states:** Sent, Answered and Applied. Yes, no, timeout and withdrawal are outcomes within that lifecycle. A yes is re-checked before applying; only meeting the shift's need closes the gap. Several suitable acceptances may be needed. Once the need is met, remaining requests are withdrawn and surplus respondents thanked.

**How many to ask at once** depends on the gap's priority, not the incident's type. Now can ask a group of up to 3; other priorities ask one at a time, repeating for the remaining need after each apply. Priority thresholds, response deadlines, quiet hours and the final-hour/in-shift exception are defined in [model.md](../model.md), sections 2 and 6. A deadline must still be in the future when a late incident is reported.

**The message** says the shift, the date, why they were asked (in one line), the compensation and the deadline. A nurse can say no without giving a reason.

**When cover falls through:** recalculate the same list. Agency and options needing the manager's confirmation are already in it. The manager may pick another option or leave the gap open. A left-open gap can be reopened; if a shortage or fit gap remains at the actual shift start, log it and continue seeking cover during the shift. Clinical responses are outside scope.

**Everything is logged** (L-RECORD): who was asked, when, the answer, who applied the change and why. That log is also the fairness ledger for the next ranking.

## 6 · Long absences

A sick leave of weeks makes many gaps from one incident. Each affected shift goes through the same flow, with its own remaining need. Shifts past the estimated end are marked at risk (H-SICK-HORIZON), then reassessed when the incident is updated. One yes does not commit a nurse to a week. Offering the same nurse across several dates is a possible later enhancement, not a requirement of the approved workflow.

## Best fit, and what it changes

The parked "recommended pick with a prognosis" idea is now part of the model: the first option is marked **Best fit**, with its reason in one line, and a **What it changes** panel that compares the plan's figures with and without it, and with the next option. See [model.md](../model.md), section 5, for what it shows and what it never claims.

## What the parked engine draft can reuse

The branch `claude/domain-engine-draft` is a reference for candidate-generation ideas, not an engine to restore wholesale. The current domain package already has a whole-plan check, figures, gaps and priorities. Cover ranking and request handling are still to be built.

Port only functions needed by the chosen scenarios, checking them against [model.md](../model.md). The draft used old annual hours, omitted Sunday, streak, consent and margin rules, and could describe a change as safe when it worsened an existing breach. The fixed comparison order replaces its cost score. Each applied option must reassess all affected shifts and preserve any remaining need.

## Open questions for a manager

- Who do you ask first today, and why them?
- Would nurses accept being asked by message from a tool, and how fast do they answer?
- Is it fair to ask three nurses at once when the shift is tonight?
- Should fairness be visible to nurses, or only to the manager?
