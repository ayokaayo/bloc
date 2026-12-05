# Prototype: the workspace

The main direction, built: the roster always visible, the incident panel beside it and a slim left rail. This page maps what the interface delivers. The flow it follows is [workflow.md](workflow.md); the sample content is scenario A in [scenarios.md](scenarios.md).

Open it at `/prototype`. Any state opens directly with `?step=`: `overview`, `report`, `impact`, `options`, `ask`, `waiting`, `recheck`, `applied`. The workflow canvas links open it at its three moments: `?step=report`, `?step=options` and `?step=recheck` (the older `/prototype/incident`, `/prototype/cover` and `/prototype/review` redirect there).

## Layout

| Area | What it holds | Built from |
| --- | --- | --- |
| Top bar | Product, ward, Restart demo, the manager | DNA `TopNav`, `Button`, `Avatar` |
| Left rail | Prototype and case-study pages; opens by its button | DNA `Sidebar`, collapsed |
| Month header | The demo's date and clock, plan version | Bloc |
| Month strip | Below minimum, no spare, below target, rules touched, extra shifts, agency shifts; a change since the published plan shows the old value struck through. Each box explains itself on hover and is a switch: on, it takes its own muted colour and lights its shifts on the roster (day header, staffing count and shift tiles) | Bloc `MonthStrip`, computed by `figures()` and `figureShifts()` |
| Filters | Everyone, or by rotating, nights only, mornings only, new graduates, students, agency: the same icons as the nurse column | Bloc `Filters` |
| Roster | February with staffing on top (morning, afternoon, night against minimum and target; under target orange, under minimum red; collapsible), then 30 nurses and 2 students. Shifts and leave as coloured icon tiles: leave hatched, training dashed. Each nurse's contract and restrictions as icons with a hint. Every cell has a hover state. Uncovered cells marked; a cover marks both ends, Replaced on the nurse who can't work (no longer assigned) and Covering on the nurse who covers, and clicking either opens the cover's details. Clicking a shift reports an incident, Shift-click extends it to a period, clicking the selected cell again lets it go. Clicking a day's header opens day mode: the nurse column steps aside, the day's cells become cards with photo and name, and the rows restack softly in shift order (morning, afternoon, night, affected absence, off); unrelated leave stays hidden, while uncovered, waiting and replaced nurses remain visible; the staffing counts name their shift and the rest of the month dims. Other dates and their cells are disabled, including for keyboard use; click the active date again or press Escape to return before choosing another day | Bloc `Roster` |
| Side panel | One state of the flow at a time, with the step trail | Bloc panel with a fixed action footer; wider for the options |

## Panel states

| State | Step | Gap state | What it shows | Leads to |
| --- | --- | --- | --- | --- |
| Gaps | | none, or left open | Plan up to date, or the open gaps with kind, priority and state | Report incident, Find cover |
| Report incident | 1 | | What changed (a nurse can't work, or a shift's need changes) as large radio cards, nurse with photo and icons, a period (one day or more) and the shifts in it, reason; no diagnosis. Milestone steps on top, one wide action at the bottom | See impact |
| Cover | | covered | Who can't work, who covers, when it was reported, asked, answered and applied | Back to gaps |
| Impact | 2 | Open | Gaps opened, with kind, priority and hours to start; the month's change; shifts at risk | Find cover |
| Which option to take? | 3 | Open | Ranked options, ward and agency in one list; Best fit with its reason; the picked option opens with what it needs, its facts and **What it changes**; if the best fit says no; blocked counted, not shown; how options are ranked; Leave it open last | Ask, Approve cost and ask, Leave it open |
| Ask nurse | 4 | Open | The request as sent: shift, why them, what they're owed, deadline, the message | Send request |
| Waiting for an answer | 4 | Waiting for an answer | Who was asked, sent, deadline, what happens with no answer; prototype buttons for the answer | Yes: re-check. No or no answer: back to options, recalculated |
| Does it still fit the plan? | 5 | Waiting for an answer | The yes re-checked against the plan as it stands | Apply change |
| Change applied | 5 | Covered | This afternoon covered, version 2, the gaps still open later in February (the rest of the leave, and any knock-on of the cover), what was logged, who was told | Done |

Started short is drawn by the state badge but has no screen yet: it belongs to scenario B.

**Problems ahead.** Sergi's leave opens three gaps across the week (Soon, This week, Later); after today's is handled, the other two stay in Today's "Coming up" and on the roster. Meritxell's option covers today but gives up her Thursday morning to keep 12 h rest: its tag, a knock-on notice, a Thursday row in What it changes and both her cells lit on the roster show the cost before she is asked. The month's count of shifts with no spare does not move for it, which is why the per-day view matters.

**Continue through the incident.** After deciding the first shift, each remaining gap offers Find cover. A bounded list of willing ward nurses is recalculated for that date against the accumulated plan. Availability, contract pattern, restrictions, cross-month rest and other modelled checks are applied; this slice conservatively caps rolling seven-day work at 48 h and offers only extra shifts within paced monthly hours. Candidates are compared by existing extra shifts, hours still due and weekends. The first-shift ranking stays sampled; this is not the full sourcing engine.

Each follow-up has its own request, response and outcome. A timely yes waits for manager Apply, which rechecks the current plan; decline, timeout and withdrawal change no assignments. One request at a time is supported, with a resume action after navigation. Later nurse responses use labelled simulation buttons; the phone remains Ainhoa's first-shift preview. Applying adds another plan version and retains previous covers. Leave this gap open logs a margin decision, keeps the actual staffing short of target and provides Reopen gap. The incident settles once every gap has a decision. Meritxell's next-day knock-on uses the same continuation; remaining-hours cover for Sofia's already-started morning is outside this slice, with an explicit explanation and leave-open action.

**Long absences / bulk cover — deliberately deferred.** Resolving every shift individually becomes inefficient for unexpected leave over several weeks. The next direction is one affected-period review with a proposed coverage package across several nurses, individual consent, combined rest/hours checks and partial application. Known vacation or birth leave belongs in the base plan; unexpected leave spanning published shifts needs replanning. The 20th is next month's publication deadline, not an automatic replacement event. General monthly planning and cross-month package assignment remain outside this prototype.

**Cover preview on the roster.** While choosing, asking or reviewing one candidate, a labelled preview pins the affected nurse and selected candidate together above the other rows. Selecting another option replaces the second row in place; the rest of the roster is subdued, with Show normal roster available. Filters cannot hide the pair and an unassigned agency nurse can appear without being added to the plan. Proposed additions/removals are dashed and labelled by +/−; only changed staffing cells show current → if applied. Headline totals and the underlying plan stay actual until Apply. The month view temporarily replaces day focus so another day's consequence remains visible; the previous day focus returns when previewing ends. Options retain keyboard focus and the preview announces the selected nurse. This works for the first-shift sample and the date-specific follow-ups. All-candidate overlays remain outside this slice.

## Bloc's own components

DNA has no component for these yet, so Bloc composes them from DNA primitives and tokens (`src/screens/workspace/parts.tsx`, `workspace.css`): the month roster (DNA's RosterGrid draws letters, keeps coverage under the grid and cannot tint columns), its glyphs from the Phosphor family DNA uses, the filters, the hint, the step trail, the month strip, the option card with Best fit, the What it changes table, gap state and priority badges, key-value facts and the prototype-only answer box. Candidates for DNA once the design settles.

## What is real and what is sample

- **Computed:** the plan versions (an absence removes the nurse's shifts in the period, a cover adds one, and a cover that would break 12 h rest gives up the nurse's next shift), every figure, every gap and its priority, including gaps ahead in the month and a cover's knock-on, What it changes for each option, the roster and its coverage.
- **Sample, from scenario A:** the option list, its order and reasons, the nurses' hours and fairness facts, the blocked counts and the re-check items. Cover ranking is not ported yet.
- **Not built:** demand changes (disabled with an explanation), cover for other nurses or periods, the agency approval detail, scenario B. The form can explore other nurses and periods, but progressing is limited to Sergi's sick leave from 10 to 16 February, with the original sampled options for 10 February and checked extra-shift options for the remaining dates. Unrelated incidents stay gated. Restart the demo before reporting a second incident.

**Deliberately deferred due to time constraints:** direct add/remove staffing actions in day focus. The current prototype demonstrates adjustments through a reported incident and reviewed cover. A general shift editor would need its own request and impact handling; it is outside this exercise slice.

## Incidents and alerts (round 4)

| Part | What it shows |
| --- | --- |
| Alert, on Today | A new incident from a nurse's app (See impact, Open incident), and a nurse's yes (Check and apply). The Incidents item in the rail counts alerts. |
| Incidents page (`/prototype/incidents`) | February's live incident and a withdrawn one, then January's 14 as worked, settled. Filter by status: Opened, Waiting answer, Settled, Withdrawn. |
| Incident profile (panel) | Status and source, the nurse, where it stands, its gaps with their state, a timeline, and the next action. While waiting, the nurse's answer can be simulated here. |
| Roster | A gap waiting for an answer carries a clock badge. |

Decision panels share one language: a gap card (shift, staffing meter, labelled Kind, Priority and State tags with hints), system notices with an icon, big numbers for facts, and "What it changes" with moved figures first and unchanged ones in one line.

Milestones: a done step can be reopened with a click while nothing is sent; steps that can't change (reported from the app, request out, applied) look disabled and say why on hover. Across the platform, component edges use DNA’s default border width (1 px in Zero) in every state. Selection changes colour or fill, with no doubled inset stroke; focus alone gets DNA’s focus width (2 px in Zero): the built-in edge on DNA controls, an outline on custom controls. Elevation uses DNA shadows. The panel body uses the surface token (white in light mode); secondary buttons have a grey fill.

## Navigation

The site follows the brief (sitemap in `apps/prototype/src/routes.ts`). The overview at `/` has one card per deliverable: Workflow (`/flow`), Clickable prototype (`/prototype`), Alternatives (`/alternatives`), Assumptions (`/assumptions`) and Walkthrough (`/walkthrough`). Everything else is under Reference (`/reference`, documents at `/documents/<slug>`). Every deliverable page starts with the same "← Overview" link; a reference document goes back to Reference.

The rail exists only inside the prototype: Roster, Incidents, Nurse app, Staff. The incident panel stays beside Roster and Incidents. The top bar and the browser tab name the page. Browser Back walks the pages, and coming back to the roster returns the panel to the step it was at, unless the incident changed in between. Only Restart demo restarts the demo. Older addresses (`/index`, `/nurses`, `/prototype/flow`, `/prototype/documents/...` and so on) redirect to their current page, replacing the history entry so Back never lands on them. The rail opens by its button only.


## Supporting nurse app

`/prototype/nurse-app` translates Ainhoa's personal roster into a February week selector, selected-day detail and upcoming shifts. It is a supporting mobile concept, outside the manager shell, with a phone-width surface on desktop. It reads the same live plan as the roster.

After sending Ainhoa's cover request, **Open Ainhoa's phone** replaces the simulated Yes/No buttons. The request explains the shift, deadline, extra hours and compensation; declining requires no reason. Acceptance remains pending until the manager applies, at which point the shift appears in the personal schedule. Timeout history is described as closed, without claiming she declined. Other candidates retain the existing simulated responses.

**Back to manager** and browser Back preserve the shared in-memory flow. The Case study rail also opens Nurse app. A direct visit or refresh seeds the sample waiting request, as the other prototype entry points seed a scenario state. Internal navigation does not reset it. No backend, cross-device sync, absence-report form or wider nurse app is implied. The walkthrough uses this view for 15–20 seconds after Send request. [Lean plan and Claude review decisions](plans/nurse-mobile.md).
