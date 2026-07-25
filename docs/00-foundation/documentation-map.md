# Documentation Map

**Status:** Draft for review  
**Owner:** Product  
**Last updated:** 2026-07-24

## Structure

```
docs/
  00-foundation/     Vision, principles, glossary, assumptions, decisions
  01-discovery/      Research, segments, JTBD, competitors, opportunity
  02-product/        Strategy, PRD, MVP scope, metrics, roadmap, release, risks
  03-game-design/    (Prompt 03)
  04-content/        (Prompt 04)
  05-ux/             (Prompt 05)
  06-art-audio/      (Prompt 06)
  07-architecture/   (Prompt 07)
  ...
```

## Ownership

| Area | Owner | Reviewers |
|---|---|---|
| Foundation & product | Product Lead | Founder, Game Design, Tech Lead |
| Discovery | Discovery Lead | Product Lead |
| Game / content / UX / art | Design owners | Product Lead |
| Architecture / AI safety | Tech Lead | Product Lead |

## Status labels

- **Draft** — writable, not approved
- **In review** — awaiting founder/agent review
- **Approved** — source of truth for later prompts
- **Superseded** — replaced; keep for history

## Change control

1. Later prompts must not silently contradict approved docs.
2. Material scope changes require a decision-log entry.
3. Assumptions stay labelled until evidence updates them.
4. Prefer amending the owning doc over scattering duplicates.

## Review cadence

- After each prompt completes: founder review gate before next prompt.
- Weekly while building MVP: sync decision log vs implementation.

## Prompt outputs (this pack)

| Prompt | Output folder |
|---|---|
| 00 | `docs/00-foundation/` |
| 01 | `docs/01-discovery/` |
| 02 | `docs/02-product/` |
| 03+ | as defined in each prompt |
