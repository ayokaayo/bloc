# Supervisor journey

Who handles incidents on the ward, and what their day looks like when one hits. This is research track 4, the last one. It combines [rules.md](rules.md), [incidents.md](incidents.md), [competitors.md](competitors.md) and [cover-ranking.md](cover-ranking.md) into the input for the workflow diagram and the three prototype moments. Like the rest of the research it comes from desk research, not interviews: treat it as a hypothesis to test with a real supervisor.

## Personas

### Carme, ward nurse supervisor (primary)

- **Role:** supervises the 3rd-floor surgical ward: 30 nurses, 2 students, 32 beds. A nurse for 20 years, supervisor for 6.
- **Hours:** weekdays, roughly 08:00 to 15:30. Her phone is on before and after.
- **Owns:** the monthly plan, published by the 20th of the month before; leave and swap approvals; incidents on weekdays; the hours and fairness of her team over the year.
- **Her day besides incidents:** bed meetings, audits, supplies, families, the surgeons, onboarding the new graduates. Incidents interrupt all of it.
- **Tools today:** the hospital HR system or a spreadsheet for the roster, the phone, a ward messaging group, memory.
- **Wants:** every shift safe; to be fair, and seen to be fair; not to spend her morning on the phone; no surprises from HR about hours or rest.
- **Fears:** a shift below minimum with nobody to call; breaking a rest or Sunday rule without noticing; always leaning on the same willing nurses until they burn out.

### Duty supervisor (secondary)

- **Role:** covers the whole hospital at nights, weekends and holidays. Controls the float pool out of hours.
- **Knows:** the hospital, not each ward's nurses, their hours or who owes whom a favour.
- **Needs:** to see at a glance how bad a ward's gap is and who can safely cover, then to hand over to the ward supervisor in the morning.

### The nurse asked to cover (affected)

- Gets a call or message, often on a day off. Needs to know quickly: which shift, what it pays or gives back, and whether a no is fine.

## A morning with an incident

Scenario A in [scenarios.md](scenarios.md), on the February 2027 plan. The facts come from the data.

**Wednesday 10 February 2027.** At 06:40 Sergi texts that his child is ill and he cannot come in this afternoon.

| Stage | What Carme does | What she thinks | Pain today | Bloc's answer | System state |
| --- | --- | --- | --- | --- | --- |
| **1. Find out** · 06:40 to 07:45 | Reads Sergi's text at home. At 07:45 reads the night handover from the duty supervisor. | "Another one. Is this afternoon still safe?" | News arrives by text, scattered, and outside her hours. The night handover is on paper. | Log the incident in a few taps from a phone. The duty supervisor's actions are in the same log. | Incident reported |
| **2. Make sense** · 08:00 | Opens the roster. Counts the afternoon: 5 planned, now 4, the minimum. | "Still legal, but no spare. If anyone else drops out, we're short." | Counting by hand. The roster does not show that the margin is gone, or where else it is thin. | The afternoon shown as a margin gap, P2, starts in 8 h. Shifts with no spare this month: 5 before, 6 now. | Impact assessed: margin gap |
| **3. Decide and find cover** · 08:15 | Decides to get the spare back. Thinks of moving Sofia from this morning: she is already in, and it costs no hours. | "Sofia's here anyway. Easiest is to move her." | The obvious answer moves the problem to another shift, and nobody sees it. Fairness and hours are checked from memory. | Restore or monitor, as a choice. Then the options: Ainhoa marked **Best fit** ("Furthest behind on her hours, 1 extra shift this year"). **What it changes**: the month back to 5 shifts with no spare. Moving Sofia leaves this morning with no spare, so it ranks below. | Options ranked |
| **4. Ask and wait** · 08:20 to 09:30 | Sends the request to Ainhoa. Goes to the bed meeting. | "If she says no, Jordi." | Waiting blocks her morning. Nobody tracks who was asked, so she asks the same people again next time. | Request sent with a deadline of 10:20 (P2, 2 h). "If Ainhoa says no: Jordi" is already worked out. Answers come back to the same place. | Request sent, then accepted, declined or expired |
| **5. Review and apply** · 09:30 | Ainhoa says yes. Carme checks the change before it goes in. | "Is it still fine? Does it cost her anything later?" | Knock-on found late, or never. Consent and compensation are not recorded. | Re-checked against the plan as it stands. The change, what it changes in the month and what is owed (hours still due, no overtime), then applied as a new version. The gap closes here. | Re-checked, applied |
| **6. Close** · 09:35 | Thanks Ainhoa, tells the afternoon team. | "Done. Next." | The record lives in her head and the messaging group. Payroll gets it at month end, by hand. | Ainhoa and the team notified. Who agreed, what is owed and why logged once (L-RECORD). | Notified, resolved |

**Out of hours:** the same flow, run by the duty supervisor with less context. Scenario B in [scenarios.md](scenarios.md) is that case: a Sunday night where every ward nurse is blocked and the float pool is the best fit. In the morning Carme sees what happened in the handover, not in a note.

## Decision points

These are the branches the workflow diagram must show:

1. **Is there a gap?** At or above target: no gap, log it. Below target but not the minimum: a margin gap, which the supervisor restores or monitors. Below the minimum, or a new graduate without a senior: cover is needed. See [model.md](model.md), section 1.
2. **How urgent?** Priority from the gap and the clock (P1 to P4) sets the request mode and timeout.
3. **Which option?** The supervisor picks from the ranked list, or leaves the gap.
4. **Wait or move on?** On a decline or timeout, take the next option, or escalate.
5. **Accept the warnings?** Each rule has its own enforcement ([model.md](model.md), section 3): blocked options are never offered; some need the nurse's yes, some the supervisor's reason, some management's approval.
6. **Escalate or leave the gap?** When options run out: the duty supervisor, an external pool, or a gap left with a logged reason.
7. **Is the end date certain?** If not, shifts past the estimate are marked at risk and revisited when the leave is confirmed or ends.

## System states

`Plan published` → `Incident reported` → `Impact assessed` → either `No gap`, `Margin monitored` or `Options ranked` → `Request sent` → `Accepted`, `Declined`, `Expired` or `Withdrawn` → `Re-checked` → `Applied` (with the nurse's yes, a reason or an approval where needed) → `Notified` → `Resolved`, or `At risk` while an end date is uncertain. Off the main path: `Escalated` and `Gap left with a reason`, both with an owner and a time to look again. Full table in [model.md](model.md), section 6.

## The three moments to prototype

The journey's biggest pains sit in stages 2, 3 and 5. They become the three key moments of the prototype ([HANDOFF.md](../HANDOFF.md), phase 4):

1. **Report an incident and see the impact** (stages 1 and 2): log Sergi's absence in a few taps and see the afternoon as a margin gap, P2, with the month's shifts without a spare.
2. **Choose cover** (stages 3 and 4): the ranked options with their reasons, the blocked summary, and the request loop with its waiting state.
3. **Review and apply** (stage 5): the change, its knock-on later in the month, consent or a reason where a rule needs it, then apply and log.

## Questions to test with a supervisor

- Does the morning above match a real one? What is missing?
- How do you hear about incidents at night and at weekends, and what do you do first in the morning?
- When do you look at the rest of the month: at the incident, or later?
- What would make you trust a suggested option enough to send it?
