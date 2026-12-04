# Rules of the game

Every rule that decides whether a schedule, or a change to it, is allowed, and which cover option is better. Scenario: a private surgical ward in Catalonia, nurses only, three 8 h shifts (M 07–15, T 15–23, N 23–07), minimums 5 / 4 / 3, January 2027.

This is the input for the incident taxonomy, the cover ranking and the rules engine (deferred). Each rule has a stable ID so screens, data and tests can point at it.

## How enforcement works

| Tier | Source | Priority | What the system does | Who can override |
| --- | --- | --- | --- | --- |
| **1 · Law** | Spanish and EU law | Must | Blocks. The option is never shown as valid. | Nobody, not even with the nurse's consent. |
| **2 · Agreement** | Catalan private health agreement | Must, unless agreed | Warns, and asks for the nurse's recorded consent and the compensation owed. Logged. | The nurse, by consenting. The supervisor records it. |
| **3 · Policy** | The hospital's own rules | Should | Warns, and asks for a reason. Logged. | The supervisor, with a reason. Going below a minimum also notifies nursing management. |
| **4 · Fairness** | Equity between nurses | Could | Ranks options. Never blocks. | Not needed. |
| **5 · Preferences** | What each nurse asked for | Nice to have | Ranks options, below fairness. | Not needed. |

The tier says where a rule comes from and how strong it usually is. What Bloc actually does with each rule (block it, ask the nurse, ask for a reason or an approval, or rank by it) is set per rule in [model.md](model.md), section 3: a source does not decide it, because a nurse cannot sign away a legal or agreement right just by saying yes (ET art. 3.5).

When two rules collide, the higher tier wins. Inside a tier, the rule that protects the nurse more wins: the agreement can improve on the law but never go below it ([ET art. 3](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a3)).

**Status:** *Verified* means checked against the official text linked. *Assumed* means a reasonable guess for the prototype, to confirm with stakeholders.

**Sources used:**

- **ET**: Estatuto de los Trabajadores, [RDL 2/2015, BOE consolidated text](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430).
- **RD 1561/1995**: special working days, [BOE](https://www.boe.es/buscar/act.php?id=BOE-A-1995-21346).
- **LPRL**: occupational risk prevention, [Ley 31/1995, BOE](https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292).
- **WTD**: EU Working Time Directive, [2003/88/EC](https://eur-lex.europa.eu/eli/dir/2003/88/oj).
- **Agreement**: Conveni col·lectiu d'establiments sanitaris d'hospitalització, assistència, consulta i laboratoris d'anàlisis clíniques de Catalunya 2023–2025, code 79000815011994, [DOGC 9253, 23.9.2024](https://portaldogc.gencat.cat/utilsEADOP/PDF/9253/2047934.pdf). It covers private centres outside the public network (SISCAT), art. 1. It expired on 31.12.2025 and stays in force while the XIII agreement is negotiated (art. 6). The only 2026 change is pay: [Resolució EMT/2626/2026, DOGC 9719, 30.7.2026](https://ugtserveispublics.cat/wp-content/uploads/2026/08/Acord-Pacial-i-Taules-Salarials.pdf). Working time for 2027 is still open.

## Tier 1 · Law (never breakable)

| ID | Rule | Checks | Source | Status |
| --- | --- | --- | --- | --- |
| L-REST-12H | At least 12 h between the end of one shift and the start of the next. An afternoon followed by the next morning (8 h) is never allowed. The 7 h reduction RD 1561/1995 allows on a shift change is not used, because the agreement sets 12 h flat (C-REST-12H). | Shift end and next shift start, per nurse | [ET 34.3](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a34), [RD 1561/1995 art. 19](https://www.boe.es/buscar/act.php?id=BOE-A-1995-21346#a19) | Verified |
| L-WEEKLY-REST | A day and a half (36 h) of uninterrupted rest a week, which can be accumulated over 14 days (72 h in any 14 days). | Rest blocks per nurse over rolling 14 days | [ET 37.1](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a37) | Verified |
| L-DAY-MAX | At most 9 ordinary hours in a working day, unless a collective or company agreement distributes them differently, always keeping the 12 h rest. Our 8 h shifts are well inside it. A double shift (16 h) is not ordinary time on this ward (H-NO-DOUBLE); it only breaks L-REST-12H if another shift follows within 12 h. | Hours per working day | [ET 34.3](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a34) | Verified |
| L-WEEK-48H | No more than 48 h a week on average, overtime included. | Hours per nurse, rolling average | [WTD art. 6](https://eur-lex.europa.eu/eli/dir/2003/88/oj) | Verified |
| L-NIGHT-8H | A night worker's working day (all of it, not only the hours between 22:00 and 06:00) averages at most 8 h per 24 h over 15 days. Our 8 h nights comply by design, unless an extra shift is stacked on them. | Total hours of each night worker over 15 days | [ET 36.1](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a36) | Verified |
| L-NIGHT-NO-OT | Night workers cannot work overtime. An extra night for a night-only nurse must fit inside their annual hours (C-FLEX-BAG). The exceptions are narrow: on shift work, when a handover fails for reasons the hospital did not cause (a no-show), or for urgent extraordinary harm. Even then the 8 h average must hold over 4 weeks. | Contract, hours to date, type of extra hours, reason | [ET 36.1](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a36), [RD 1561/1995 art. 32](https://www.boe.es/buscar/act.php?id=BOE-A-1995-21346#a32) | Verified |
| L-NIGHT-ROTATION | On rotating shifts, nobody works nights for more than two weeks in a row unless they chose to. Night-only nurses chose it. | Consecutive night weeks, voluntary flag | [ET 36.3](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a36) | Verified (night-only by choice: Assumed) |
| L-NIGHT-HEALTH | A night worker with health problems recognised as linked to night work has the right to move to a suitable day post that exists in the hospital. | Occupational health flag | [ET 36.4](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a36) | Verified |
| L-PREGNANCY | When occupational health finds a risk, the hospital adapts the pregnant or breastfeeding nurse's work, which can include no night work or no shift work. The restriction is what the plan checks, not the pregnancy. | Occupational health restriction, shift hours | [LPRL art. 26](https://www.boe.es/buscar/act.php?id=BOE-A-1995-24292#a26), agreement art. 45.9.1 | Verified (flag on our three nurses: Assumed) |
| L-UNAVAILABLE | Nobody on sick leave, birth leave, risk-during-pregnancy leave or another statutory leave can be scheduled. Not contacting them for cover is ward policy built on top of it. | Leave and absence records | [ET 45](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a45), [ET 48](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a48) | Verified |
| L-SICK-CERT | Sick leave starts with a medical certificate from the public health service or the mutual insurer. The hospital receives it electronically from Social Security, not from the nurse. It gives an estimated duration. Short leaves can come with the discharge date already set; longer ones have review dates that depend on the estimate. The nurse is off until the discharge. | Absence record, estimated end, actual next review date | [RD 625/2014](https://www.boe.es/buscar/act.php?id=BOE-A-2014-7684), as amended by [RD 1060/2022](https://www.boe.es/boe/dias/2023/01/05/pdfs/BOE-A-2023-160.pdf) | Verified (review intervals simplified) |
| L-RETURN-CHECK | After a long absence for health reasons, occupational health offers a health check when the nurse returns. It is offered, not a clearance gate. | Absence length, return date | [RD 39/1997 art. 37.3.b](https://www.boe.es/buscar/act.php?id=BOE-A-1997-1853) | Verified |
| L-BIRTH-20W | Birth leave is 20 weeks per parent: the first 6 compulsory and full-time right after birth, the rest flexible, not always one block. 34 weeks for a single parent. | Leave records | [ET 48.4](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a48), as amended by [RDL 42/2026](https://www.boe.es/buscar/act.php?id=BOE-A-2026-24700) (in force 26.11.2026, still to be validated by Congress) | Verified (when the 20th week can be taken: Assumed) |
| L-LEAVE-PAID | Paid leave the nurse is entitled to (e.g. a relative's serious illness, bereavement of 10 working days for a partner or first-degree relative since RDL 42/2026, moving house, public duties, force majeure up to 4 days a year) removes them from the plan on the days they take. | Incident type and dates | [ET 37.3, 37.9](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a37) | Verified |
| L-BREASTFEED | Breastfeeding leave: an hour off a day until the baby is 9 months, or accumulated into full days, as the nurse chooses. | Leave records, chosen form | [ET 37.4](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a37), agreement art. 41.1 | Verified |
| L-CARE-REDUCED | A nurse on reduced hours for childcare or care of a relative sets their hours within their usual working day. Their pattern is fixed input, not something to move. | Reduced-hours record | [ET 34.8, 37.6–37.7](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a37) | Verified (none in the mock ward: Assumed) |
| L-OT-80H | Overtime is voluntary unless agreed, and capped at 80 h a year. Hours paid back with rest within 4 months do not count towards the cap. | Overtime hours to date | [ET 35.2, 35.4](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a35), agreement art. 20.2 | Verified |
| L-NOTICE-5D | An irregular distribution of hours needs at least 5 days' notice of the day and hour. Bloc goes further as policy: inside that window, cover is always a request the nurse can refuse, never an order. | Days between the change and the shift | [ET 34.2](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a34) | Verified (5 days); request-only inside it: Assumed policy |
| L-SUBSTANTIAL | Changing a nurse's shift pattern for good (e.g. moving someone to nights) is a substantial modification: 15 days' notice and a stated reason. Out of scope for daily re-planning. | Contract pattern changes | [ET 41](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a41) | Verified |
| L-RECORD | Every worker's daily hours are recorded and kept for 4 years. Bloc's change log is not that record, but every change it makes must leave a trace. | Change log | [ET 34.9](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a34) | Verified |
| L-AGENCY-STRIKE | An agency (ETT) nurse cannot replace a nurse who is on strike. | Absence reason | [Ley 14/1994 art. 8](https://www.boe.es/eli/es/l/1994/06/01/14/con#a8) | Verified |

## Tier 2 · Collective agreement (breakable only with consent and compensation)

These protect the nurse. The tool warns, asks for the nurse's consent, records what is owed, and logs it.

| ID | Rule | Checks | Override | Source | Status |
| --- | --- | --- | --- | --- | --- |
| C-REST-12H | The agreement restates 12 h between shifts as a minimum. Kept in tier 1 through L-REST-12H; listed here because it rules out the 7 h exception. | Same as L-REST-12H | None | Agreement art. 36.1 | Verified |
| C-HOURS-YEAR | Annual hours: 1,726 h on day shifts and 1,704 h on nights since 2025. They still apply in 2027 until a new agreement sets other figures. Going over is overtime (L-OT-80H). | Hours worked and planned per nurse, per year | Nurse consents to overtime, paid +25 % or rested | Agreement art. 31.2, art. 6, art. 20.1 | Verified to 2026; 2027 Assumed |
| C-HOURS-55 | Nurses aged 55 or more work one usual shift less a year. | Age band, annual target | None | Agreement art. 31.4 | Verified |
| C-FLEX-BAG | The hospital can move up to 120 h a year of a nurse's hours (60 per half-year) with 5 days' notice, in writing and with a reason. Volunteers first, then rotate. The bag is not meant to cover planned days off, vacation or sick leave, except for urgency. Hours are paid back in time off, never money. | Bag balance per nurse, notice, reason | Shorter notice or other uses need the nurse's consent | Agreement art. 74 | Verified |
| C-SUNDAYS | Every nurse gets 2 Sundays off in every 4, alternating. A shift belongs to the day it starts, as rosters read it, so a Saturday night counts as Saturday (Assumed reading). | Sundays worked per nurse, rolling 4 weeks | Nurse consents | Agreement art. 33.1 | Verified |
| C-HOLIDAY-PAY | Hours on a public holiday without a day off in return are paid +75 %. In January 2027 the holidays are 1 January (Friday) and 6 January (Wednesday). 1 January is a special holiday with a higher rate; how it is calculated is disputed in the agreement's joint commission, so Bloc shows it as owed, not as a figure. | Shift date against the holiday calendar | Compensation is owed, not waived | Agreement arts. 29, 33.2–33.3; [Catalan 2027 calendar, Ordre EMT/52/2026](https://cido.diba.cat/calendaris-oficials) | Verified |
| C-VACATION | 30 calendar days of vacation if taken May to October, 34 if service needs push it all outside that period (pro rata if partly). Dates are known at least 2 months ahead, and start on a working day. | Vacation calendar, balances | Moving confirmed vacation needs the nurse's consent | Agreement art. 34; [ET 38](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a38) | Verified |
| C-LEAVE-CONFIRMED | Confirmed vacation and leave cannot be cancelled or overridden by flexibility. | Leave records | Nurse consents | Agreement art. 74.k | Verified |
| C-SICK-VACATION | Vacation that falls during sick leave is not lost: it is taken later, in most cases up to 18 months after the end of the year (the agreement sets exceptions by type of leave). | Leave overlaps | None | Agreement art. 34.3.b | Verified |
| C-SICK-PAY | The hospital tops sick pay up to full salary for 30 separate days and up to 90 continuous days a year, with no top-up for 7 waiting days from the second sick leave of the year (statutory benefit still applies); 120 days for work accidents. A cost signal, not a scheduling constraint. | Sick days this year | None | Agreement art. 37.1–37.2 | Verified |
| C-EXTRA-DAYS | Each nurse also has 3 paid personal days, 24 recoverable personal hours, 1 medical-appointment day, and 1 extra day off near Easter and 1 near Christmas. Personal days are asked 5 days ahead, except urgency. | Balances per nurse, request date | Refusing a personal-hours request needs a service reason, and it must still fit in the year | Agreement arts. 35, 38.1 | Verified |
| C-SHIFT-SENIORITY | When two nurses want the same shift change, the more senior one gets it, unless the law gives someone priority (e.g. studies). | Seniority, request | None | Agreement art. 51 | Verified (applying it to one-off swaps: Assumed) |
| C-CALENDAR | Each centre sets an annual work calendar, after consulting staff representatives, in the first quarter. Each nurse's yearly calendar sets their hours. | Annual calendar | n/a | Agreement arts. 31.5, 74.a | Verified |

## Tier 3 · Hospital policy (supervisor can override with a reason)

All assumed: no hospital is named, so these are the policies a well-run private ward would plausibly have. We found no binding nurse-to-patient ratio that applies to this ward; a national [ratio bill](https://www.congreso.es/public_oficiales/L15/CONG/BOCG/B/BOCG-15-B-10-1.PDF) is still in Congress. To confirm with the hospital.

| ID | Rule | Checks | Override | Status |
| --- | --- | --- | --- | --- |
| H-MIN-STAFF | Every shift has at least 5 nurses on mornings, 4 on afternoons and 3 on nights. | Counted nurses per shift | Supervisor with reason, and nursing management is notified | Assumed |
| H-TARGET-STAFF | The plan aims for 6 / 5 / 4, one above the minimum, so one absence does not drop a shift below it. | Counted nurses per shift | Supervisor, no reason needed | Assumed |
| H-SENIOR-NEWGRAD | A new graduate always has a senior nurse on the same shift. A float nurse can be that senior; an agency nurse cannot. | Roles on the shift | Supervisor with reason | Assumed |
| H-STUDENTS | Nursing students never count towards minimums: they are on placement, not employed ([RD 592/2014 art. 2.3](https://www.boe.es/buscar/act.php?id=BOE-A-2014-8138)). | Role | None | Verified basis, policy Assumed |
| H-COVER-ORDER | Cover is sought in this order: reshuffle the ward plan without extra hours, then a ward nurse who volunteers an extra shift, then the float pool, then an agency. | Option type | Supervisor with reason (e.g. skills) | Assumed |
| H-NO-DOUBLE | No double shifts. Also follows from L-REST-12H and L-DAY-MAX. | Consecutive shifts | None | Assumed |
| H-PATTERN | Nurses work their contract's shifts: rotating nurses mornings and afternoons, night-only nurses nights. A one-off shift outside the pattern is a request the nurse can refuse. | Shift against the contract pattern | The nurse agrees, and the supervisor gives a reason | Assumed |
| H-MAX-STREAK | No more than 6 working days in a row. | Consecutive working days | Supervisor with reason | Assumed |
| H-AGENCY-APPROVAL | Booking an agency nurse needs nursing management's approval, because of cost. | Option type | Nursing management | Assumed |
| H-SICK-NOTICE | A nurse who falls ill calls the supervisor as early as possible, at least 2 h before the shift. The law has no self-certified sick days, so HR later settles an absence without a certificate as paid leave, a personal day or unjustified. Bloc records the absence, not that judgement. | Call time against shift start | None | Assumed |
| H-SICK-HORIZON | Cover is planned up to the estimated end on the certificate. Shifts after it are marked at risk until the next confirmation or the discharge. | Estimated end, confirmations | Supervisor | Assumed |
| H-SICK-HOURS | Days on sick leave reduce the hours due, since the contract is suspended, so a sick nurse never ends the year in debt. | Leave days, hours due | None | Assumed (basis [ET 45](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a45)) |

## Tier 4 · Fairness (ranks options, never blocks)

| ID | Rule | Checks | Status |
| --- | --- | --- | --- |
| F-WEEKENDS | Saturdays, and weekends beyond C-SUNDAYS, rotate evenly, about 1 in 2 off. Voluntary extra weekends are allowed. | Weekends worked, month and year to date | Assumed |
| F-EXTRA-SPREAD | Extra shifts go to volunteers first, then rotate, so the same nurses are not always asked. | Extra shifts and calls per nurse, year to date | Verified basis (agreement art. 74.f), weighting Assumed |
| F-HOURS-BALANCE | Prefer the nurse who is furthest below their hours due to date. | Hours worked against hours due | Assumed |
| F-HOLIDAYS | Holidays worked (1 and 6 January, Christmas) rotate across years. | Holidays worked, last 12 months | Assumed |
| F-NIGHTS | Nights spread evenly among night-only nurses. | Nights per nurse | Assumed |
| F-DISRUPTION | Prefer the nurse who has been disrupted least recently (moved, called in, swapped). | Changes per nurse, last 30 days | Assumed |
| F-NO-SICK-PENALTY | Sick leave never counts against a nurse in fairness or ranking. Illness is a protected ground against discrimination. | Absence reason | Verified basis ([Ley 15/2022 art. 2](https://www.boe.es/buscar/act.php?id=BOE-A-2022-11589)), weighting Assumed |

## Tier 5 · Preferences (ranks options, below fairness)

| ID | Rule | Checks | Status |
| --- | --- | --- | --- |
| P-DAYS-OFF | Respect days off a nurse asked for when the plan was made. | Requests | Assumed |
| P-SHIFT | Prefer a nurse's preferred shift type. | Preference | Assumed |
| P-CALL-LIST | Nurses opt in to being called for extra shifts, and say how (call, message) and when not to call. | Opt-in, contact rules | Assumed |
| P-VACATION-SPLIT | Requests to split vacation into two periods are taken into account. | Requests | Verified basis (agreement art. 34.2) |

## Sick leave at a glance

The most common incident, so its rules are gathered here: L-SICK-CERT (when it starts and how long), L-UNAVAILABLE (never scheduled or called), H-SICK-NOTICE and H-SICK-HORIZON (how much warning, how far ahead to cover), C-FLEX-BAG (the flexibility bag is not for sick leave, except urgency), C-SICK-VACATION and H-SICK-HOURS (what happens to vacation and hours), L-RETURN-CHECK (coming back), F-NO-SICK-PENALTY (no penalty in fairness) and C-SICK-PAY (cost).

## What this changes

Corrections to what the repo said before this page:

1. **Sundays are a right, not a preference.** The agreement guarantees 2 Sundays off in 4 (C-SUNDAYS). CONTEXT.md had weekends only as a soft rule.
2. **Birth leave is 20 weeks, not 16** (L-BIRTH-20W): 19 since RDL 9/2025, 20 since RDL 42/2026.
3. **Vacation is 30 or 34 days**, depending on when it is taken, plus personal days and two extra holidays (C-VACATION, C-EXTRA-DAYS).
4. **Weekly rest can be averaged over 14 days** (L-WEEKLY-REST), not strictly 36 h every week.
5. **Annual hours are confirmed** against the agreement text (art. 31.2), not just a payroll summary. Only 2027 stays assumed.
6. **Pregnant nurses off nights** depends on an occupational health finding (L-PREGNANCY), not pregnancy alone.

New constraints that will shape the design:

- **Same-day cover is always a request.** With 5 days' notice required for changes (L-NOTICE-5D, C-FLEX-BAG), anything inside that window needs the nurse's yes. Cover ranking has to predict willingness, not only legality.
- **Night-only nurses cannot do overtime** (L-NIGHT-NO-OT). Covering a night means rebalancing hours, a rotating nurse, the float pool or an agency.
- **The flexibility bag is not for sick leave**, except as urgency (C-FLEX-BAG). Most sick-leave cover is overtime, a swap or external staff.
- **Afternoon to next morning is illegal** (L-REST-12H), which rules out the most obvious "stay on" swap.

## Open questions for stakeholders

- Will the XIII agreement change annual hours or vacation for 2027?
- Does RDL 42/2026 survive its vote in Congress, and when can the 20th week of birth leave be taken?
- Does the hospital have its own rules on minimums, cover order and agency approval, or does each supervisor decide?
- Do nurses on the float pool fall under this ward's fairness counts?
- Is overtime paid or rested by default, and is there an internal cap below 80 h?
- How does occupational health flag pregnant nurses, and how soon does the supervisor know?
