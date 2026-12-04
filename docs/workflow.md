# Workflow

Re-planning from end to end: what happens from the moment an incident is reported until the plan is whole again, with the decisions the supervisor makes and the states the system goes through. It follows [model.md](model.md) (gaps, priority, enforcement, cover order, requests) and the morning in [journey.md](journey.md).

## The flow

```mermaid
flowchart TD
  P([Plan published<br/>February, frozen as the baseline]) --> I[Incident reported<br/>who is away, from when, until when]
  I --> A[Impact assessed<br/>plan now against the baseline:<br/>gaps, margin, at-risk shifts]
  A --> G{Is there a gap?}
  G -- "No: at or above target" --> N([No gap<br/>logged])
  G -- "Margin: below target,<br/>not the minimum" --> M{Restore or monitor?}
  M -- Monitor --> MM([Margin monitored<br/>logged, rises in priority as the shift nears])
  M -- Restore --> O
  G -- "Shortage or fit" --> O[Options ranked<br/>blocked ones counted, not shown;<br/>first one marked best fit,<br/>with what it changes in the month]
  O --> C{Any option<br/>without a block?}
  C -- No --> E
  C -- Yes --> S{Supervisor picks}
  S -- "Needs a reason<br/>or an approval" --> W[Reason given,<br/>or approval asked]
  W --> R
  S -- "Ask the nurse" --> R[Request sent<br/>shift, why them, what they are owed, deadline]
  S -- "Leave the gap" --> L([Gap left with a reason<br/>owner and time to look again;<br/>below minimum notifies management])
  R --> Q{Answer?}
  Q -- "Declined, expired<br/>or withdrawn" --> O
  Q -- Accepted --> K{Re-checked:<br/>still fits the plan now?}
  K -- No --> O
  K -- Yes --> AP[Applied<br/>new version of the plan,<br/>the gap closes here]
  AP --> NT([Notified and logged<br/>nurse, team, what is owed])
  NT --> U{End date<br/>uncertain?}
  U -- No --> D([Resolved])
  U -- Yes --> RK([At risk<br/>shifts past the estimate,<br/>looked at again on confirmation])
  E[Escalated<br/>duty supervisor, float coordinator,<br/>external pool] --> O
  E --> L
  E -- "No cover 1 h<br/>before the shift" --> SS([Shift starts short<br/>management told, what was tried logged])
```

## Decision points

| # | Decision | Who | Branches |
| --- | --- | --- | --- |
| 1 | Is there a gap? | Bloc | No gap; margin; shortage or fit. Measured against the plan as published, so a shift published at its minimum is not a gap. |
| 2 | Restore or monitor a margin gap? | Supervisor | Restore goes to options; monitor is logged and the gap's priority rises as its shift nears. |
| 3 | Any option without a block? | Bloc | If none, escalate. Blocked options are never offered, only counted. |
| 4 | Which option? | Supervisor | Ask the nurse, give a reason or seek an approval first, or leave the gap with a reason. |
| 5 | What did the nurse answer? | Nurse | Accepted; declined, expired or withdrawn go back to the options, recalculated. |
| 6 | Does it still fit? | Bloc | The plan may have changed while waiting. If not, the nurse is told and the next option is offered. |
| 7 | Is the end date certain? | Bloc | If not, shifts past the estimate stay at risk until the leave is confirmed or ends. |

Priority (P1 to P4) does not add branches: it sets how many nurses are asked at once and how long Bloc waits ([model.md](model.md), sections 2 and 6).

## System states

| State | Meaning | Ends when |
| --- | --- | --- |
| Plan published | The month's baseline, frozen. Every change is a new version of it. | Never: it stays the baseline. |
| Incident reported | Who is away and when, with an estimated end if uncertain. No diagnosis is recorded. | Impact is assessed, straight away. |
| Impact assessed | The gaps it opens, the margin it uses, the shifts it puts at risk. | Each gap is routed. |
| No gap | The loss is absorbed above target. | (final) |
| Margin monitored | The spare nurse is gone and the supervisor chose to watch it. | The shift passes, or a second loss makes it a shortage. |
| Options ranked | Allowed options in order, with the first marked best fit and what it changes in the month. | An option is picked, or the gap is escalated or left. |
| Request sent | Waiting for the nurse, with a deadline. The gap is still open. | An answer, the deadline, or the supervisor withdraws it. |
| Re-checked | An acceptance tested against the plan as it stands. | Applied, or back to options. |
| Applied | The plan has a new version. The gap is closed. | Notified. |
| Notified | The nurse and the team know; what is owed is logged. | Resolved or at risk. |
| At risk | Covered up to the estimated end; shifts after it are flagged. | The leave is confirmed, extended or ends. |
| Escalated | Handed to the duty supervisor, the float coordinator or an external pool, with an owner. | Cover is found, the gap is left with a reason, or the shift starts short. |
| Gap left with a reason | Run short on purpose. Below minimum, nursing management is told. | The shift passes; reviewed at the time set. |
| Shift starts short | No cover was applied by 1 h before the start, even after escalating. Nursing management is told; what was tried is logged. Clinical measures on the floor are out of scope. | The shift passes. |

## Out of hours

The same flow runs at night, at weekends and on holidays, owned by the duty supervisor. Every gap, request and escalation names its owner. In the morning the ward supervisor sees a handover: what happened, what is still open, who has not answered.
