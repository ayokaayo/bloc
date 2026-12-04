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

*Written on the January draft data, which was replaced by a clean February 2027 plan. The scenario will be re-cut on February once it is chosen; until then, read the dates and counts below as illustrative.*

**Tuesday 12 January 2027.** Elena has been on sick leave since the 8th, with an estimated end on the 24th; her shifts to the 11th were covered, the rest are open. At 06:40 Javier texts that his child has a fever and he cannot come in this afternoon.

| Stage | What Carme does | What she thinks | Pain today | Bloc's answer | System state |
| --- | --- | --- | --- | --- | --- |
| **1. Find out** · 06:40 to 07:45 | Reads Javier's text at home. At 07:45 reads the night handover from the duty supervisor: nothing new overnight. | "Another one. Is today's afternoon still safe?" | News arrives by text, scattered, and outside her hours. The night handover is on paper. | Log the incident in two taps from a phone, with a type from the taxonomy. The duty supervisor's actions are in the same log. | Incident reported |
| **2. Make sense** · 08:00 | Opens the roster. Counts the afternoon: 5 planned, now 4, the minimum. Remembers Elena's open shifts and checks those too. | "We're at the minimum, no margin. And Elena's gaps: when does she really come back?" | Counting by hand. The roster does not show that margin is gone or that Elena's end date is only an estimate. | A gap view sorted by priority: this afternoon at minimum (P2), Elena's open shifts by date (P3), shifts past the 24th marked at risk. | Impact assessed (P1 to P4, or no gap) |
| **3. Find cover** · 08:15 | Thinks of who is off and might say yes. Checks from memory who is resting, who has done extra already. | "Gemma's on this morning, but staying on would be a double. Neus always says yes." | Rules and fairness checked from memory. The obvious answer is often the unfair or illegal one. | Ranked options with reasons: who can, who is likely to say yes, what it uses later in the month. Blocked nurses summarised in one line. | Options ranked |
| **4. Ask and wait** · 08:20 to 09:30 | Calls Neus: no answer. Messages Pau. Goes to the bed meeting with her phone face up. | "If nobody answers by 11 I'll call the float pool." | Waiting blocks her morning. Nobody tracks who was asked, so she asks the same people again next time. | Requests sent from Bloc, one at a time for P2, with a timeout and an automatic next option. Answers come back to the same place. | Request pending, then accepted, declined or timed out |
| **5. Apply** · 09:30 | Neus calls back: yes. Carme updates the roster, then sees it is Neus's seventh day in a row. | "She said yes, and it's too late to find someone else. I'll make it up to her." | Knock-on found late, or never. Consent and compensation are not recorded. | The streak shows before the request goes out: Neus's option needs a reason (H-MAX-STREAK), so Jordi and Pau rank above her. A review step before applying shows the change, its knock-on and the compensation owed, re-checked at that moment. | Re-checked, then applied, or applied with consent or a reason logged |
| **6. Close** · 09:35 | Thanks Neus, tells the afternoon team, notes it for payroll. Goes back to Elena's open shifts. | "Now the rest of the month." | The record lives in her head and the messaging group. Payroll gets it at month end, by hand. | The change, who agreed, the compensation and the reason logged once (L-RECORD). The gap list moves on to the next item. | Resolved, or monitoring for at-risk shifts |

**Out of hours:** the same flow, run by the duty supervisor with less context. The gap view and the reasons on each option matter most here, since they replace what the ward supervisor knows by heart. In the morning Carme sees what happened in the log, not in a handover note.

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

1. **Report an incident and see the impact** (stages 1 and 2): log Javier's absence in a few taps and see the month re-sorted by priority, with the margin and at-risk shifts visible.
2. **Choose cover** (stages 3 and 4): the ranked options with their reasons, the blocked summary, and the request loop with its waiting state.
3. **Review and apply** (stage 5): the change, its knock-on later in the month, consent or a reason where a rule needs it, then apply and log.

## Questions to test with a supervisor

- Does the morning above match a real one? What is missing?
- How do you hear about incidents at night and at weekends, and what do you do first in the morning?
- When do you look at the rest of the month: at the incident, or later?
- What would make you trust a suggested option enough to send it?
