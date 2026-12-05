# Workflow

Re-planning from end to end: what happens from the moment something changes until the month has no open gap again. It follows [model.md](model.md). There is one role, the manager, who plans the month and handles its incidents.

The flow has **five steps**, **four decisions** and **five states a gap can be in**. Steps are named as actions, decisions as the question being decided, states as the condition something is in.

## The flow

```mermaid
flowchart TD
  P([Plan published<br/>February, frozen as the baseline]) --> R[1 · Report incident<br/>what changed: a nurse cannot work,<br/>or a shift needs more or fewer nurses]
  R --> I[2 · See impact<br/>every shift it touches, against what each needs now:<br/>gaps by priority, at-risk shifts, the month's figures]
  I --> G{Is there a gap?<br/>asked for each shift touched}
  G -- Yes --> O[3 · Rank cover options<br/>gap is OPEN<br/>Best fit first, with what it changes in the month;<br/>ward and agency nurses in one list;<br/>blocked ones counted, not shown]
  O --> S{Which option to take?}
  S -- "Leave it" --> L([GAP LEFT OPEN<br/>logged; a shortage needs a reason])
  L -- "Its shift nears,<br/>or the manager reopens it" --> O
  L -- "Shift begins,<br/>still below minimum" --> SS
  S -- "Ask a nurse" --> W[4 · Ask nurse<br/>gap is WAITING FOR AN ANSWER<br/>shift, why them, what they are owed, deadline]
  W --> Q{What did the nurse answer?}
  Q -- "No, or none<br/>by the deadline" --> O
  Q -- Yes --> K{Does it still fit the plan?}
  K -- No --> O
  K -- Yes --> A[5 · Apply change<br/>new version of the plan,<br/>nurse and team notified]
  A -- Covered --> M
  G -- No gap --> M
  O -- "Shortage with no cover<br/>1 h before the start" --> SS([SHIFT STARTED SHORT<br/>logged with what was tried])
  M([Plan up to date<br/>every shift has what it needs])
  M -. "The next incident, or this one changes:<br/>a leave runs on, a nurse is back early" .-> R
```

## Steps

| # | Step | What Bloc does |
| --- | --- | --- |
| 1 | **Report incident** | Takes what changed: a nurse cannot work one or more shifts (sick leave, an absence, training, a schedule conflict), or a shift needs more or fewer nurses. No diagnosis is recorded. An update to an incident, such as a leave that runs on, comes in here too. |
| 2 | **See impact** | Compares every shift the change touches with what that shift needs now. Shows each gap with its priority, the shifts at risk past an uncertain end date, and the month's figures before and after. |
| 3 | **Rank cover options** | The moment the decision is made. For each gap, Bloc ranks what is allowed, ward nurses and agency nurses in one list. The first is marked **Best fit**, with its one-line reason and **What it changes** in the month. Blocked options are counted, not shown. If no option is clean, Bloc says so before showing them. Leaving the gap open is always the last option. |
| 4 | **Ask nurse** | Sends the request: the shift, why them, what they are owed and a deadline. The gap stays open while waiting. |
| 5 | **Apply change** | Re-checks the yes against the plan as it stands, then makes a new version of the plan and tells the nurse and the team. The gap closes here, not when the nurse says yes. |

## Decisions

| # | Decision | Who | Branches |
| --- | --- | --- | --- |
| 1 | Is there a gap? | Bloc | Asked for each shift the change touches. No: the plan is up to date, and the change is logged. Yes: one incident can open several gaps, and each goes through the rest of the flow on its own. |
| 2 | Which option to take? | Manager | Ask the Best fit or another option, or leave the gap open. An option that needs the manager's confirmation (a reason, or the cost of an agency nurse) gets it here, on the spot. |
| 3 | What did the nurse answer? | Nurse | Yes goes to the re-check. A no, or no answer by the deadline, goes back to the options, recalculated. |
| 4 | Does it still fit the plan? | Bloc | The plan may have changed while waiting. If the yes no longer fits, the nurse is told and the next option is offered. |

Priority (Now, Soon, This week, Later) adds no branches: it sets how many nurses are asked at once and how long Bloc waits ([model.md](model.md), sections 2 and 6).

## States of a gap

| State | Meaning | Ends when |
| --- | --- | --- |
| **Open** | The shift has fewer nurses than it needs now. Options are ranked and waiting for the manager. | A nurse is asked, the gap is left, or the shift starts. |
| **Waiting for an answer** | A nurse has a request with a deadline. Still open on the roster. | A yes that still fits; otherwise back to open. |
| **Covered** | The change is applied as a new version of the plan; the nurse and the team know. | Final for the gap. When no gap is left, the plan is up to date. |
| **Gap left open** | The manager chose not to cover it. A margin gap is only logged; a shortage needs a reason. | Its priority rises as the shift nears and it returns to open. If it is a shortage when the shift begins, the shift started short; a margin gap simply passes. |
| **Shift started short** | A shortage with no cover applied 1 h before the start, whether nobody was found or the gap was left open. Logged with what was tried. What the team does on the floor is clinical and out of scope. | The shift passes. |

The plan itself has two states: **published** (the frozen baseline every change is compared with) and, at any moment after, **up to date** (every shift has what it needs) or **with open gaps**. Both ways out of the flow end in "Plan up to date": the change opened no gap, or every gap it opened was covered. The next incident starts the flow again.
