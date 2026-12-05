# CONTEXT.md

Domain context for Bloc. Facts here are working assumptions for the prototype; see `docs/assumptions.md` for what is assumed and why.

## Setting

- A private hospital in Catalonia, Spain.
- One surgical inpatient ward, 32 beds.
- Main user: the ward nurse manager, who plans the month and handles daily incidents.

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

When the ward cannot cover a gap: an external agency, from a list of 12 nurses, of whom only 2 to 4 are free on any given day. The manager approves the cost when choosing one. If none can come, the shift starts short.

## Rules

The full rule set, with sources, IDs and how each is enforced, is in [docs/rules.md](docs/rules.md). In short:

Labour framework: Spanish law (Estatuto de los Trabajadores, RD 1561/1995, LPRL) and the Catalan collective agreement for private health establishments (not SISCAT), 2023–2025, still in force while the next one is negotiated.

Rules come in five tiers:

1. **Law, never broken:** 12h rest between shifts (an afternoon then the next morning is never allowed), 36h weekly rest averaged over 14 days, night-work limits, no overtime for night workers, work restrictions set by occupational health, nobody on leave is scheduled, 5 days' notice for imposed changes.
2. **Agreement, broken only with the nurse's consent and compensation:** annual hours (1,726 h days, 1,704 h nights), 2 Sundays off in 4, holiday pay, vacation (30 or 34 days), the 120 h flexibility bag.
3. **Hospital policy, overridden by the manager with a reason:** shift minimums above, a senior with every new graduate, cover order (reshuffle, ward volunteer, agency), students never count, no doubles.
4. **Fairness, ranks options:** weekends, extra shifts, hours balance, holidays, nights, recent disruption.
5. **Preferences, ranks options:** requested days off, preferred shifts, call list opt-in.

We found no binding nurse-to-patient ratio that applies to this ward; the minimums are the hospital's own policy. No skills constraint is modelled.

## Planning cycle

- The monthly plan is published by the 20th of the previous month.
- Once the month starts, incidents (sick leave, absences, demand changes, training, conflicts) force re-planning.

## Out of scope

- Nursing assistants (TCAE) are excluded. This is a known scope limitation.
