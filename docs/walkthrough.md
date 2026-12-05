# Walkthrough

Review outline for the current prototype. Allow four to five minutes. The manager's workspace is the main story; the nurse's phone is a short supporting view during the request handoff.

## Starting the demo

Presenter mode is at [/walkthrough/present](/walkthrough/present), linked from Reference; `/walkthrough` itself is the page for the recorded video. Use its chapter bar or Previous/Next to move between resources; **Speaker notes** reveals the script. Visited resources stay mounted, so moving away from the prototype and back preserves the demo. Refreshing resets the demo.

For the live demonstration, open [the manager workspace](/prototype) and click **Restart demo**. Start with the February roster and Sergi's incoming absence alert. Follow **See impact → Find cover → Ask Ainhoa → Send request → Open Ainhoa's phone → View request → Accept request → Back to manager → Check and apply → Apply change**. Presenter mode embeds the working resources; the opening context and closing reflection are short presentation screens.

## Run of show

| Time | Show | Explain |
| --- | --- | --- |
| 0:00–0:25 | Brief and February roster at `/prototype` | A nurse manager handles daily incidents without losing sight of the monthly plan. One surgical ward, 32 beds. The base plan meets minimum staffing. |
| 0:25–0:45 | Main flow | Five steps: report, impact, options, ask and apply. One manager owns the adjustment; a nurse's acceptance is not the final plan change. |
| 0:45–1:20 | Sergi's incident → See impact | His sick leave on 10–16 February opens three gaps. Today’s afternoon drops from 5 to 4, still at minimum. Monthly no-spare shifts rise from 5 to 8. Show today and the later gaps together. |
| 1:20–2:10 | Find cover → Ainhoa → Ask | Compare the recommendation, what changes and the alternatives. Ainhoa adds 8 h; Meritxell’s cover would cost tomorrow morning its spare to preserve her rest. Leaving this margin gap open remains a conscious option. Send Ainhoa the request. |
| 2:10–2:30 | Waiting → Open Ainhoa's phone | Show her personal week and day off. Open the request: the shift, hours, compensation and right to decline. Accept. Her schedule stays unchanged while the manager checks and applies. |
| 2:30–3:10 | Back to manager → Check and apply → Apply change | The answer is an alert. Review the sample re-checks, apply, and show plan version 2 and today’s cover on the roster. No-spare shifts fall from 8 to 7; the two later gaps stay open with Find cover actions. Briefly show that each can be covered or deliberately left open; there is no need to repeat both flows in the presentation. |
| 3:10–3:35 | Two alternatives | The roster keeps monthly consequences in context. Coverage board tests tracking unfinished work; open-shift offers test finding willing cover. This is a retrospective comparison, not a user-tested winner. |
| 3:35–3:55 | Assumptions | Pick one or two of the five questions to validate with a hospital. |
| 3:55–4:20 | Reflection | Figures and gaps are computed; ranking and re-check explanations are samples. Explain what AI helped with, what changed, and what time left out. |

## What works today

- A workspace with report, impact, options, requests, review and apply states for scenario A.
- A roster with day focus, staffing counts, filters, incident markers and visible applied cover.
- A personal mobile schedule at `/prototype/nurse-app`, reading the same plan. Ainhoa's accept/decline updates the manager demo; only Apply adds the shift.
- A Staff Sheet driven by the February plan, with January as worked history, and a readable flow and reference library.
- Computed whole-plan checks, monthly figures, gaps and priorities, with domain tests.

## What is still unfinished

| Area | Current limitation | Next useful step |
| --- | --- | --- |
| Scenario coverage | The demo resolves all three sick-week gaps and next-day knock-ons, one shift at a time. Follow-up cover uses willing ward volunteers within paced hours; other reports and demand changes remain gated. | Add focused scenarios, including shortage and unsuccessful cover. |
| Direct staffing edits | Adding/removing nurses directly from day focus was deliberately left out due to time constraints. | Revisit after validating the incident-led flow; keep it outside this walkthrough. |
| Planning logic | The first-shift ranking/re-check copy stays sampled. Follow-up extra-shift eligibility and re-checks use the current plan, with a bounded fairness comparison. No backend or persistence. | Validate and extend the full sourcing/ranking model. |
| Long absences | Shift-by-shift resolution becomes inefficient across weeks; bulk cover is deliberately deferred. | Review a coverage package across the affected period, with individual consent, combined rest/hours checks and unresolved shifts visible. |
| Nurse app | One nurse, February only, schedule and cover response. A direct visit or refresh seeds the waiting sample; internal navigation preserves the demo state. | Validate that nurses understand proposed versus confirmed shifts. Absence reporting is outside this slice. |
| Research | Desk research; no manager interviews yet. | Observe an incident end to end and test the decision points. |
| Alternatives | Two low-fidelity storyboards illustrate the key decisions; they are not user-tested or connected to the main roster state. | Compare task recovery and awareness of monthly consequences with managers. |

## AI-assisted work

| Tool | Used for | Why | Review responsibility |
| --- | --- | --- | --- |
| Claude Code (Opus) | Desk research, the rules with sources, the model, the February data generator, the checker and the docs. | Fast synthesis across law, agreement text and design, with code to check the reasoning against data. | Every legal claim linked to the BOE or the agreement; every scenario fact computed from the data, not written by hand. |
| Fable and Codex as independent reviewers | Two blind reviews of the whole repo, then a second round on the recommended pick, reconciled into one set of changes. | A second opinion that is not anchored on the first. Where they disagreed, the sources decided. | Disagreements checked against the BOE and the data before changing anything. |
| Codex, with Claude review | UI iterations, the workspace, supporting nurse app, canvas, Staff Sheet and document readers. | Implementation speed on the design system. | Inspect changes, verify behaviour and decide what ships. |
| Image generation | Fictional staff portraits for the prototype. | Makes the roster feel like people, not IDs. | Appearance is illustrative, not demographic or clinical data. |

## What I got wrong

Found through reviews and iteration:

- **The first data broke its own rules.** A 7-day streak, Sundays worked against the agreement, and a night-only nurse on day shifts. The data is now generated, and a whole-plan check finds nothing broken.
- **Three answers to one question.** The canvas, the incident taxonomy and the journey each treated "down to the minimum" differently. The model now has one rule: a lost margin is a gap that can be covered or left open; a shift published at its minimum is tight, not a new gap.
- **Where a rule comes from is not how it is enforced.** I let a nurse's consent override agreement rights; Spanish law does not allow that (ET art. 3.5). Enforcement is now set per rule.
- **The law moved.** Birth leave went from 19 to 20 weeks in November 2026 (RDL 42/2026), after the research was written.
- **Weights that looked precise.** The cover ranking had percentages nobody could defend. It is now a fixed order, with fairness spelled out.

- **The workflow became too elaborate.** The approved version keeps one manager, five steps and four decisions. Agency and leave-open choices share the options list. Review caught premature completion: a single applied nurse may leave a gap, and an unresolved shift still needs actionable cover requests.

- **The first alternatives were superficial.** Plan futures restyled the Options step; a single-incident worklist did not demonstrate managing interruptions. We reconsidered the problem, checked competitor patterns and rebuilt the alternatives around unresolved staffing needs and nurses offering cover.

## Why the roster

“I chose the roster because the exercise centres on changing a monthly plan without creating problems elsewhere. Keeping the plan visible lets the manager inspect the surrounding shifts while reviewing suggested cover and its consequences. Meritxell can solve today’s afternoon only by giving up tomorrow morning to preserve her rest, leaving a new gap tomorrow.

The alternatives optimise for different problems: a coverage board helps manage competing disruptions, while open-shift offers help find willing staff. I would test whether managers struggle most with understanding consequences, tracking outstanding work or finding volunteers. That could change which direction should lead.”

The roster was built before the alternatives were fully developed. Present this as a retrospective assessment, not a claim that testing chose the winner.

## Reflection

“This prototype handles each affected shift without losing previous decisions. That works for demonstrating the three moments, but is inefficient for a long absence. I would next explore reviewing a coverage package across the affected period, with individual consent and unresolved shifts kept visible.”

Known vacation or birth leave should inform the base plan. An unexpected absence can affect already-published shifts in more than one month; publishing the next plan by the 20th is not an automatic replacement mechanism.


With more time, prioritise realistic interactions, manager feedback and validated rules. Judge improvements through concrete incidents: time to find cover, interruptions, clarity of consequences and recovery when a response is declined.
