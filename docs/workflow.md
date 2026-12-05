# Workflow

Re-planning from end to end: what happens from the moment something changes until affected shifts are covered or their remaining gaps are explicitly recorded. It follows [model.md](model.md). There is one role, the manager, who plans the month and handles its incidents.

The flow has **five steps**, **four decisions** and **five states a gap can be in**. Steps are named as actions, decisions as the question being decided, states as the condition something is in.

## The flow

```mermaid
flowchart TD
  P([Plan published<br/>February, frozen as the baseline]) --> R[1 · Report incident<br/>what changed: a nurse cannot work,<br/>or a shift needs more or fewer nurses]
  R --> I[2 · See impact<br/>every shift it touches, against what each needs now:<br/>gaps by priority, at-risk shifts, the month's figures]
  I --> G{Is there a gap?<br/>asked for each shift touched}
  G -- Yes --> O[3 · Rank cover options<br/>gap is OPEN<br/>Best fit first, with what it changes in the month;<br/>ward and agency nurses in one list;<br/>blocked ones counted, not shown]
  O --> S{Which option to take?}
  S -- "Leave it" --> L([GAP LEFT OPEN<br/>logged; a shortage or fit gap needs a reason])
  L -- "Its shift nears,<br/>or the manager reopens it" --> O
  L -- "Shift starts or is under way,<br/>shortage or fit unresolved" --> SS
  S -- "Ask a nurse" --> W[4 · Ask nurse<br/>gap is WAITING FOR AN ANSWER<br/>shift, why them, what they are owed, deadline]
  W --> Q{What did the nurse answer?}
  Q -- "No, or none<br/>by the deadline" --> O
  Q -- Yes --> K{Does it still fit the plan?}
  K -- No --> O
  K -- Yes --> A[5 · Apply change<br/>new version of the plan,<br/>nurse and team notified]
  A -- "Re-check affected shifts" --> G
  G -- No gap --> M
  O -- "Shift starts or is under way,<br/>shortage or fit unresolved" --> SS([SHIFT RUNNING WITH AN UNRESOLVED GAP<br/>logged with what was tried;<br/>cover can still be found])
  SS -. "Continue seeking cover" .-> O
  M([Shift has what it needs<br/>other gaps remain visible])
  M -. "The next incident, or this one changes:<br/>a leave runs on, a nurse is back early" .-> R
```

## Steps

| # | Step | What Bloc does |
| --- | --- | --- |
| 1 | **Report incident** | Takes what changed: a nurse cannot work one or more shifts (sick leave, an absence, training, a schedule conflict), or a shift needs more or fewer nurses. No diagnosis is recorded. If an update removes the need for cover, outstanding requests for it are withdrawn. An update to an incident, such as a leave that runs on, comes in here too. |
| 2 | **See impact** | Compares every shift the change touches with what that shift needs now. Shows each gap with its priority, the shifts at risk past an uncertain end date, and the month's figures before and after. |
| 3 | **Rank cover options** | The moment the decision is made. For each gap, Bloc ranks what is allowed, ward nurses and agency nurses in one list. The first is marked **Best fit**, with its one-line reason and **What it changes** in the month. Blocked options are counted, not shown. If no option is clean, Bloc says so before showing them. Leaving the gap open is always the last option. |
| 4 | **Ask nurse** | Sends the request: the shift, why them, what they are owed and a deadline. The gap stays open while waiting. Requests seek the number of nurses still needed; surplus acceptances are not applied. |
| 5 | **Apply change** | Re-checks the yes against the plan as it stands, then makes a new version of the plan and tells the nurse and the team. Reassesses every affected shift, including one a nurse moved from. A gap closes only when its need is met; partial cover returns to options for the remaining need. |

## Decisions

| # | Decision | Who | Branches |
| --- | --- | --- | --- |
| 1 | Is there a gap? | Bloc | Asked for each shift the change touches. No: this shift has what it needs, and the change is logged. Other shifts may still have gaps. Yes: one incident can open several gaps, and each goes through the rest of the flow on its own. A gap belongs to a shift and may need more than one nurse. |
| 2 | Which option to take? | Manager | Ask the Best fit or another option, or leave the gap open. An option that needs the manager's confirmation (a reason, or the cost of an agency nurse) gets it here, on the spot. |
| 3 | What did the nurse answer? | Nurse | Yes goes to the re-check. A no, or no answer by the deadline, goes back to the options, recalculated. |
| 4 | Does it still fit the plan? | Bloc | The plan may have changed while waiting. If the yes no longer fits, the nurse is told and the next option is offered. |

Priority (Now, Soon, This week, Later) adds no branches: it sets how many nurses are asked at once and how long Bloc waits ([model.md](model.md), sections 2 and 6).

## States of a gap

| State | Meaning | Ends when |
| --- | --- | --- |
| **Open** | The shift has a shortage, a new graduate without a senior, or a lost margin. Options are ranked and waiting for the manager. | A nurse is asked, the gap is left, or the need is removed. An unresolved shortage or fit gap at the start is recorded as running with a gap. |
| **Waiting for an answer** | One or more nurses have requests with a deadline. Still open on the roster. | Cover is applied and the remaining need is reassessed; a decline or timeout returns to options. An incident update can remove the need and withdraw requests. |
| **Covered** | The shift has what it needs after a change or an incident update; the roster is current and affected nurses and the team are told. | Final for this gap. Partial cover stays open; other shifts' gaps remain visible. |
| **Gap left open** | The manager chose not to cover it. A margin gap is only logged; a shortage or fit gap needs a reason. | Its priority rises as the shift nears and it returns to open. If a shortage or fit gap remains at the start or arises during the shift, it is recorded as running with an unresolved gap; a margin gap simply passes when the shift ends. |
| **Shift running with an unresolved gap** | A shortage or fit gap remains at the actual start or arises during the shift, whether nobody was found or the gap was left open. Logged with what was tried. Clinical responses are out of scope. | Cover is still sought and can be applied until the shift ends. The gap closes when its need is met or becomes a historical record when the shift ends. |

## Incidents and their status

Most incidents arrive on their own: a nurse reports from her app, the incident lands on the incidents page and an alert asks the manager to look. The flow then starts at step 2, since the report is done. Reporting by hand, on the roster, is the backup and still starts at step 1.

An incident's status follows its gaps; the manager never sets it:

| Status | When |
| --- | --- |
| **Opened** | At least one gap is open with nobody asked, and no request is out. An unread incident carries a "new" mark, not a status of its own. |
| **Waiting answer** | A request is out and not answered, even while later gaps of the same incident wait their turn. The nurse's answer updates the incident on its own: a yes raises an alert to check and apply, a no or a timeout returns to the options. |
| **Settled** | Every gap is covered, left open, or its shift ran with an unresolved gap. |
| **Withdrawn** | The nurse can work after all. Outstanding requests are cancelled and the affected shifts reassessed. |

A gap waiting for an answer shows a clock on the roster, so no one asks a second nurse for the same shift.

The published plan stays the frozen baseline. The current roster separately shows whether any gaps remain. “Shift has what it needs” applies only to the shift assessed: the month is fully covered only when no shift has an unresolved gap. Applying cover loops back through the same gap decision for every affected shift, so partial cover and gaps created by moving a nurse remain visible.

New incidents and updates can enter at any time, including while another gap waits for an answer or remains open. At the actual shift start, any unresolved shortage or fit gap is recorded as running with an unresolved gap, regardless of which step it was in; this does not stop cover requests. A gap reported during the shift follows the same flow. If an update removes the need, withdraw its outstanding requests and reassess the affected shifts.
