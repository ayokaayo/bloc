# CONTEXT.md

Domain context for Bloc. Facts here are working assumptions for the prototype; see `docs/assumptions.md` for what is assumed and why.

## Setting

- A private hospital in Catalonia, Spain.
- One surgical inpatient ward, 32 beds.
- Main user: the nurse manager, who plans the month, handles every incident and approves agency cover on the spot.

## Shifts and minimums

| Shift | Time (8h) | Minimum nurses |
| --- | --- | --- |
| Morning (M) | 07:00–15:00 | 5 |
| Afternoon (T) | 15:00–23:00 | 4 |
| Night (N) | 23:00–07:00 | 3 |

## Staff

30 nurses count towards minimums:

- 20 full-time on a rotating morning/afternoon pattern. 3 of them are pregnant, restricted by occupational health to mornings only.
- 8 night-only.
- 2 new graduates, who need a senior nurse on the same shift.

Plus 2 nursing students, who never count towards minimums.

Ward and agency nurses appear in one ranked list. The agency has 12 nurses, of whom only 2 to 4 are free on any given day. The manager approves the cost when choosing one. An agency nurse can rank first when ward cover would damage the rest of the month. Agency nurses cannot supervise a new graduate.

## Rules

[Rules and evidence](docs/rules.md) records each rule's source and research status. The sources fall into five tiers: law, collective agreement, hospital policy, fairness and preferences. The working labour framework is Spanish law and the Catalan private health agreement, as documented there.

A source tier does not decide whether a rule can be overridden. [The approved model](docs/model.md) assigns enforcement per rule:

- **Blocked:** never offered. Examples include insufficient rest, unavailable staff, breaching the Sunday-off rule, changing confirmed vacation, double shifts and counting students as nurses. A nurse's yes or manager's reason does not bypass a block.
- **Needs the nurse's yes:** a voluntary request, with compensation recorded where owed. Examples include short-notice cover, overtime within the allowed limit and a one-off shift outside the contract pattern.
- **Needs the manager's confirmation:** a reason for a permitted policy exception or the displayed cost of an agency nurse. Leaving a shortage or fit gap needs a reason; leaving a margin gap is simply logged.
- **Ranks:** fairness and preferences order allowed options. The fixed comparison order is in the model; it does not use a predicted probability of acceptance.

The prototype uses hospital-set minimums of 5 / 4 / 3 and targets of 6 / 5 / 4. Demand incidents can change the minimum and move the target with it. Skills beyond the new-graduate/senior requirement are not modelled.

## Planning cycle

- The monthly plan is published by the 20th of the previous month.
- The prototype uses February 2027 as the published plan, with January as worked history.
- Once the month starts, incidents (sick leave, absences, demand changes, training, conflicts) force re-planning, including during a shift.
- The five steps are report, impact, options, ask and apply. One incident can affect several shifts, and one shift can need several nurses.
- Gaps are shortage, fit or lost margin, measured against current need. Priority is Now, Soon, This week or Later, based on the gap and the clock. A shift published at its minimum is tight, not a new gap.
- Applying cover re-checks every affected shift. Partial cover and problems created elsewhere remain visible. An update that removes the need withdraws outstanding requests.
- An unresolved shortage or fit gap is recorded at the actual shift start, or when it arises during the shift. Seeking cover continues; clinical responses are outside scope.

[The workflow](docs/workflow.md) is the source for branches and states; [the model](docs/model.md) is the source for gap definitions, enforcement, ranking and request behaviour.

## Out of scope

- Nursing assistants (TCAE), clinical responses on the floor, payroll and building a base-plan optimiser are excluded.
