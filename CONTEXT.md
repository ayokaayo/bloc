# CONTEXT.md

Domain context for Bloc. Facts here are working assumptions for the prototype; see `docs/assumptions.md` for what is assumed and why.

## Setting

- A private hospital in Catalonia, Spain.
- One surgical inpatient ward, 32 beds.
- Main user: the ward nurse supervisor, who plans the month and handles daily incidents.

## Shifts and minimums

| Shift | Hours | Minimum nurses |
| --- | --- | --- |
| Morning (M) | 8h | 5 |
| Afternoon (T) | 8h | 4 |
| Night (N) | 8h | 3 |

## Staff

30 nurses count towards minimums:

- 20 full-time on a rotating morning/afternoon pattern. 3 of them are pregnant and do no nights.
- 8 night-only.
- 2 new graduates, who need a senior nurse on the same shift.

Plus 2 nursing students, who never count towards minimums.

When the ward cannot cover a gap: first the hospital-wide float pool (about 6 nurses), then an external agency.

## Rules

Labour framework: the Catalan collective agreement for private health establishments (not SISCAT).

Hard constraints (never broken):

- 12h rest between shifts.
- 36h uninterrupted weekly rest.
- Night-work limits.
- Annual hours per contract.
- Shift minimums above.
- New graduates are never the only senior-less nurse on a shift.

Soft constraints (weighed, can be traded):

- Weekends rotate fairly, about 1 in 2 off. Voluntary extra weekends are allowed.
- Nurse preferences.

There is no binding nurse-to-patient ratio law in Spain. No skills constraint is modelled.

## Planning cycle

- The monthly plan is published by the 20th of the previous month.
- Once the month starts, incidents (sick leave, absences, demand changes, training, conflicts) force re-planning.

## Out of scope

- Nursing assistants (TCAE) are excluded. This is a known scope limitation.
