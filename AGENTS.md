# AGENTS.md

The single source of instructions for any coding agent working in this repo. Start with `HANDOFF.md`, which says where the work stands and what is next. Read `CONTEXT.md` for the domain before touching screens or data.

## What this is

Bloc is a prototype of a workforce re-planning tool for hospital nurse managers. It is a hiring exercise: the repo is public and shared with reviewers, so keep it lean and organised. Never use the name of the company the exercise is for anywhere in the repo.

## Layout

- `apps/prototype`: Vite + React 19 + TypeScript. Mock data only, no backend.
  - `src/routes.ts`: the sitemap. `/` is an overview of the brief's five deliverables (`/flow`, `/prototype`, `/alternatives`, `/assumptions`, `/walkthrough`); everything else is under `/reference`. Older addresses redirect. Keep new pages inside this map rather than adding front doors.
  - `src/canvas`: the workflow canvas at `/flow` (React Flow) and the `/reference` page. `flowModel.ts` defines the diagram (events, steps, decisions, gap states) and `Flow.tsx` draws it.
  - `src/screens`: the workspace (the only page with a rail), two low-fidelity alternatives, the overview, the walkthrough page and presenter mode (`/walkthrough/present`).
- `packages/domain`: framework-free TS shared by the screens: types, the mock ward (`ward.ts`), the February 2027 plan as published (`data/plan-2027-02.json`) with January as worked history (`data/plan-2027-01.json`), a whole-plan rule check (`check.ts`), the plan's headline figures (`figures.ts`), open gaps and their priority (`gaps.ts`) and plain status counts (`status.ts`). The data is built by `scripts/generate.ts` (`pnpm --filter @bloc/domain generate`). No cover ranking yet. The rules for gaps, enforcement and ranking are in `docs/model.md`.
- `apps/prototype/src/theme`: the light, dark or system switch and the DNA theme picker. Themes come from `@dna/tokens` (`themeTokens`): a new DNA theme shows up without Bloc changes.
- `apps/prototype/src/pages`: supporting pages that are not moments of the flow, such as the Staff Sheet (shown in the prototype at `/prototype/staff`) and the document reader.
- `vendor/dna`: the DNA design system, a git submodule on branch `prototype/milestone-1`. Read-only from Bloc.
- `docs`: delivery material (brief, model, workflow, scenarios, alternatives, assumptions, walkthrough) and the rules (`rules.md`). `docs/research` is an appendix: the desk research behind them (incidents, competitors, cover ranking, journey), kept as background; `model.md` and `workflow.md` win where they differ.

## Commands

```sh
git submodule update --init   # first clone
pnpm install
pnpm dna:build                # build DNA tokens and web CSS (needed before dev)
pnpm dev                      # http://localhost:5173
pnpm typecheck
pnpm test                     # domain unit tests (vitest)
pnpm build                    # apps/prototype/dist
```

Node 22+, pnpm 10.28.0.

## Rules

- Build screens in plain React from `@dna/web` components. Do not use DNA JSON specs or `dna validate`.
- Do not edit `vendor/dna` from Bloc. A missing component (roster grid, date picker, side panel, app nav, charts) is added to DNA as a new contract in the DNA repo, then the submodule is bumped.
- Styling comes from DNA tokens only. No ad hoc colours, fonts or spacing.
- Component borders use `--dna-border-width-default` in every state. Selection changes colour or fill, never adds a second stroke. Focus uses `--dna-border-width-focus` (DNA’s built-in focus edge or an outline on custom controls); elevation uses DNA shadow tokens.
- TypeScript is strict with `exactOptionalPropertyTypes`: use conditional spreads, not `prop={maybeUndefined}`.
- Domain rule evidence lives in `docs/rules.md`, each with an ID, source tier and research status. `docs/model.md` defines per-rule enforcement, gaps, ranking and requests; `docs/workflow.md` defines branches and states. `CONTEXT.md` is the short version. Encode them in data and logic, never only in copy.
- English only in the UI and docs.
- Pin dependency versions exactly.
- Commit small, with clear messages. Do not push to `main` without the owner's OK.
- Update `HANDOFF.md` in every PR, before it merges: roadmap status, a dated line in Last done, and a true Next up.
- The UI extras listed as frozen in `HANDOFF.md` get bug fixes only until the three prototype moments are built.

## Deploy

Every push to `main` deploys to https://bloc.miguelangelo.tech through a Cloudflare Worker (`bloc`, static assets, config in `wrangler.jsonc`). Branches get preview subdomains.
