# HANDOFF.md

The shared log of where Bloc stands. Read it before you start, and update it in the same PR as your change, before that PR merges. Keep it short: a reader should know what to do next in two minutes.

## Roadmap

Each phase maps to a deliverable in [docs/brief.md](docs/brief.md).

| # | Phase | Deliverable | Status |
| --- | --- | --- | --- |
| 1 | Context: brief, domain, scenario | [CONTEXT.md](CONTEXT.md), [docs/brief.md](docs/brief.md) | Done |
| 2 | Tooling: repo, deploy, DNA components, canvas, mock ward | This repo, [bloc.miguelangelo.tech](https://bloc.miguelangelo.tech) | Done |
| 3 | Research and flow design: the rules of the game, how supervisors handle incidents today, then the re-planning flow with its branches and states | [docs/rules.md](docs/rules.md), [docs/workflow.md](docs/workflow.md), the canvas | In progress |
| 4 | Prototype of three key moments: report an incident, choose cover, review and apply | `apps/prototype/src/screens` | To do |
| 5 | Two alternative directions, low fidelity | [docs/alternatives.md](docs/alternatives.md) | To do |
| 6 | Assumptions and stakeholder questions, 3 to 5 | [docs/assumptions.md](docs/assumptions.md) | Started |
| 7 | Walkthrough, 3 to 5 minutes, and the AI tools used and why | [docs/walkthrough.md](docs/walkthrough.md) | To do |

## Next up

1. **Decide the model:** what counts as a gap (minimum or target), one urgency rule used by the canvas, taxonomy and journey, a rule matrix that separates where a rule comes from and how it is enforced, and cover ranking as a fixed order instead of weights. Resolve the conflicts the review found in the recommended pick and its prognosis (see Parked ideas).
2. **Workflow (phase 3):** write `docs/workflow.md` from the decided model and [docs/journey.md](docs/journey.md), and update `apps/prototype/src/canvas/graph.ts` to match.
3. **Alternatives before the main design hardens:** the workspace with a side panel is the lead direction, not final. Sketch two alternatives that differ in how much the tool decides, against the same scenario.
4. **Prototype (phase 4):** the three moments in [docs/journey.md](docs/journey.md). Port only the engine functions the scenario needs; the draft is a rewrite, not a restore (see Deferred).

## Last done

Newest first. One line per merged PR or decision, with a link.

- **2026-12-04** · Schedule rebuilt for February 2027, with January 2027 as worked history (14 incidents, cover spread across volunteers and the float pool). Built by `packages/domain/scripts/generate.ts`; a whole-plan check (`check.ts`) finds no rule broken across both months, and the tests prove each check catches its rule. Added the plan's headline figures (`figures.ts`) for before-and-after comparisons, a frozen published plan, year-to-date hours, and hours paced per day of the year. The three pregnant nurses carry a mornings-only restriction instead of a pregnancy flag; incident notes and the sick-day count are gone. Tight spots: 5 shifts at their minimum, all on Sundays, one of them the night of 21 February while Biel is on vacation. In [Bloc PR 10](https://github.com/ayokaayo/bloc/pull/10).
- **2026-12-04** · Adversarial review of the research by two independent reviewers, then reconciled. Fixed in this PR: birth leave is 20 weeks and bereavement 10 working days (RDL 42/2026, checked in the BOE), night-worker overtime exceptions (RD 1561/1995 art. 32), two wrong BOE links, overstated rules (daily maximum, vacation uplift, sick pay, holiday rate, sick certificates, notice), the absence figures (7.6 % and 5.95 %), the employer row no longer scored, and two name clashes (Carmen is now Neus, Xavier is now Biel). Decided: schedule moves to February 2027, data breaks get repaired. In [Bloc PR 9](https://github.com/ayokaayo/bloc/pull/9).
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
- Does the hospital set its own minimums, cover order and agency approval? All tier 3 rules in [docs/rules.md](docs/rules.md) are assumed.
- Who do supervisors ask first, and would nurses accept requests by message? The cover ranking weights in [docs/cover-ranking.md](docs/cover-ranking.md) are assumed.
- Who handles incidents at night and at weekends: the ward supervisor or a hospital duty supervisor? See [docs/incidents.md](docs/incidents.md).
- What does "impact on the monthly plan" mean to a supervisor: gaps, hours, fairness, cost, or something else?
- Does RDL 42/2026 survive its vote in Congress, and when can the 20th week of birth leave be taken? See L-BIRTH-20W in [docs/rules.md](docs/rules.md).
- What occupational health restriction do the pregnant nurses carry: no nights, or no work after 22:00?

## Parked ideas

- **Recommended pick with a prognosis** (owner's idea): the top-ranked cover option shown as Recommended, with a panel that leads with what the choice prevents later in the month, what the runner-up would cost, and a few before-and-after figures. Deterministic, worded "if nothing else changes", never a probability. Outside cover can be the pick when every internal option damages the month. For the "choose cover" moment. See [docs/cover-ranking.md](docs/cover-ranking.md).

## Deferred

- **Rules engine draft:** plan generator, rules checker, incident impact and cover ranking, with tests. It lives on the branch [`claude/domain-engine-draft`](https://github.com/ayokaayo/bloc/tree/claude/domain-engine-draft), pushed but not merged. It produced the first January data, since replaced. The review found it is a rewrite, not a restore: old annual hours (1,688 h), no Sunday, streak, consent or margin rules, and its comparison calls an option safe when it makes an existing break worse. Port single functions with tests, after the model is decided.
- **DNA follow-ups:** saved themes beyond `zero`, a Popover anchored to a roster cell, a segmented control, a marker cell for Table (the weekend dots are text today), and native parity for the new pieces.

## How to contribute

1. Read this file, then [AGENTS.md](AGENTS.md) and [CONTEXT.md](CONTEXT.md).
2. Work on a branch, open a PR into `main`, and ask the owner before merging: a merge deploys the site.
3. In the same PR, update this file:
   - Move the roadmap status.
   - Add a line to **Last done**, newest first, dated, with the PR link.
   - Rewrite **Next up** so it is true after your PR.
   - Add or close **Open questions** and **Deferred** items.
