# Product Principles

**Status:** Draft for review  
**Owner:** Product + Game Design  
**Last updated:** 2026-07-24

## Design principles

1. **Realism over trivia** — Model workplace pressure, incomplete information, and conflicting stakeholders. Avoid “guess the framework name” quizzes.
2. **Agency with consequences** — Choices matter. Some outcomes are delayed. Players can succeed imperfectly.
3. **Fairness** — Outcomes must be explainable from visible state, authored rules, and player actions. No hidden gotchas that feel arbitrary.
4. **Replayability** — Different priorities, discovery depth, and stakeholder strategies should produce meaningfully different runs.
5. **Accessibility** — Keyboard-capable flows, readable UI, colour not sole signal, captions/transcripts for spoken content where present.
6. **Fun through competence** — Satisfaction comes from navigating ambiguity well, not from grinding XP alone.
7. **Simulation authority** — Code and authored content own facts. AI dialogue is performance, not truth-writing.
8. **Vertical slice first** — Prefer one polished week over many shallow features.

## Layer model

| Layer | Owns | Must not |
|---|---|---|
| **Simulation state** | Company KPIs, backlog, calendar, trust, skills, flags, outcomes | Be rewritten by free-form AI |
| **Authored content** | Scenes, decisions, options, consequence tables, scenario scripts | Contradict glossary or PRD IDs |
| **AI dialogue** | Tone, phrasing, follow-ups within allowed bounds | Invent metrics, offers, or endings |
| **Presentation** | Pixel art, UI chrome, audio, animation | Change mechanical outcomes |

## Product principles for scope

- Do not expand MVP because a feature is attractive.
- Label every requirement MVP / post-MVP / future.
- Prefer testable assumptions over invented certainty.
- UK English in player-facing and documentation copy.
