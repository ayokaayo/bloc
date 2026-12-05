# HANDOFF.md

The shared log of where Bloc stands. Read it before you start, and update it in the same PR as your change, before that PR merges. Keep it short: a reader should know what to do next in two minutes.

## Roadmap

Each phase maps to a deliverable in [docs/brief.md](docs/brief.md).

| # | Phase | Deliverable | Status |
| --- | --- | --- | --- |
| 1 | Context: brief, domain, scenario | [CONTEXT.md](CONTEXT.md), [docs/brief.md](docs/brief.md) | Done |
| 2 | Tooling: repo, deploy, DNA components, canvas, mock ward | This repo, [bloc.miguelangelo.tech](https://bloc.miguelangelo.tech) | Done; UI release approved in PR 12 |
| 3 | Research and flow design: the rules of the game, how supervisors handle incidents today, then the re-planning flow with its branches and states | [docs/rules.md](docs/rules.md), [docs/workflow.md](docs/workflow.md), the canvas | Done; owner approved the simplified flow and review fixes on 5 December; canvas matches the workflow |
| 4 | Prototype of three key moments: report an incident, choose cover, review and apply | `apps/prototype/src/screens` | To do |
| 5 | Two alternative directions, low fidelity | [docs/alternatives.md](docs/alternatives.md) | To do |
| 6 | Assumptions and stakeholder questions, 3 to 5 | [docs/assumptions.md](docs/assumptions.md) | Started |
| 7 | Walkthrough, 3 to 5 minutes, and the AI tools used and why | [docs/walkthrough.md](docs/walkthrough.md) | To do |

## Next up

Navigation and release notes from the UI release: check routes with `pnpm test:routes` against Wrangler or a deployment, since Vite alone does not reproduce Cloudflare redirects. `/index` is a compact project overview with two destinations, Staff Sheet and the flow canvas.

**Start here:**

1. **Reconcile context with the approved workflow:** check `CONTEXT.md`, assumptions and older research against `docs/model.md` and `docs/workflow.md`. Preserve research evidence while making superseded product decisions explicit.
2. **Owner to confirm the remaining cuts:** move the research docs to an appendix, freeze the UI extras, and delete merged branches (keeping the engine draft). Nothing has been moved or deleted.
3. **Alternatives before the main design hardens:** the workspace with a side panel is the lead direction. Sketch the guided worklist and object pages against scenario A, and the worklist against scenario B.
4. **Prototype (phase 4):** the three moments in [docs/scenarios.md](docs/scenarios.md), scenario A, built on the five steps and five gap states in [docs/workflow.md](docs/workflow.md). Port only the engine functions the scenario needs; the draft is a rewrite, not a restore (see Deferred).
5. **Walkthrough last.** It still describes the older flow.

The research docs (incidents, journey, cover ranking, competitors) were not rewritten: they still say supervisor, duty supervisor, nursing management and P1 to P4. [docs/model.md](docs/model.md) wins where they differ.

## Last done

Newest first. One line per merged PR or decision, with a link.

- **2026-12-05** · Owner approved the simplified workflow and its Codex/Claude review fixes in [Bloc PR 17](https://github.com/ayokaayo/bloc/pull/17): late and in-shift incidents stay actionable; apply re-checks all affected shifts and preserves partial cover; the canvas returns left-open gaps to options; unresolved fit gaps require a reason and remain visible during the shift. Incident updates withdraw requests when cover is no longer needed. Five steps and four decisions remain. Typecheck, 24 domain tests and production build pass; headless canvas rendering has no runtime errors and both return paths are present. Claude's final review recommends merge. The existing bundle-size warning remains. Context reconciliation follows this merge.

- **2026-12-05** · The workflow tightened, as the owner asked, after two reviews against the brief. One role, the manager, who approves an agency nurse on the spot: the ward supervisor, duty supervisor and nursing management split is gone. An incident is now "a nurse cannot work, or a shift needs more or fewer nurses", so demand changes enter the flow, and one incident can open several gaps. Gaps are measured against what the shift needs now (`gaps.ts`: a demand change moves the target with the minimum, with a test). The flow is five steps (report, impact, options, ask, apply), four decisions and five gap states (open, waiting for an answer, covered, left open, started short), down from 7 decisions and 14 states. Escalation and "restore or monitor" are gone: agency nurses and "leave it open" are options in the one list. Enforcement has four levels, a request three states, and priorities are named Now, Soon, This week and Later, which closes the PR- rename question. Canvas redrawn to match. In [Bloc PR 17](https://github.com/ayokaayo/bloc/pull/17).
- **2026-12-04** · The float pool is replaced by an agency, as the owner asked, so outside sourcing actually happens. A finite list of 12 agency nurses (6 new, shown with initials), each free about 1 day in 4, so 2 to 4 are free on a date. They carry their own terms instead of hours, weekends and extra shifts: rate, how fast they confirm, shifts on this ward in the last 12 months, and whether they take nights. Among agency nurses, knowing the ward ranks before rate. Approval is always needed, and an agency nurse is never a new graduate's senior (checked in code). The unlimited agency nurse on demand is gone, so cover can run out and the shift can start short. Staff Sheet has an Agency view and drawer with those terms. Scenario B: 4 free, 2 days-only, so Ángela and Irene are asked; if neither says yes, the shift starts short. Only one January agency cover changed in the regenerated data; ward data and scenario A are unchanged. In [Bloc PR 16](https://github.com/ayokaayo/bloc/pull/16).
- **2026-12-04** · Renamed, as the owner asked: gap kinds and incident effects are now shortage and fit (was deficit or loss, and mix); margin stays. Urgency is called priority everywhere, levels P1 to P4. Added the contingency the model lacked: with no cover applied 1 h before the shift, the gap escalates on its own, and if nothing comes the shift starts short, management is told and what was tried is logged; clinical measures are out of scope. The canvas now follows docs/workflow.md: gap kinds, restore or monitor, escalation, the request loop, the re-check and the new contingency state. In [Bloc PR 15](https://github.com/ayokaayo/bloc/pull/15).
- **2026-12-04** · Scenarios chosen in [docs/scenarios.md](docs/scenarios.md): A, Sergi's afternoon on 10 February, for the prototype; B, a Sunday night with no spare on 21 February, for the guided worklist alternative. Facts computed from the data. Journey, cover ranking examples, alternatives, assumptions and walkthrough updated to match; Javier renamed Sergi. In [Bloc PR 14](https://github.com/ayokaayo/bloc/pull/14).
- **2026-12-04** · Re-planning model in [docs/model.md](docs/model.md), confirmed by the owner: three kinds of gap (deficit, mix, margin) measured against the published plan, urgency from the gap and the clock, enforcement set per rule instead of per tier, cover compared in a fixed order instead of weights, the best fit option and what it changes, and a request lifecycle in which the gap closes only when a change is applied. Gaps and urgency are code (`gaps.ts`) with tests. The workflow diagram, with its decision points and states, is in [docs/workflow.md](docs/workflow.md). Incidents, journey, cover ranking and rules now point to it. In [Bloc PR 11](https://github.com/ayokaayo/bloc/pull/11).
- **2026-12-04** · Schedule rebuilt for February 2027, with January 2027 as worked history (14 incidents, cover spread across volunteers and the float pool). Built by `packages/domain/scripts/generate.ts`; a whole-plan check (`check.ts`) finds no rule broken across both months, and the tests prove each check catches its rule. Added the plan's headline figures (`figures.ts`) for before-and-after comparisons, a frozen published plan, year-to-date hours, and hours paced per day of the year. The three pregnant nurses carry a mornings-only restriction instead of a pregnancy flag; incident notes and the sick-day count are gone. Tight spots: 5 shifts at their minimum, all on Sundays, one of them the night of 21 February while Biel is on vacation. In [Bloc PR 10](https://github.com/ayokaayo/bloc/pull/10).
- **2026-12-04** · Adversarial review of the research by two independent reviewers, then reconciled. Fixed in this PR: birth leave is 20 weeks and bereavement 10 working days (RDL 42/2026, checked in the BOE), night-worker overtime exceptions (RD 1561/1995 art. 32), two wrong BOE links, overstated rules (daily maximum, vacation uplift, sick pay, holiday rate, sick certificates, notice), the absence figures (7.6 % and 5.95 %), the employer row no longer scored, and two name clashes (Carmen is now Neus, Xavier is now Biel). Decided: schedule moves to February 2027, data breaks get repaired. In [Bloc PR 9](https://github.com/ayokaayo/bloc/pull/9).
- **2026-12-04** · Fixed the production overview link: Cloudflare’s default HTML handling redirected `/index` to `/` before the app router ran. Disabled HTML canonicalisation while keeping the SPA fallback. Added `pnpm test:routes [base URL]` for Wrangler or deployment smoke checks; reproduced the 307 before the fix and verified direct routes return app HTML afterwards. In [Bloc PR 13](https://github.com/ayokaayo/bloc/pull/13).
- **2026-12-04** · Owner approved the UI release in [Bloc PR 12](https://github.com/ayokaayo/bloc/pull/12): light canvas, four themes, fixed cards and clear routes, project overview, document readers and illustrated Staff Sheet. DNA dependency merged in [DNA PR 40](https://github.com/ayokaayo/dna/pull/40); source links now target main. Preserved the newer research notes from main. Final typecheck, 10 domain tests and production build pass; existing bundle-size warning remains. Added the required empty `previews` configuration after Cloudflare built successfully but rejected its preview deploy command.
- **2026-12-04** · Separated the ward and external-cover routes into distinct lanes and preview entry points, labelled external cover, and hid editing handles so arrowheads stay visible. Reviewed all 11 flow descriptions; every decision now explains both Yes and No. Browser-checked the whole diagram and close-up routing; typecheck and production build pass. Not released.
- **2026-12-04** · Replaced the all-nodes index with a project overview: Staff Sheet and canvas entry points, compact reference/research lists, and one honest note about unfinished screens. Staff snapshot controls are explained and collapsed by default; page navigation is separate. Profile status names the selected snapshot. Browser-verified changing 08:00 to 16:00 updates the table and profile consistently. Not released.
- **2026-12-04** · Added DNA-styled readers for all project references and five research documents, including a workflow derived from the existing graph, an assumptions register, a draft walkthrough and a repository guide. Renamed Ward and nurses to Staff Sheet; added 38 individual fictional portraits to table rows and the detail panel. Appearance is illustrative and does not add demographic fields to domain data. Prompt provenance lives alongside the portrait assets. Browser-checked project readers, research, staff photos, group filtering and the larger detail portrait; typecheck, 10 domain tests and production build pass. Not released.
- **2026-12-04** · Removed the rejected process comparison pages, routes, navigation links and comparison-only diagram code. Retained the original main flow and the earlier light-mode, theme and fixed-layout improvements. Do not revive the discarded redesign.
- **2026-12-04** · Compact presentation layout on `codex/canvas-light-themes`: 11 uniform DNA cards on an aligned grid, three labelled phases, orthogonal connectors and an outside re-rank loop. Cards cannot be dragged, selected or connected; background pan, zoom and prototype links remain available. Documents and alternatives stay in the shared index. Theme changes refit the diagram. DNA revision `134378a`. Browser-checked Zero and Punch, card drag lock and prototype navigation; DNA contract tests and CanvasNode conformance checks pass. Not released.
- **2026-12-04** · Light canvas and theme comparison ready locally on `codex/canvas-light-themes`: Light is the default for new preferences, explicit saved modes still work, DNA supplies a quieter and more widely spaced dot grid, and its Harbor, Orbit and Punch themes join Zero in the picker with their fonts loaded. DNA revision `807fe45`. Verified all four themes in the browser, grid at overview and reading zoom, and saved Light/Zero after reload. Bloc typecheck, 10 domain tests and production build pass; DNA's 39 token tests, theme contrast checks and web typecheck pass. Not released.
- **2026-12-04** · Engine draft pushed to GitHub as `claude/domain-engine-draft`, unmerged, so work can continue from any machine. Pausing for an adversarial review of the research before the workflow diagram.
- **2026-12-04** · Supervisor journey in [docs/journey.md](docs/journey.md): ward and duty supervisor personas, a morning with an incident from the mock data, seven decision points, the system states, and the three moments to prototype. Desk research done; nothing validated with a supervisor yet. In [Bloc PR 7](https://github.com/ayokaayo/bloc/pull/7).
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
- Does the hospital set its own minimums and cover order? All tier 3 rules in [docs/rules.md](docs/rules.md) are assumed.
- Who do supervisors ask first, and would nurses accept requests by message? The cover ranking weights in [docs/cover-ranking.md](docs/cover-ranking.md) are assumed.
- Who handles incidents at night and at weekends, and can a manager approve an agency nurse alone? Bloc assumes one manager who can; see [docs/assumptions.md](docs/assumptions.md).
- What does "impact on the monthly plan" mean to a supervisor: gaps, hours, fairness, cost, or something else?
- Does RDL 42/2026 survive its vote in Congress, and when can the 20th week of birth leave be taken? See L-BIRTH-20W in [docs/rules.md](docs/rules.md).
- What occupational health restriction do the pregnant nurses carry: no nights, or no work after 22:00?

## Parked ideas

- None. The recommended pick with a prognosis became the best fit and what it changes, in [docs/model.md](docs/model.md), section 5.

## Deferred

- **Rules engine draft:** plan generator, rules checker, incident impact and cover ranking, with tests. It lives on the branch [`claude/domain-engine-draft`](https://github.com/ayokaayo/bloc/tree/claude/domain-engine-draft), pushed but not merged. It produced the first January data, since replaced. The review found it is a rewrite, not a restore: old annual hours (1,688 h), no Sunday, streak, consent or margin rules, and its comparison calls an option safe when it makes an existing break worse. Port single functions with tests, after the model is decided.
- **DNA follow-ups:** a Popover anchored to a roster cell, a segmented control, a marker cell for Table (the weekend dots are text today), and native parity for the new pieces.

## How to contribute

1. Read this file, then [AGENTS.md](AGENTS.md) and [CONTEXT.md](CONTEXT.md).
2. Work on a branch, open a PR into `main`, and ask the owner before merging: a merge deploys the site.
3. In the same PR, update this file:
   - Move the roadmap status.
   - Add a line to **Last done**, newest first, dated, with the PR link.
   - Rewrite **Next up** so it is true after your PR.
   - Add or close **Open questions** and **Deferred** items.
