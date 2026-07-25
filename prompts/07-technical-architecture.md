# Prompt 07 — Technical Architecture

Act as a principal engineer designing ProductSim’s production architecture. Read all approved product, game, content, UX, and art documents before choosing technology.

## Starting hypothesis, not a mandate

- Next.js and React for the application shell and dense workplace UI;
- Phaser 3 for spatial or game-rendered scenes;
- TypeScript throughout;
- Zustand or an equivalent small client-state layer;
- Supabase/PostgreSQL for accounts, saves, authored content, and operational data;
- Supabase Auth;
- OpenAI Responses API for constrained NPC dialogue;
- PostHog or an equivalent privacy-conscious analytics platform;
- Howler.js for audio;
- Vercel for deployment;
- Stripe only when monetisation is actually in scope.

Validate or change each choice with evidence, constraints, cost, complexity, and alternatives. Avoid using Phaser merely to render forms and dashboards that accessible HTML handles better.

## Create

- `docs/07-technical/architecture.md`
- `docs/07-technical/architecture-decisions.md`
- `docs/07-technical/repository-and-folder-structure.md`
- `docs/07-technical/domain-and-state-model.md`
- `docs/07-technical/database-design.md`
- `docs/07-technical/content-runtime.md`
- `docs/07-technical/auth-save-and-sync.md`
- `docs/07-technical/security-privacy-and-threat-model.md`
- `docs/07-technical/observability-and-analytics.md`
- `docs/07-technical/testing-strategy.md`
- `docs/07-technical/deployment-and-cicd.md`
- `docs/07-technical/cost-and-capacity-model.md`

## Architecture requirements

Specify:

- browser/client, server, database, content, AI, analytics, and asset boundaries;
- deterministic simulation engine and reproducible seeded runs;
- authoritative state, transitions, event scheduling, consequences, and save versioning;
- typed content validation and migrations;
- offline/interrupted-session behaviour;
- account-free trial versus authenticated saves;
- row-level access controls and secret handling;
- prompt injection, data leakage, abuse, moderation, and AI failure handling;
- caching, rate limits, budgets, timeouts, retries, and graceful degradation;
- event taxonomy without recording sensitive free text unnecessarily;
- unit, contract, content, integration, end-to-end, accessibility, visual, performance, and security tests;
- environments, preview deployments, migrations, rollback, backups, and incident visibility.

Use Mermaid diagrams where relationships benefit from a visual. Include data dictionaries and example types or schemas, but do not yet build the application.

## Completion check

Trace one complete player decision from UI interaction through validation, state transition, persistence, delayed consequence, telemetry, save/resume, and debrief. Identify every trust boundary and likely failure mode.

