# Manager journey

> **Appendix: desk research.** Written before the workflow was settled and kept as background. Where it differs from [model.md](../model.md) or [workflow.md](../workflow.md), those win.

Who handles incidents on the ward, and what their day looks like when one hits. This is research track 4, the last one. It combines [rules.md](../rules.md), [incidents.md](incidents.md), [competitors.md](competitors.md) and [cover-ranking.md](cover-ranking.md) into the rationale for the approved [workflow](../workflow.md) and its three prototype moments. Like the rest of the research it comes from desk research, not interviews: treat it as a hypothesis to test with a real manager.

## People

### Carme, nurse manager

- **Role:** supervises the 3rd-floor surgical ward: 30 nurses, 2 students, 32 beds. A nurse for 20 years, manager for 6.
- **In this scenario:** she starts work around 08:00; the incident reaches her phone earlier.
- **Owns:** the monthly plan, published by the 20th of the month before; leave and swap approvals; incidents and agency-cost decisions; the hours and fairness of her team over the year.
- **Her day besides incidents:** bed meetings, audits, supplies, families, the surgeons, onboarding the new graduates. Incidents interrupt all of it.
- **Tools today:** the hospital HR system or a spreadsheet for the roster, the phone, a ward messaging group, memory.
- **Wants:** every shift safe; to be fair, and seen to be fair; not to spend her morning on the phone; no surprises from HR about hours or rest.
- **Fears:** a shift below minimum with nobody to call; breaking a rest or Sunday rule without noticing; always leaning on the same willing nurses until they burn out.

### The nurse asked to cover

- Gets a call or message, often on a day off. Needs to know quickly: which shift, what it pays or gives back, and whether a no is fine.

## A morning with an incident

Scenario A in [scenarios.md](../scenarios.md), on the February 2027 plan. The facts come from the data.

**Wednesday 10 February 2027.** At 06:40 Sergi texts that his child is ill and he cannot come in this afternoon.

| Stage | What Carme does | What she thinks | Pain today | Bloc's answer | Bloc step / gap state |
| --- | --- | --- | --- | --- | --- |
| **1. Find out** · 06:40 to 07:45 | Reads Sergi's text at home, then opens the roster when starting work. | "Another one. Is this afternoon still safe?" | News arrives outside her hours; updates are scattered across messages. | Log the incident in a few taps from a phone. The incident and later updates stay in the same log. | Report incident |
| **2. Make sense** · 08:00 | Opens the roster. Counts the afternoon: 5 planned, now 4, the minimum. | "Still legal, but no spare. If anyone else drops out, we're short." | Counting by hand. The roster does not show that the margin is gone, or where else it is thin. | The afternoon shown as a margin gap, Soon, starts in 7 h. Shifts with no spare this month: 5 before, 6 now. | See impact; open margin gap |
| **3. Decide and find cover** · 08:15 | Decides to get the spare back. Thinks of moving Sofia from this morning: she is already in, and it costs no hours. | "Sofia's here anyway. Easiest is to move her." | The obvious answer moves the problem to another shift, and nobody sees it. Fairness and hours are checked from memory. | One list of cover options, with leave open last: Ainhoa marked **Best fit** ("Furthest behind on her hours, 1 extra shift this year"). **What it changes**: the month back to 5 shifts with no spare. Moving Sofia leaves this morning with no spare, so it ranks below. | Rank cover options; open |
| **4. Ask and wait** · 08:20 to 09:30 | Sends the request to Ainhoa. Goes to the bed meeting. | "If she says no, Jordi." | Waiting blocks her morning. Nobody tracks who was asked, so she asks the same people again next time. | Request sent with a deadline of 10:20 (Soon, 2 h). "If Ainhoa says no: Jordi" is already worked out. Answers come back to the same place. | Ask nurse; waiting for an answer |
| **5. Review and apply** · 09:30 | Ainhoa says yes. Carme checks the change before it goes in. | "Is it still fine? Does it cost her anything later?" | Knock-on found late, or never. Consent and compensation are not recorded. | Re-checked against the plan as it stands. The change, what it changes in the month and what is owed (hours still due, no overtime), then applied as a new version. The affected shifts are reassessed. Here, one applied nurse restores the margin and closes this gap. | Apply; covered when the need is met |
| **6. Close** · 09:35 | Thanks Ainhoa, tells the afternoon team. | "Done. Next." | The record lives in her head and the messaging group. Payroll gets it at month end, by hand. | Ainhoa and the team notified. Who agreed, what is owed and why logged once (L-RECORD). | Covered |

**Scenario B:** the same manager role handles a Sunday night where every ward option is blocked and agency nurses are the best fit. The manager approves their cost when selecting them. If a shortage or fit gap remains at the actual shift start, the roster records it and cover can still be sought during the shift.

## Decision points

The four decisions in [workflow.md](../workflow.md) are:

1. **Is there a gap?** Assess each affected shift against current need. A shift can have a shortage, a fit gap or a lost margin. A shift published at its minimum is tight, not a new gap.
2. **Which option to take?** The manager picks from ward and agency options, or leaves the gap open. Agency cost and permitted policy exceptions are confirmed here. A shortage or fit gap needs a reason to leave; a margin gap is simply logged.
3. **What did the nurse answer?** Yes goes to the re-check. No or no answer by the deadline returns to recalculated options.
4. **Does it still fit the plan?** Re-check against the current roster before applying. Applying then reassesses all affected shifts, including the shift a nurse moved from, and returns remaining gaps to options.

Priority (Now, Soon, This week, Later) controls request timing without adding branches. An uncertain leave end is shown as at risk; a confirmation, extension or early return updates the incident. If the update removes the need for cover, its outstanding requests are withdrawn.

## System states

A gap can be **open**, **waiting for an answer**, **covered**, **left open**, or **started short** (still open when its shift starts). One incident can open several gaps, and one gap can need several nurses. A yes is not cover until applied; partial cover leaves the remaining need visible. The full state table is in [workflow.md](../workflow.md).

A request has three states: **sent**, **answered** and **applied**. Declines, timeouts and withdrawals are answer outcomes. Deadlines stay in the future for late and in-shift incidents; suitable acceptances are applied only while cover is still needed. See [model.md](../model.md), section 6.

## The three moments to prototype

The journey's biggest pains sit in stages 2, 3 and 5. They become the three key moments of the prototype ([HANDOFF.md](../../HANDOFF.md), phase 4):

1. **Report an incident and see the impact** (stages 1 and 2): log Sergi's absence in a few taps and see the afternoon as a margin gap, Soon, with the month's shifts without a spare.
2. **Choose cover** (stages 3 and 4): the ranked options with their reasons, the blocked summary, and the request loop with its waiting state.
3. **Review and apply** (stage 5): the change, its knock-on later in the month, consent or a reason where a rule needs it, then apply and log.

## Questions to test with a manager

- Does the morning above match a real one? What is missing?
- How do you hear about incidents at night and at weekends, and what do you do first in the morning?
- When do you look at the rest of the month: at the incident, or later?
- What would make you trust a suggested option enough to send it?
