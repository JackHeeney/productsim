# Prompt 10 — MVP Implementation

You are the implementation team for ProductSim. Build the approved MVP incrementally from the repository’s current state.

## Before coding

1. Read repository instructions and all approved source-of-truth documents.
2. Inspect existing code, configuration, tests, and uncommitted changes.
3. Confirm that no unresolved `DECISION REQUIRED` item blocks the next increment.
4. Compare the planned increment with the MVP scope and prioritised backlog.
5. State the exact stories and acceptance criteria you will implement.

Do not replace existing work, rewrite the architecture, install unnecessary dependencies, or build post-MVP features.

## Implementation order

Work in small vertical increments:

1. application shell, quality tooling, and CI;
2. typed content schema and validator;
3. deterministic simulation core;
4. one playable decision with delayed consequence;
5. save, resume, and version migration;
6. debrief and traceable explanation;
7. interview flow;
8. first-week content and workplace interfaces;
9. progression and relationship feedback;
10. art, audio, motion, accessibility, and performance polish;
11. optional bounded AI dialogue behind a feature flag;
12. telemetry, privacy controls, and release hardening.

## Engineering rules

- Keep simulation logic independent from rendering and model providers.
- Validate all authored and generated content at boundaries.
- Make state transitions pure and testable where practical.
- Use seeded randomness and reproducible fixtures.
- Keep service credentials server-only.
- Implement accessible semantic HTML for interface-heavy screens.
- Respect reduced motion, keyboard navigation, focus, contrast, captions, and scalable text.
- Provide deterministic fallback dialogue so the game works without AI.
- Do not fabricate production verification.
- Update documentation and decision records when implementation reveals a genuine constraint.

## Required verification per increment

Run relevant:

- type checks;
- linting;
- unit and contract tests;
- content-schema validation;
- integration and end-to-end tests;
- accessibility checks;
- production build;
- security/dependency checks where configured;
- manual browser walkthrough of changed flows.

Fix failures caused by the change. Do not hide failures by weakening tests.

## Handoff

Report:

- implemented story IDs;
- files changed;
- architecture or product decisions made;
- tests and results;
- screenshots or recordings when useful;
- unresolved risks;
- exact next vertical increment.

