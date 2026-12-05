# Competitor scan

> **Appendix: desk research.** Written before the workflow was settled and kept as background. Where it differs from [model.md](../model.md) or [workflow.md](../workflow.md), those win.

How ten workforce tools handle same-day re-planning, scored against what a manager needs to do when an incident hits. This is research track 2, from desk research only: public product pages, help centres, press and reviews. No trials or demos, so every score is a judgement from what vendors publish, and vendors publish their best side.

Product descriptions and source links are retained as desk research. The recommendations for Bloc below follow the approved [model](../model.md) and [workflow](../workflow.md); a vendor's roles or routing are not requirements for this prototype.

## Method

Three quick frameworks, picked because each answers a different question:

1. **Jobs to be done**: what does the manager have to get done when an incident hits? Six research job steps, each tool scored per step. Bloc's five-step workflow includes communication and logging within apply. This shows where tools are strong and where nobody helps.
2. **Strategy canvas** (Blue Ocean): the factors the market competes on, scored 0 to 5 per tool, with Bloc's target profile. It shows at a glance where to match and where to stand out.
3. **ERRC grid and Kano**: what Bloc should eliminate, reduce, raise and create, and which features are basics to copy, which compete on performance, and which delight.

## The tools

| Tool | Group | What it is |
| --- | --- | --- |
| UKG Pro Workforce Management | Healthcare enterprise | Full scheduling, timekeeping and staffing suite used by large US health systems. |
| RLDatix HealthRoster and SafeCare | Healthcare enterprise | NHS-standard rostering, with SafeCare comparing staff on shift against patient acuity in real time. |
| Smartlinx | Healthcare enterprise | Scheduling and time for long-term care, with a staffing marketplace. |
| ShiftMed Flex | Nurse-specific | A branded app for a hospital's internal float pool, routing shifts internal first, then contract labour. |
| NurseGrid Manager | Nurse-specific | A light manager layer over a popular nurse calendar app: send open shifts, approve claims. |
| Clipboard Health | Nurse-specific | A US gig marketplace where facilities post shifts and clinicians claim them. |
| Quinyx | EU general | Nordic workforce management with strong rule compliance, used in healthcare. |
| Factorial | Spain general | Spanish HR suite with an automatic shift planner. |
| Kenjo | Spain general | Spanish HR suite with basic shift planning. |
| Employer product | Spain healthcare | A Spanish healthcare platform with an internal-staff module (absences, open shifts, swaps) and a verified external pool. Described, not scored: Bloc is meant to plug into a platform like it, not to compete with it. |

Turnos.app was on the list but no public product information was found, so it is left out.

## 1 · Job steps

**●●** strong, **●** basic, **○** none or not published. A judgement from public material, not a measurement.

| Job step | UKG | RLDatix | Smartlinx | ShiftMed | NurseGrid | Clipboard | Quinyx | Factorial | Kenjo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **1. Detect and log** the incident | ● | ●● | ● | ○ | ○ | ○ | ● | ● | ● |
| **2. Assess impact** on the shift and the month | ● | ●● day / ● month | ○ | ○ | ○ | ○ | ● | ● | ○ |
| **3. Find and rank** cover options | ●● | ● | ● | ●● | ○ | ● | ●● | ● | ○ |
| **4. Request and confirm**, with a fallback | ●● | ●● | ● | ●● | ● | ●● | ●● | ● | ● |
| **5. Apply safely** against labour rules | ●● | ●● | ● | ○ | ○ | ○ | ●● | ● | ○ |
| **6. Communicate and log** | ●● | ●● | ● | ● | ● | ● | ● | ● | ● |

What it shows:

- **Steps 3 and 4 are crowded.** Broadcasting an open shift and approving a claim is table stakes; nearly everyone does it.
- **Step 2 is nearly empty.** Only SafeCare shows the gap live (hours short or over, missing skills), and only for the day. We found no tool that publishes what a cover choice does to the rest of the month.
- **Step 5 splits the market.** Enterprise and EU tools check rules; gig and nurse apps do not, because they treat each shift alone.

Evidence per tool:

- **UKG**: finds the best person and builds a call list over several channels ([demo centre](https://www.ukg.com/ukg-dimensions-healthcare-demo-center)); staff self-schedule, swap and pick up shifts in the app, and a pilot let nurses accept shifts by text ([Community Healthcare System](https://www.ukg.com/customer-stories/community-healthcare-system), [UI Health](https://www.ukg.com/customer-stories/ui-health)).
- **RLDatix**: SafeCare's live view of hours short or over, missing skills and unfilled duties, with redeployment and bank requests ([SafeCare](https://www.rldatix.com/en-uki/solution/safecare/)); bank staff book shifts themselves ([BankStaff](https://www.rldatix.com/en-uki/solution/bankstaff/)).
- **Smartlinx**: finds qualified staff who would not go into overtime, alerts by text, email or push, and posts unfilled shifts to a marketplace ([GetApp](https://www.getapp.com/healthcare-pharmaceuticals-software/a/smartlinx/), [ShiftMed partnership](https://www.shiftmed.com/press-releases/shiftmed-and-smartlinx-partner/)).
- **ShiftMed**: internal staff first, then float pool, then contract labour; float pool participation doubled at one health system ([ShiftMed Flex](https://www.shiftmed.com/products/shiftmed-flex/), [Becker's](https://beckershospitalreview.com/workforce/unc-health-partners-with-shiftmed-to-launch-flex-software-doubling-engagement-of-internal-workforce-resources)).
- **NurseGrid**: the manager sends open shifts to phones, nurses claim, the manager approves or denies (help page, since removed).
- **Clipboard Health**: re-posts last-minute cancellations as urgent shifts; a product document reports 17 % of claimed shifts going unworked ([working-backwards document](https://corporatecareers.clipboardhealth.com/opportunities-in-product/sample-documents/working-backwards-document-how-we-ship-features-overfilling), [facilities](https://clipboardhealth.com/facilities)).
- **Quinyx**: every action, including mobile swaps, checked against configured labour rules, with warnings and manager override; open shifts go to bidding with suggestions by skills, contract, hours and availability ([compliance for mobile actions](https://quinyx.helpdocs.io/l/en/article/iad0r7a1yv-schedule-compliance-for-mobile-actions), [healthcare](https://www.quinyx.com/healthcare)).
- **Factorial**: automatic planning by contract, availability, skills and rest, with a preview to catch errors before publishing ([shift management](https://factorial.es/gestion-turnos), [launch](https://factorial.es/product-launches/improved-shifts-experience)).
- **Kenjo**: rotating and open shifts in its HR suite; little published on swaps or rule checks ([Capterra](https://www.capterra.es/software/165837/kenjo)).
- **Employer product**: absences and sick leave tracked with traceability, open shifts published to the internal team who apply and the manager approves, a swap pool, a choice of hours bank, overtime or day off per shift, and an external verified pool with a published, requested, approved, completed lifecycle and under 24 h average cover. Where Bloc would plug in: the month impact and rule checks before an open shift is published, with external sourcing kept outside Bloc's scope. In the prototype, agency nurses are a finite set of ranked options alongside ward cover.

## 2 · Strategy canvas

Scores from 0 to 5: my reading of what each tool publishes, not a measurement. **Bloc** is the target profile, not a claim.

| Factor | UKG | RLDatix | Quinyx | ShiftMed | Factorial | **Bloc** |
| --- | --- | --- | --- | --- | --- | --- |
| Live gap and priority view | 3 | 5 | 3 | 1 | 2 | **5** |
| Impact on the month before applying | 2 | 2 | 2 | 0 | 2 | **5** |
| Spare capacity (margin) visibility | 2 | 4 | 2 | 0 | 1 | **5** |
| Cover ranking with reasons | 4 | 3 | 4 | 3 | 2 | **4** |
| Request, waiting and fallback loop | 4 | 4 | 4 | 4 | 2 | **4** |
| Labour rule checks, explained | 4 | 4 | 5 | 1 | 3 | **5** |
| Fairness made visible | 2 | 3 | 3 | 1 | 1 | **4** |
| External pool on tap | 2 | 4 | 2 | 4 | 0 | **1** (finite agency list) |
| Spanish and Catalan rules built in | 1 | 0 | 2 | 0 | 4 | **5** |
| Ease of adoption | 1 | 1 | 2 | 4 | 4 | **4** |

The shape: enterprise tools are strong but heavy and blind to the month; gig and pool tools fill shifts fast but ignore rules and fairness. Bloc's line rises where both are low: the month, the margin and explained rules, and stays modest on outside sourcing: Bloc models a finite agency list without building a marketplace.

## 3 · ERRC grid

| Eliminate | Reduce |
| --- | --- |
| Building a base-plan optimiser: the plan exists, re-planning is the job. | Phone calls and messages to find cover. |
| Payroll, timekeeping and HR records. | Screens: stay in the month view, handle incidents in a side panel. |
| An own external marketplace: use a finite agency list. | Admin configuration: ship the Catalan rules ready. |
| Staff attendance scores and penalties: they clash with F-NO-SICK-PENALTY. | Free-text logging: incident types and reasons from the taxonomy. |

| Raise | Create |
| --- | --- |
| Rule checks, in plain language, with their tier and source. | **Month impact preview**: what a cover choice breaks or uses up later in the month. |
| Priority from the gap and the clock, not the incident type. | **Margin map**: which shifts have no spare nurse left. |
| Fairness, visible in each option's reasons. | **Consent-aware ranking**: under 5 days' notice cover is a request, so rank allowed options by declared reachability and their effect on the month. |
| Speed: from incident to request in a few taps. | **At-risk shifts**: sick leave past its estimated end shown as uncertain, not covered or open. |

## 4 · Kano

| Kind | Features | Bloc's stance |
| --- | --- | --- |
| **Basic**: expected, no credit for having them | Roster view, absence logging, open shift to phones, approve or decline, rest and hours checks, audit log | Copy the best pattern, do not innovate. |
| **Performance**: better is better | Time to fill, quality of suggestions, fewer calls, internal staff first | Match the leaders. |
| **Delighter**: unexpected | Month impact preview, margin map, consent-aware ranking with reasons, at-risk shifts, fairness ledger | Where Bloc excels. |

## Borrow

1. **Explain rule checks** (Quinyx): check every action and explain the result. In Bloc, only rules mapped to manager confirmation can be overridden with a reason; blocked rules remain blocked ([model.md](../model.md), section 3).
2. **Compare internal and external cover** (ShiftMed): keep the cost distinction, but rank ward and agency nurses together. In Bloc, month impact comes before cost; there is no float-pool stage.
3. **Live gap view** (SafeCare): hours short or over and missing skills on one screen, the start of the margin map.
4. **A visible request lifecycle** (Employer product): make waiting and outcomes visible. Bloc uses Sent, Answered and Applied for requests, with gap states defined in [workflow.md](../workflow.md).
5. **Auto re-post on a decline** (Clipboard Health): when cover falls through, recalculate options without losing context. In Bloc, the manager chooses the next request.

## Avoid

1. **Unranked first come, first served.** Bloc first ranks eligible options. For Now gaps it may ask a small group together, re-checking each yes before applying only the cover still needed.
2. **Configuration-heavy setup.** Enterprise suites take months to implement and need an admin to encode rules.
3. **Scores and penalties on staff.** Attendance scores punish sick leave and erode the trust cover depends on.
4. **Heavy acuity data entry.** The manager records staffing need directly, including demand changes; a separate acuity-scoring system is out of scope.
5. **Alert floods.** Broadcasting every open shift to everyone trains nurses to ignore them.

## Gaps Bloc can own

1. **See the month before you change it.** No tool we found publishes the knock-on of a cover choice on rest, Sundays, hours and fairness later in the month.
2. **The margin.** Few tools show which shifts have already spent their spare nurse.
3. **Cover that respects the law of notice.** Requests respect notice and consent; ranking uses declared reachability, not a prediction that a nurse will say yes.
4. **Rules that explain themselves.** Catalan agreement rules built in, each warning naming its tier and source.
5. **Uncertain sick leave.** Shifts past an estimated end shown as at risk, not assumed.

These gaps sit on job step 2 (assess impact) and step 5 (apply safely), exactly where [incidents.md](incidents.md) says the manager works by memory today. Steps 3 and 4 should feel familiar: copy the best patterns there.
