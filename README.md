# ProductSim

Browser-based HD-2D career simulation teaching product management through decisions and delayed consequences.

## Status

Dense workday systems (D-014): hybrid ticking clock (~8 real min/day), desk tools (Tasks / Email / Slack / Research), multi-step chain quests, micro-rewards, and a 3-day Harborline loop after interviews.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run test -w @productsim/sim
npm run content:validate
npm run build
```

## Repo layout

- `docs/` — product, design, architecture source of truth
- `prompts/` — staged prompt pack
- `apps/web` — Next.js client
- `packages/sim` — deterministic simulation engine
- `packages/content` — Zod schemas + Harborline pack
- `productsim_pokemon.py` — legacy prototype only (non-canonical)

## Prompt sequence

See `prompts/` and follow numerically. Implementation continues via Prompt 10 increments in `docs/09-delivery/sprint-plan.md`.
