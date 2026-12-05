# Bloc

A prototype for hospital nurse managers to keep a monthly roster covered when daily incidents disrupt it.

Built as a design exercise: workflow, clickable prototype, alternative directions, assumptions and a walkthrough. Domain context is in [CONTEXT.md](CONTEXT.md); progress and what's next are in [HANDOFF.md](HANDOFF.md).

## Run it

```sh
git clone --recurse-submodules https://github.com/ayokaayo/bloc
cd bloc
pnpm install
pnpm dna:build
pnpm dev
```

Node 22+ and pnpm 10.28.0.

## Deliverables

[bloc.miguelangelo.tech](https://bloc.miguelangelo.tech) opens on an overview of the five deliverables, in the brief's order; everything else is under Reference.

- [Workflow](https://bloc.miguelangelo.tech/flow) ([docs/workflow.md](docs/workflow.md))
- [Clickable prototype](https://bloc.miguelangelo.tech/prototype) (`apps/prototype`)
- [Alternative directions](docs/alternatives.md)
- [Assumptions and questions](docs/assumptions.md)
- [Walkthrough](docs/walkthrough.md)
- [Brief](docs/brief.md)
- [Re-planning model](docs/model.md): gaps, priority, how each rule is enforced, how cover is ordered

Rules: [rules](docs/rules.md). Appendix, the desk research behind the design: [incidents](docs/research/incidents.md), [competitors](docs/research/competitors.md), [cover ranking](docs/research/cover-ranking.md) and [manager journey](docs/research/journey.md).

## Built with

- [DNA](https://github.com/ayokaayo/dna), my design system, as a git submodule.
- Vite, React 19, TypeScript.

## License

[MIT](LICENSE)

To check production routing, run `pnpm build`, then `npx wrangler dev --local` in one terminal and `pnpm test:routes` in another. Pass a deployed base URL to check a preview or production. This check must use Wrangler or Cloudflare, because Vite does not reproduce the host’s HTML redirects.
