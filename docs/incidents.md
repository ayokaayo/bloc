# Incident taxonomy

What disrupts a month's plan on a 32-bed private surgical ward in Catalonia, how much warning each disruption gives, how a supervisor handles it today, and which rules in [rules.md](rules.md) it triggers. This is research track 1, from desk research: no real supervisors were interviewed, so frequencies are estimates to check.

## Three axes, not one list

An incident's type says what happened. Two other things decide how urgent it is and what can be done:

**Notice**: how long before the affected shift the supervisor finds out. It decides what the rules allow.

| Class | Warning | What the rules allow |
| --- | --- | --- |
| **N0 · In shift** | None: the shift has started | Only who is already in the building, or someone who says yes now. |
| **N1 · Same day** | Under 24 h | Requests only (L-NOTICE-5D). Nobody can be ordered in. |
| **N2 · Short** | 1 to 5 days | Still requests only (L-NOTICE-5D, C-FLEX-BAG). More people are free to say yes. |
| **N3 · Planned** | Over 5 days | Imposed changes allowed with notice, in writing and with a reason, within the flexibility bag (C-FLEX-BAG). |

**Effect on the plan**: what the incident does to coverage.

- **Shortage**: a nurse cannot work one or more shifts.
- **Demand**: the ward needs more or fewer nurses than planned.
- **Fit**: the count is fine but the shift breaks a rule, e.g. a new graduate with no senior (H-SENIOR-NEWGRAD).
- **Change**: no gap, but a change that must pass the rules, e.g. a swap.

## Priority

Priority comes from the gap and the clock, not from the incident's type. A sick nurse whose shifts are already covered by the margin is low priority; a training day that leaves a new graduate alone tomorrow is urgent.

| Priority | When | Example |
| --- | --- | --- |
| **P1 · Now** | Below its minimum (H-MIN-STAFF) or a new graduate without a senior (H-SENIOR-NEWGRAD), starting within 12 h | Tonight's night shift drops to 2 nurses |
| **P2 · Today** | The same within 72 h, or the spare nurse lost (below target, H-TARGET-STAFF) within 12 h | This afternoon drops from 5 to 4 |
| **P3 · This week** | Below minimum later than 72 h, or the spare lost within 72 h | A long sick leave leaves gaps next week |
| **P4 · Monitor** | The spare lost later than 72 h, or no gap at all | A sick nurse on a morning staffed above target |

The full rule, with the three kinds of gap (shortage, fit, margin), is in [model.md](model.md) and in code in `packages/domain/src/gaps.ts`. Because the plan staffs one above the minimum where it can, most single losses are margin gaps at first and only become shortages when a second loss hits the same shift.

## Incident types

Frequencies are per month for this ward (30 nurses, about 540 shifts a month), and are hypotheses: a lost-hours rate does not tell how many incidents there are or how much warning they give. They are anchored on Spain's 2025 absence rate, 7.6 % of agreed hours, of which sick leave is 5.95 % ([Adecco XV report, 2026](https://www.adeccoinstitute.es/wp-content/uploads/2026/07/xv-informe-absentismo-anual-2026.pdf)). That is about 32 shifts a month lost to sick leave on this ward. Health staff sick leave has been rising for years ([Infobae, 2025](https://www.infobae.com/espana/2025/07/07/los-sanitarios-faltan-cada-vez-mas-al-trabajo-la-sobrecarga-y-el-burnout-hacen-aumentar-las-bajas/)). The mock January history has 6 sick leaves, 6 absences and 2 training days, ahead of the February plan.

### Shortage

| ID | Incident | How often | Notice | Duration | How it is handled today | Rules |
| --- | --- | --- | --- | --- | --- | --- |
| I-SICK-SHORT | Sick leave of a few days (flu, gastroenteritis, back pain) | 5 to 8 | N1: a call 1 to 3 h before the shift, sometimes the evening before | 1 to 5 days | Check whether the margin covers it. If not, call or message nurses on days off, then ask the float pool. | L-SICK-CERT, L-UNAVAILABLE, H-SICK-NOTICE, H-SICK-HORIZON, L-NOTICE-5D, F-NO-SICK-PENALTY |
| I-SICK-LONG | Sick leave of weeks (injury, surgery, mental health) | 1 to 2 | N1 for the first shifts, then N3 for the rest | 2 weeks or more, end uncertain | Same-day cover first, then re-plan the rest of the month in a sitting. Often float or agency for the long tail. | As above, plus L-RETURN-CHECK, C-SICK-VACATION, H-SICK-HOURS, C-FLEX-BAG (not for sick leave) |
| I-SICK-EXTEND | A sick leave is extended at its confirmation | 1 to 3 | N1 to N2: on the confirmation day | Another 1 to 2 weeks | Shifts already marked at risk become gaps. Extend the cover already booked if possible. | L-SICK-CERT, H-SICK-HORIZON |
| I-ABSENCE | Same-day absence without a certificate: a sick child, a family emergency, a no-show | 3 to 5 | N1, often under an hour | One shift | Call whoever is closest and likely to say yes. Settle later whether it is paid leave or a personal day. | L-LEAVE-PAID, C-EXTRA-DAYS, H-SICK-NOTICE |
| I-IN-SHIFT | A nurse leaves during the shift: taken ill, a needlestick or back injury | Under 1 | N0 | Rest of the shift, then often a sick leave | Spread the work among those on shift; ask the duty supervisor for a float nurse. A work injury becomes I-SICK-SHORT or I-SICK-LONG. | L-UNAVAILABLE, C-SICK-PAY, H-MIN-STAFF |
| I-LEAVE-PAID | Statutory paid leave: a relative in hospital or deceased, moving house, an exam, public duty | 1 to 2 | N1 to N2 | 1 to 5 days | As sick leave, but the nurse often warns a day or two ahead. | L-LEAVE-PAID |
| I-PERSONAL-DAY | A personal day or personal hours asked for after the plan was published | 2 to 4 | N2 to N3: at least 5 days by the agreement | One shift | Approve if the margin covers it; personal hours can only be refused for service needs. | C-EXTRA-DAYS |
| I-TRAINING | Training, a course or a meeting set after the plan was published | 2 to 4 | N3: usually 1 to 4 weeks | One shift | Swap the day with another nurse, or approve against the margin. | H-MIN-STAFF, H-SENIOR-NEWGRAD |
| I-PREGNANCY | A pregnancy is announced and occupational health restricts nights or shifts; later, risk leave and birth leave | Under 1 | N3: weeks | Months | Re-plan her nights and the months ahead; book long-term cover. | L-PREGNANCY, L-BIRTH-20W, L-BREASTFEED |
| I-STRIKE | A strike day | Rare | N3: at least 10 days for essential services ([RDL 17/1977 art. 4](https://www.boe.es/buscar/act.php?id=BOE-A-1977-6061)) | One day or more | Staff to the minimum services set by the authority. No agency cover for strikers. | L-AGENCY-STRIKE, H-MIN-STAFF |

### Demand

| ID | Incident | How often | Notice | Duration | How it is handled today | Rules |
| --- | --- | --- | --- | --- | --- | --- |
| I-DEMAND-UP | The ward needs more nurses: extra beds opened, a surgical list added, overflow from the emergency department, a patient who needs one-to-one care | 2 to 4 | N1 to N2 | One or a few shifts | The minimum for those shifts goes up; cover as a shortage. Usually agreed with the bed manager or the duty supervisor. | H-MIN-STAFF, H-TARGET-STAFF |
| I-DEMAND-DOWN | The ward needs fewer: a surgical list cancelled, beds closed | 1 to 3 | N1 to N2 | One or a few shifts | Lend the spare nurse to another ward, or cancel booked float or agency cover. Hours cannot be cut on short notice. | L-NOTICE-5D, C-FLEX-BAG |
| I-RETURN-EARLY | A nurse comes back from sick leave earlier than the estimate | 1 to 2 | N1 to N2 | n/a | Cancel the cover booked for those shifts, agency first. | L-RETURN-CHECK, H-SICK-HORIZON |

### Change

| ID | Incident | How often | Notice | Duration | How it is handled today | Rules |
| --- | --- | --- | --- | --- | --- | --- |
| I-SWAP | Two nurses ask to swap shifts | 5 to 15 | N2 to N3 | One shift each | The supervisor checks rest, Sundays and fit by eye, then approves. | L-REST-12H, L-WEEKLY-REST, C-SUNDAYS, H-SENIOR-NEWGRAD, C-SHIFT-SENIORITY |
| I-COVER-DECLINED | A nurse who agreed to cover pulls out | 1 to 2 | N1 | One shift | Back to the call list, now with less time. | L-NOTICE-5D |

Every cover found for a shortage is itself a change, and can cause a new problem: the nurse who covers a Saturday may lose a Sunday off (C-SUNDAYS) or their rest before Monday (L-REST-12H). That knock-on is the "impact on the monthly plan" the brief asks about.

## How supervisors handle it today

These are working assumptions from the desk research, to validate with a supervisor:

- **The phone is the tool.** Calls and messages to nurses on days off, often a ward messaging group, until someone says yes. The roster (a spreadsheet, paper or the hospital's HR system) is updated afterwards.
- **Nights and weekends are not the ward supervisor's.** A hospital duty supervisor handles incidents outside office hours and controls the float pool. The ward supervisor finds out the next working day.
- **Whoever answers first gets the shift.** Under time pressure, fairness, hours and knock-on rule breaks are checked by memory, if at all.
- **Margin is spent silently.** When the plan's extra nurse absorbs a loss, nothing is recorded, so the next loss on that shift arrives as a surprise.
- **Agency is the last resort**, because of cost, approval (H-AGENCY-APPROVAL) and agency nurses not knowing the ward (H-SENIOR-NEWGRAD).
- **Many short-notice gaps go uncovered.** A study in a 650-bed hospital found that most short-notice deviations from the roster got no temporary staff ([PMC12410400](https://pmc.ncbi.nlm.nih.gov/articles/PMC12410400)), and a Finnish thesis on sudden absences found 79 % were unplanned sick leave ([Tuominen, University of Turku](https://www.utupub.fi/bitstream/10024/148953/1/AnnalesD1465Tuominen.pdf)). Both read from their abstracts only. Demand on surgical wards also swings with complications and unplanned admissions, and NICE asks for staffing that absorbs both ([NICE SG1](https://www.nice.org.uk/guidance/SG1/chapter/recommendations)).

## What this means for the design

1. **Sick leave is the core case.** I-SICK-SHORT, I-SICK-LONG and I-ABSENCE are most incidents, almost all with under 24 h of notice. The three key moments should be built around them.
2. **Lead with priority, not type.** The supervisor should see "Tonight's night shift is one short" before "Elena is sick".
3. **Show the margin.** A loss absorbed by the margin is P4 now but makes the next one P1. The plan should show which shifts have no margin left.
4. **Cover is a request.** With under 5 days' notice nobody can be ordered in, so the flow needs a "waiting for an answer" state and a fallback when a nurse declines (I-COVER-DECLINED).
5. **Check the knock-on before applying.** Every cover option should come with what it breaks or uses up elsewhere in the month.
6. **Uncertain end dates.** Long sick leave needs shifts marked "at risk" past the estimated end (H-SICK-HORIZON), not silently assumed covered or open.

## Questions for a supervisor

- How many incidents a month does your ward get, and what share is sick leave?
- How much warning do you usually get for a sick call?
- Who handles incidents at night and at weekends, and how do you hear about them?
- What do you check before asking someone to cover, and who do you call first?
- How often does a gap stay uncovered?
