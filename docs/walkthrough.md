# Walkthrough

Draft review outline for the current prototype. Allow about four minutes. The three scenario screens are placeholders; the working surfaces today are the canvas, Staff Sheet and reference library.

## Run of show

| Time | Show | Explain |
| --- | --- | --- |
| 0:00–0:40 | Brief and domain context | A nurse manager needs to handle daily incidents without losing sight of the monthly roster. The mock setting is one surgical ward, with 32 beds. |
| 0:40–1:30 | Main canvas | Follow report, impact, options, ask and apply. Show leave open, the request loop and the return to affected shifts after applying partial cover. The diagram describes a proposed product, not an operating rules engine. |
| 1:30–2:30 | Staff Sheet | Change the date and time, switch between ward and agency staff, and open a person. Explain availability, rest, February hours, extra shifts and weekends from the published February plan, with January as the month already worked. |
| 2:30–3:20 | Reference library | Review the assumptions register and the research tables. Separate sourced constraints from local policy assumptions and unvalidated workflow hypotheses. |
| 3:20–4:00 | Next steps | Build and test the three key moments with realistic incidents. Validate the rules and workflow with a manager before presenting suggestions as safe or operational. |

## What works today

- A fixed canvas with readable flow cards and prototype entry points.
- A Staff Sheet driven by the February 2027 plan as published, with January 2027 as worked history, date/time controls, group filters and person details.
- A domain package that checks the whole plan against the rules, counts the plan's headline figures and finds gaps and their priority, with tests.
- Locally readable project documents and research, with tables and source links.
- DNA themes and light, dark or system appearance.

## What is still unfinished

| Area | Current limitation | Next useful step |
| --- | --- | --- |
| Scenario screens | Report incident, choose cover and review/apply are placeholders. | Implement the three moments against a concrete incident. |
| Planning logic | Whole-plan checks, figures, gaps and priorities exist. Cover ranking, requests and apply are not implemented. | Build the scenario functions against the approved model; selectively port useful ideas from the parked draft. |
| Research | Desk research; no manager interviews yet. | Observe an incident end to end and test the decision points. |
| Alternatives | The two alternative directions are not developed. | Explore distinct interaction approaches and compare them using the same task. |

## AI-assisted work

| Tool | Used for | Why | Review responsibility |
| --- | --- | --- | --- |
| Claude Code (Opus) | Desk research, the rules with sources, the model, the February data generator, the checker and the docs. | Fast synthesis across law, agreement text and design, with code to check the reasoning against data. | Every legal claim linked to the BOE or the agreement; every scenario fact computed from the data, not written by hand. |
| Fable and Codex as independent reviewers | Two blind reviews of the whole repo, then a second round on the recommended pick, reconciled into one set of changes. | A second opinion that is not anchored on the first. Where they disagreed, the sources decided. | Disagreements checked against the BOE and the data before changing anything. |
| Codex | UI iterations, the canvas, the Staff Sheet and document readers. | Implementation speed on the design system. | Inspect changes, verify behaviour and decide what ships. |
| Image generation | Fictional staff portraits for the prototype. | Makes the roster feel like people, not IDs. | Appearance is illustrative, not demographic or clinical data. |

## What I got wrong

Found by the two reviews before prototyping, and fixed:

- **The first data broke its own rules.** A 7-day streak, Sundays worked against the agreement, and a night-only nurse on day shifts. The data is now generated, and a whole-plan check finds nothing broken.
- **Three answers to one question.** The canvas, the incident taxonomy and the journey each treated "down to the minimum" differently. The model now has one rule: a lost margin is a gap that can be covered or left open; a shift published at its minimum is tight, not a new gap.
- **Where a rule comes from is not how it is enforced.** I let a nurse's consent override agreement rights; Spanish law does not allow that (ET art. 3.5). Enforcement is now set per rule.
- **The law moved.** Birth leave went from 19 to 20 weeks in November 2026 (RDL 42/2026), after the research was written.
- **Weights that looked precise.** The cover ranking had percentages nobody could defend. It is now a fixed order, with fairness spelled out.

- **The workflow became too elaborate.** The approved version keeps one manager, five steps and four decisions. Agency and leave-open choices share the options list. Review caught premature completion: a single applied nurse may leave a gap, and an unresolved shift still needs actionable cover requests.

## Reflection

With more time, prioritise realistic interactions, manager feedback and validated rules. Judge improvements through concrete incidents: time to find cover, interruptions, clarity of consequences and recovery when a response is declined.
