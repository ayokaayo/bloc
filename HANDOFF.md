# HANDOFF.md

The shared log of where Bloc stands. Read it before you start, and update it in the same PR as your change, before that PR merges. Keep it short: a reader should know what to do next in two minutes.

## Roadmap

Each phase maps to a deliverable in [docs/brief.md](docs/brief.md).

| # | Phase | Deliverable | Status |
| --- | --- | --- | --- |
| 1 | Context: brief, domain, scenario | [CONTEXT.md](CONTEXT.md), [docs/brief.md](docs/brief.md) | Done |
| 2 | Tooling: repo, deploy, DNA components, canvas, mock ward | This repo, [bloc.miguelangelo.tech](https://bloc.miguelangelo.tech) | Done |
| 3 | Research and flow design: how supervisors handle incidents today, then the re-planning flow with its branches and states | [docs/workflow.md](docs/workflow.md), the canvas | Next |
| 4 | Prototype of three key moments: report an incident, choose cover, review and apply | `apps/prototype/src/screens` | To do |
| 5 | Two alternative directions, low fidelity | [docs/alternatives.md](docs/alternatives.md) | To do |
| 6 | Assumptions and stakeholder questions, 3 to 5 | [docs/assumptions.md](docs/assumptions.md) | Started |
| 7 | Walkthrough, 3 to 5 minutes, and the AI tools used and why | [docs/walkthrough.md](docs/walkthrough.md) | To do |

## Next up

1. **Navigation, decided:** a workspace with the roster always visible, incidents handled in a side panel beside it, and a slim left rail for Roster, Staff and Incidents. Keep the supervisor in the month while they re-plan. Full CRM-style pages, one per object, become one of the two alternative directions.
2. **Research (phase 3):** how supervisors find out about an incident, who they call, in what order, and what they check before saying yes. Feed it into the workflow, then decide how incidents are judged and cover is ranked.
3. **Workflow (phase 3):** write `docs/workflow.md` and update the canvas nodes in `apps/prototype/src/canvas/graph.ts` to match.

## Last done

Newest first. One line per merged PR or decision, with a link.

- **2026-12-04** · Nurses page, canvas home, theme switch and ward data, merged in [Bloc PR 1](https://github.com/ayokaayo/bloc/pull/1) and live:
  - The canvas at `/` is driven by one config, `graph.ts`. `/index` lists the same nodes for phones.
  - `/nurses` has 7 columns, a ward and pool filter, and a details panel per person.
  - `packages/domain` holds the ward, the January 2027 plan, its incident history and 2027 leave.
- **2026-12-04** · DNA staff icons and icons on Table headers and badge cells, merged in [DNA PR 39](https://github.com/ayokaayo/dna/pull/39).
- **2026-12-04** · DNA components for Bloc (RosterGrid, Calendar, DatePicker, Drawer, BarChart, Sparkline, CanvasNode), merged in [DNA PR 38](https://github.com/ayokaayo/dna/pull/38).
- **2026-12-04** · Scope call: the planning and rules engine waits for research, because how incidents are judged and cover is ranked is a design decision. Age and gender are out of the staff data.
- **2026-12-04** · Repo set up, Cloudflare Worker deploy on every push to `main`, DNA as a submodule, `AGENTS.md` and `CONTEXT.md` written.

## Open questions

- Which annual hours and vacation days does the Catalan private health agreement in force in 2027 set? The current figures are assumed; see [docs/assumptions.md](docs/assumptions.md).
- How does a supervisor decide between asking a ward nurse for an extra shift, borrowing from the float pool and booking an agency? This decides the cover ranking.
- What does "impact on the monthly plan" mean to a supervisor: gaps, hours, fairness, cost, or something else?

## Deferred

- **Rules engine draft:** plan generator, rules checker, incident impact and cover ranking, with tests. It lives on the local, unpushed branch `claude/domain-engine-draft` on the owner's machine. It produced the January plan data. Restore it once research settles the rules.
- **DNA follow-ups:** saved themes beyond `zero`, a Popover anchored to a roster cell, a segmented control, a marker cell for Table (the weekend dots are text today), and native parity for the new pieces.

## How to contribute

1. Read this file, then [AGENTS.md](AGENTS.md) and [CONTEXT.md](CONTEXT.md).
2. Work on a branch, open a PR into `main`, and ask the owner before merging: a merge deploys the site.
3. In the same PR, update this file:
   - Move the roadmap status.
   - Add a line to **Last done**, newest first, dated, with the PR link.
   - Rewrite **Next up** so it is true after your PR.
   - Add or close **Open questions** and **Deferred** items.
