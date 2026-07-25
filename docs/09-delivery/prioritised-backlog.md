# Prioritised Backlog

| ID | Epic | Story | MVP | Size | Deps | Source |
|---|---|---|---|---|---|---|
| E01-S01 | E01 | Scaffold Next.js+TS monorepo, lint, vitest | MVP | M | — | ADR-001 |
| E01-S02 | E01 | App shell routes + UK copy landing | MVP | S | E01-S01 | SCR-01 |
| E02-S01 | E02 | Zod schemas for scene/decision/effects | MVP | M | E01-S01 | content schema |
| E02-S02 | E02 | Harborline minimal pack (1 decision+delay) | MVP | M | E02-S01 | FR-010+ |
| E03-S01 | E03 | Create initial RunState | MVP | S | E02-S01 | domain model |
| E03-S02 | E03 | applyDecision immediate effects | MVP | M | E03-S01 | FR-019 |
| E03-S03 | E03 | schedule/fire delayed consequences | MVP | M | E03-S02 | FR-014 |
| E04-S01 | E04 | localStorage save/resume + version | MVP | M | E03-S01 | FR-018 |
| E05-S01 | E05 | Debrief view from actionLog | MVP | M | E03-S03 | FR-017 |
| E06-S01 | E06 | Character + industry select screens | MVP | M | E01-S02 | FR-001/002 |
| E06-S02 | E06 | PL & CPO interview scenes | MVP | L | E03-S02,E02 | FR-004/005 |
| E06-S03 | E06 | Offer/reject + retry | MVP | M | E06-S02 | FR-006 |
| E07-S01 | E07 | Day loop + morning plan | MVP | L | E03 | FR-008 |
| E07-S02 | E07 | Workplace tool shells (6) | MVP | L | E07-S01 | FR-009 |
| E07-S03 | E07 | Full 5-day Harborline content | MVP | XL | E07-S02 | week scenario |
| E08-S01 | E08 | Skills/trust HUD feedback | MVP | M | E03 | FR-012/013 |
| E09-S01 | E09 | Pixel portraits + office presentation | MVP | L | art pipeline | FR-021 |
| E09-S02 | E09 | a11y pass keyboard/focus/contrast | MVP | M | UI | FR-024 |
| E10-S01 | E10 | AI proxy flag+fallback | Post-MVP* | M | E06 | FR-020 optional |
| E11-S01 | E11 | Analytics event stubs | MVP | S | E01 | FR-023 |

\*AI optional; authored path required.

Acceptance criteria pattern: given/when/then + a11y where UI + analytics where listed in story.
