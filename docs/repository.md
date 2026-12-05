# Repository

Bloc is a React prototype with mock data and no backend. The main canvas, Staff Sheet and reference pages share the DNA design system.

## Project map

| Location | Responsibility |
| --- | --- |
| `apps/prototype/src/canvas` | The workflow canvas (`/flow`) and the Reference page. `graph.ts` defines the flow and its links. |
| `apps/prototype/src/screens` | The prototype workspace, the two alternatives, the overview, the walkthrough page and presenter mode. |
| `apps/prototype/src/pages` | Staff Sheet and supporting reference pages. |
| `apps/prototype/src/theme` | Light, dark and system appearance; DNA theme selection. |
| `packages/domain` | Staff, ward, the February 2027 plan with January as history, the rule check, headline figures, gaps and status counts. |
| `vendor/dna` | DNA design system, tracked as a read-only git submodule from Bloc. |
| `docs` | Brief, research, assumptions and delivery material. |

## Run locally

Requires Node 22 or newer and pnpm 10.28.0.

```sh
git submodule update --init
pnpm install
pnpm dna:build
pnpm dev
```

Open [the local overview](http://localhost:5173). It links to the five deliverables: workflow (`/flow`), prototype (`/prototype`), alternatives (`/alternatives`), assumptions (`/assumptions`) and the walkthrough video (`/walkthrough`), plus Reference (`/reference`), which holds the documents, the Staff Sheet, presenter mode (`/walkthrough/present`) and the source.

## Quality checks

| Command | Checks |
| --- | --- |
| `pnpm typecheck` | Strict TypeScript across the domain and prototype. |
| `pnpm test` | Domain status and mock-plan unit tests. |
| `pnpm build` | DNA assets and the production prototype build. |

## Delivery

The public source is on [GitHub](https://github.com/ayokaayo/bloc). A push to `main` deploys the static application through the Cloudflare Worker configured in `wrangler.jsonc`. Feature work stays on a branch until the owner approves a production release.

## Design system

Use plain React components from `@dna/web` and DNA tokens. Changes to shared components belong in the DNA repository first; Bloc then updates its submodule revision. No backend or live staffing decisions are connected to this prototype.
