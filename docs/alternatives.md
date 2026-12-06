# Alternatives

[Explore the two sketches](/alternatives).

The brief asks for two alternative directions at low fidelity. Each is one clickable blueprint-style screen with three moments in a numbered step bar; a "Try" hint and a pulsing control point at the next action, and a strip of simulate controls stands in for nurses and the clock. They use isolated sample state, not the main prototype's plan. Eligibility, ranking and re-check explanations are illustrative.

## Why the roster is the main direction

We chose the roster as the strongest starting hypothesis for this brief. The task emphasises understanding an incident's monthly impact and adjusting the plan without creating problems elsewhere. Keeping surrounding assignments visible gives the manager context for the recommendation and its consequences.

Sofia is the clearest example: moving her to cover Sergi's afternoon restores that shift from 4 to 5 nurses, but takes the morning from 6 to 5 and removes its spare. The roster keeps both shifts visible; the impact preview explains the consequence. PR 23 adds a consequence across days: Meritxell can cover today only by giving up tomorrow morning to keep her rest, creating another margin gap. It also provides a common starting point for absences, training conflicts and demand changes.

This is a retrospective assessment. The roster was built before the alternatives were fully developed. We have not tested three concepts with managers and selected a winner. Dense information and tracking unfinished requests remain real weaknesses of the roster.

| | Roster workspace | Coverage board · Codex | Open-shift offers · Claude |
| --- | --- | --- | --- |
| Main question | How should I change the plan? | What still needs my attention? | Who is willing and eligible to help? |
| Organising object | Nurse assignments across the month | Unresolved staffing needs and response deadlines | An open shift and its respondents |
| Manager's work | Inspect, compare and adjust assignments | Prioritise, act, switch tasks and resume | Publish, review willing candidates and approve |
| Strongest hypothesis | Understanding consequences is the main difficulty | Tracking unfinished work is the main difficulty | Finding willing cover is the main difficulty |
| Tradeoff | Dense information; requests can be harder to track | Individual working patterns are less visible | Depends on timely participation; extra notifications and rejected volunteers |
| Monthly consequences | Roster plus impact preview | Dated effects on affected shifts | Impact shown against each respondent before application |

All three use the published monthly plan. None guarantees cover when no suitable nurse is available. The two alternatives could become the primary direction if research supports their hypotheses; they are not deliberately weaker demonstrations.

## A · Coverage board

Conceived and implemented by Codex. The original guided worklist contained a useful idea, but showing one incident and one recommendation did not prove its value. This version demonstrates managing unfinished work across disruptions.

### Three frames

1. **Which shift needs me?** A board of staffing needs, with urgency, remaining coverage, pending requests and deadlines. Waiting describes the request, not the safety of the shift. Needs are grouped by shift: several incidents may affect one shift; one absence may affect several shifts.
2. **What changes if I act?** Inspect a need, the suggested cover and dated consequences. Send requests, then work on another need without erasing the first.
3. **What comes back to me?** Replies and missed deadlines require attention. Re-check and apply accepted cover; a timeout returns the need to the action list. The work history preserves what has already been tried.

### Illustrated scenario

Scenario B: Sunday 21 February, 19:00. Montserrat's absence takes tonight's night shift from its published minimum of 3 to 2. No ward option is allowed. Ángela (€38/h, €304 for 8 h) and Irene (€34/h, €272 for 8 h) are the two eligible agency options. Familiarity with the ward ranks Ángela first. The manager approves both rates and asks both; only one cover is needed.

An **additional illustrative training conflict** on Monday 22 February morning takes 6 nurses to 5, still at its minimum. This is a new storyboard assumption, not another incident from the generated plan. Its purpose is to make switching tasks observable.

Try: **Review night shortage → Approve costs and ask both → Review morning margin → Leave morning margin open → Advance to deadline → Review night shortage.** The 19:15 timeout brings tonight back for attention while preserving the other decision. Ask again, or advance to 23:00 to see the unresolved shortage recorded at shift start. The same eligible nurses can be asked again during the shift with a fresh 15-minute deadline. A later request covers only the remaining hours, with its cost adjusted; applying it never removes the earlier shortage from the record. Other sourcing options are outside this sketch.

Alternatively simulate either nurse's yes and apply it: the night returns to minimum, still with no spare. The morning remains unresolved at 5. Acceptance alone never changes staffing.

**What we would test:** with two disruptions, an interruption and a timeout, does the board reduce missed follow-ups? Can managers still explain the consequences for other shifts? A single-incident comparison would not adequately test its premise.

## B · Open-shift offers

Conceived and implemented by Claude. The manager publishes an extra shift to an explicit eligible group; nurses initiate the response. The manager reviews the best fit among willing respondents and applies the change. There is no automatic first-response allocation. This deliberately changes the main design’s sequential requests for a Soon gap; eligibility, monthly consequences and manager application remain shared constraints.

### Three frames

1. **Manager publishes:** The first of three gaps from Sergi's 10–16 February sick leave has 4 nurses against minimum 4 and target 5. Applying today's extra-shift cover reduces February's no-spare count from 8 to 7; the 12 February afternoon and 15 February morning remain open. Publish the extra shift, with hours and compensation, to the four eligible ward volunteers in this sample: Ainhoa, Jordi, Amara and Gemma.
2. **Nurses respond:** Ainhoa and Jordi are the illustrated phone respondents. They can agree to the stated terms if chosen, or decline. A timely yes awaits manager assignment; it is not itself a confirmed shift.
3. **Manager reviews:** compare respondents in the sample model order, including monthly hours and the effect on coverage. Ainhoa remains the best fit if both respond. The manager can choose a suitable respondent without waiting for everyone, review and apply once, then close the other responses.

Try Jordi responding before Ainhoa. His earlier response does not automatically award him the shift. After either cover is applied, the afternoon returns to 5, February's no-spare shifts return from 6 to 5 and 8 hours are added, paid as hours still due. Ainhoa would have 112 monthly hours, Jordi 120, against a pace of 132.

The four recipients are a bounded demonstration, not a new rule that agency must always be contacted later. The offer is published at 08:20 with the existing Soon deadline of 10:20. Two declines leave Amara and Gemma pending; only reaching the deadline closes their unanswered invitations. A yes received on time remains reviewable, while a late answer cannot be applied without a fresh request. No-reply fallback keeps the gap open and points to targeted requests, moving Sofia or agency options. Moving Sofia would still remove the morning's spare; offers for extra shifts do not solve that separate decision. A complete sourcing engine is not implemented.

**What we would test:** do enough eligible nurses respond in time, do managers choose deliberately rather than simply taking the first reply, and do nurses understand interest versus assignment? Observe notification burden and how unsuccessful volunteers experience the outcome.

## Evidence and limits

- [UKG Staffing Dashboard](https://communityfiles.ukg.com/support/KOL/OnlineHelp-WorkforceDimensions/en-us/Content/Scheduling_Manager/ManageStaffingDashboard.htm) explicitly separates daily staffing operations from its Schedule Planner. This supports an operational home alongside the underlying roster.
- [RLDatix SafeCare](https://www.rldatix.com/en-uki/solution/safecare/) describes daily staffing views, staffing needs and redeployment impact. Bloc borrows the visibility principle, not hospital-wide command structures or an acuity engine.
- [Quinyx shift booking approval](https://help.quinyx.com/help-centre/docs/mobile-approve-a-shift-booking) describes manager selection among applicants, relevance ordering and rule checks. Open shifts need not mean first come, first served.

These are first-party product descriptions checked during the rethink, not observed usability results. They establish that the approaches exist, not that they benefit this ward. Compare all three with comparable incidents before changing the main direction.

## What we rejected

- **Plan futures:** mainly another arrangement of the existing Options comparison, rather than a different primary workflow.
- **Advance cover pledges:** Claude explored gathering availability when publishing the month. Confirmation would still be needed, making the mechanism close to a call list while adding preparation and uncertain reserve counts.
- **Automatic plan repair:** materially different, but a credible version needs researched optimisation priorities, consent handling and trust that this lean exercise does not establish.
