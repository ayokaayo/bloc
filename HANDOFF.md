# HANDOFF.md

The shared log of where Bloc stands. Read it before you start, and update it in the same PR as your change, before that PR merges. Keep it short: a reader should know what to do next in two minutes.

## Roadmap

Each phase maps to a deliverable in [docs/brief.md](docs/brief.md).

| # | Phase | Deliverable | Status |
| --- | --- | --- | --- |
| 1 | Context: brief, domain, scenario | [CONTEXT.md](CONTEXT.md), [docs/brief.md](docs/brief.md) | Done |
| 2 | Tooling: repo, deploy, DNA components, canvas, mock ward | This repo, [bloc.miguelangelo.tech](https://bloc.miguelangelo.tech) | Done; UI release approved in PR 12 |
| 3 | Research and flow design: the rules of the game, how supervisors handle incidents today, then the re-planning flow with its branches and states | [docs/rules.md](docs/rules.md), [docs/workflow.md](docs/workflow.md), the canvas | In progress |
| 4 | Prototype of three key moments: report an incident, choose cover, review and apply | `apps/prototype/src/screens` | To do |
| 5 | Two alternative directions, low fidelity | [docs/alternatives.md](docs/alternatives.md) | To do |
| 6 | Assumptions and stakeholder questions, 3 to 5 | [docs/assumptions.md](docs/assumptions.md) | Started |
| 7 | Walkthrough, 3 to 5 minutes, and the AI tools used and why | [docs/walkthrough.md](docs/walkthrough.md) | To do |

## Next up

Use `pnpm test:routes` against Wrangler or a deployment when checking navigation; Vite alone does not reproduce Cloudflare redirects. Review `/index`, now a compact project overview with two destinations (Staff Sheet and the flow canvas), then project references and research lists. Flow nodes and unbuilt alternative/screen cards are no longer duplicated as navigation. On the Staff Sheet, the current roster snapshot is explicit; date and time controls live under Change snapshot. The flow keeps its existing steps and decisions, with separate entry arrows into the preview and short explanations on all 11 nodes. The owner approved merging and deploying this UI release. The DNA dependency is merged in [DNA PR 40](https://github.com/ayokaayo/dna/pull/40). Continue with workflow research and the three prototype moments below.

1. **Navigation, decided:** a workspace with the roster always visible, incidents handled in a side panel beside it, and a slim left rail for Roster, Staff and Incidents. Keep the supervisor in the month while they re-plan. Full CRM-style pages, one per object, become one of the two alternative directions.
2. **Research (phase 3), done:** the rules ([docs/rules.md](docs/rules.md)), incident taxonomy ([docs/incidents.md](docs/incidents.md)), competitor scan ([docs/competitors.md](docs/competitors.md)), cover ranking ([docs/cover-ranking.md](docs/cover-ranking.md)) and supervisor journey ([docs/journey.md](docs/journey.md)). Validate with a real supervisor if one becomes available.
3. **Workflow (phase 3), next:** write `docs/workflow.md` from the decision points and system states in [docs/journey.md](docs/journey.md), and update the canvas nodes in `apps/prototype/src/canvas/graph.ts` to match.
4. **Prototype (phase 4):** the three moments named in [docs/journey.md](docs/journey.md): report an incident and see the impact, choose cover, review and apply. Restore the engine draft first, with the fixes listed in [docs/cover-ranking.md](docs/cover-ranking.md).

## Last done

Newest first. One line per merged PR or decision, with a link.

- **2026-12-04** · Fixed the production overview link: Cloudflare’s default HTML handling redirected `/index` to `/` before the app router ran. Disabled HTML canonicalisation while keeping the SPA fallback. Added `pnpm test:routes [base URL]` for Wrangler or deployment smoke checks; reproduced the 307 before the fix and verified direct routes return app HTML afterwards. In [Bloc PR 13](https://github.com/ayokaayo/bloc/pull/13).

- **2026-12-04** · Owner approved the UI release in [Bloc PR 12](https://github.com/ayokaayo/bloc/pull/12): light canvas, four themes, fixed cards and clear routes, project overview, document readers and illustrated Staff Sheet. DNA dependency merged in [DNA PR 40](https://github.com/ayokaayo/dna/pull/40); source links now target main. Preserved the newer research notes from main. Final typecheck, 10 domain tests and production build pass; existing bundle-size warning remains. Added the required empty `previews` configuration after Cloudflare built successfully but rejected its preview deploy command.

- **2026-12-04** · Separated the ward and external-cover routes into distinct lanes and preview entry points, labelled external cover, and hid editing handles so arrowheads stay visible. Reviewed all 11 flow descriptions; every decision now explains both Yes and No. Browser-checked the whole diagram and close-up routing; typecheck and production build pass. Not released.

- **2026-12-04** · Replaced the all-nodes index with a project overview: Staff Sheet and canvas entry points, compact reference/research lists, and one honest note about unfinished screens. Staff snapshot controls are explained and collapsed by default; page navigation is separate. Profile status names the selected snapshot. Browser-verified changing 08:00 to 16:00 updates the table and profile consistently. Not released.

- **2026-12-04** · Added DNA-styled readers for all project references and five research documents, including a workflow derived from the existing graph, an assumptions register, a draft walkthrough and a repository guide. Renamed Ward and nurses to Staff Sheet; added 38 individual fictional portraits to table rows and the detail panel. Appearance is illustrative and does not add demographic fields to domain data. Prompt provenance lives alongside the portrait assets. Browser-checked project readers, research, staff photos, group filtering and the larger detail portrait; typecheck, 10 domain tests and production build pass. Not released.

- **2026-12-04** · Removed the rejected process comparison pages, routes, navigation links and comparison-only diagram code. Retained the original main flow and the earlier light-mode, theme and fixed-layout improvements. Do not revive the discarded redesign.

- **2026-12-04** · Compact presentation layout on `codex/canvas-light-themes`: 11 uniform DNA cards on an aligned grid, three labelled phases, orthogonal connectors and an outside re-rank loop. Cards cannot be dragged, selected or connected; background pan, zoom and prototype links remain available. Documents and alternatives stay in the shared index. Theme changes refit the diagram. DNA revision `134378a`. Browser-checked Zero and Punch, card drag lock and prototype navigation; DNA contract tests and CanvasNode conformance checks pass. Not released.
- **2026-12-04** · Light canvas and theme comparison ready locally on `codex/canvas-light-themes`: Light is the default for new preferences, explicit saved modes still work, DNA supplies a quieter and more widely spaced dot grid, and its Harbor, Orbit and Punch themes join Zero in the picker with their fonts loaded. DNA revision `807fe45`. Verified all four themes in the browser, grid at overview and reading zoom, and saved Light/Zero after reload. Bloc typecheck, 10 domain tests and production build pass; DNA's 39 token tests, theme contrast checks and web typecheck pass. Not released.
- **2026-12-04** · Engine draft pushed to GitHub as `claude/domain-engine-draft`, unmerged, so work can continue from any machine. Pausing for an adversarial review of the research before the workflow diagram.
- **2026-12-04** · Supervisor journey in [docs/journey.md](docs/journey.md): ward and duty supervisor personas, a morning with an incident from the mock data, seven decision points, the system states, and the three moments to prototype. Research phase done. In [Bloc PR 7](https://github.com/ayokaayo/bloc/pull/7).
- **2026-12-04** · Cover ranking in [docs/cover-ranking.md](docs/cover-ranking.md): five candidate bands, filters by rule tier, six scoring factors led by likelihood of a yes, plain-language reasons per option, and a request loop whose mode and timeout follow priority. Notes what the parked engine draft can reuse. In [Bloc PR 6](https://github.com/ayokaayo/bloc/pull/6).
- **2026-12-04** · Competitor scan in [docs/competitors.md](docs/competitors.md): 10 tools scored on the supervisor's six job steps, a strategy canvas, an ERRC grid and Kano tags. Gaps Bloc can own: month impact before applying, the margin, consent-aware ranking, rules that explain themselves, uncertain sick leave. In [Bloc PR 5](https://github.com/ayokaayo/bloc/pull/5).
- **2026-12-04** · Incident taxonomy in [docs/incidents.md](docs/incidents.md): 15 incident types sorted by effect on the plan (loss, demand, mix, change) and by notice (in shift, same day, short, planned), with frequencies, today's handling and the rules each triggers. Priority comes from the gap and the clock, not the type. In [Bloc PR 4](https://github.com/ayokaayo/bloc/pull/4).
- **2026-12-04** · Rules of the game in [docs/rules.md](docs/rules.md): every scheduling rule in five enforcement tiers (law, agreement, policy, fairness, preferences), each with an ID, source and verified or assumed status. Checked against the BOE and the agreement text. Fixed CONTEXT.md and assumptions: Sundays are an agreement right, birth leave is 19 weeks, vacation is 30 or 34 days. Sick leave rules gathered in one place. In [Bloc PR 3](https://github.com/ayokaayo/bloc/pull/3).
- **2026-12-04** · Nurses page, canvas home, theme switch and ward data, merged in [Bloc PR 1](https://github.com/ayokaayo/bloc/pull/1) and live:
  - The canvas at `/` is driven by one config, `graph.ts`. `/index` lists the same nodes for phones.
  - `/nurses` has 7 columns, a ward and pool filter, and a details panel per person.
  - `packages/domain` holds the ward, the January 2027 plan, its incident history and 2027 leave.
- **2026-12-04** · DNA staff icons and icons on Table headers and badge cells, merged in [DNA PR 39](https://github.com/ayokaayo/dna/pull/39).
- **2026-12-04** · DNA components for Bloc (RosterGrid, Calendar, DatePicker, Drawer, BarChart, Sparkline, CanvasNode), merged in [DNA PR 38](https://github.com/ayokaayo/dna/pull/38).
- **2026-12-04** · Scope call: the planning and rules engine waits for research, because how incidents are judged and cover is ranked is a design decision. Age and gender are out of the staff data.
- **2026-12-04** · Repo set up, Cloudflare Worker deploy on every push to `main`, DNA as a submodule, `AGENTS.md` and `CONTEXT.md` written.

## Open questions

- Will the XIII Catalan private health agreement change annual hours or vacation for 2027? The 2025 figures are verified and assumed to carry over; see [docs/rules.md](docs/rules.md).
- Does the hospital set its own minimums, cover order and agency approval? All tier 3 rules in [docs/rules.md](docs/rules.md) are assumed.
- Who do supervisors ask first, and would nurses accept requests by message? The cover ranking weights in [docs/cover-ranking.md](docs/cover-ranking.md) are assumed.
- Who handles incidents at night and at weekends: the ward supervisor or a hospital duty supervisor? See [docs/incidents.md](docs/incidents.md).
- What does "impact on the monthly plan" mean to a supervisor: gaps, hours, fairness, cost, or something else?

## Parked ideas

- **Recommended pick with a prognosis** (owner's idea): the top-ranked cover option shown as Recommended, with a panel that leads with what the choice prevents later in the month, what the runner-up would cost, and a few before-and-after figures. Deterministic, worded "if nothing else changes", never a probability. Outside cover can be the pick when every internal option damages the month. For the "choose cover" moment. See [docs/cover-ranking.md](docs/cover-ranking.md).

## Deferred

- **Rules engine draft:** plan generator, rules checker, incident impact and cover ranking, with tests. It lives on the branch [`claude/domain-engine-draft`](https://github.com/ayokaayo/bloc/tree/claude/domain-engine-draft), pushed but not merged. It produced the January plan data. Restore it with the fixes listed in [docs/cover-ranking.md](docs/cover-ranking.md).
- **DNA follow-ups:** a Popover anchored to a roster cell, a segmented control, a marker cell for Table (the weekend dots are text today), and native parity for the new pieces.

## How to contribute

1. Read this file, then [AGENTS.md](AGENTS.md) and [CONTEXT.md](CONTEXT.md).
2. Work on a branch, open a PR into `main`, and ask the owner before merging: a merge deploys the site.
3. In the same PR, update this file:
   - Move the roadmap status.
   - Add a line to **Last done**, newest first, dated, with the PR link.
   - Rewrite **Next up** so it is true after your PR.
   - Add or close **Open questions** and **Deferred** items.
