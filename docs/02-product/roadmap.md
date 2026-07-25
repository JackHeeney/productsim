# Roadmap

**Status:** Draft for review (Prompt 02)  
**Owner:** Product Lead  
**Last updated:** 2026-07-24

## Now — MVP vertical slice

- Foundation approved; discovery interviews started in parallel  
- Game design, content, UX, art bible, architecture (Prompts 03–08)  
- Delivery backlog (09) → implementation (10)  
- Ship: setup, 3-industry select, interviews, B2B full week, thinner other industries as needed, review, debrief, save, analytics, pixel craft bar

## Next — v1 deepen

- Equalise IND-CON and IND-MKT to full depth  
- Richer NPC memory and second-week optional arc  
- Improve debrief assessment quality  
- Art/audio polish pass; performance budget hardening  
- Soft launch monetisation experiment (if OQ-03 resolved)

## Later — expansions & platform

- Unlockable industries (Fintech, Healthtech, Gaming, Enterprise Platform, …)  
- Career ladder beyond APM  
- Creator tools / scenario packs  
- Cohort/multiplayer modes  
- Enterprise admin & partnerships  
- Mobile wrappers only if browser metrics justify

## Dependency view

```mermaid
flowchart LR
  P02[Prompt 02 strategy/PRD] --> P03[Game design]
  P02 --> P04[Content]
  P02 --> P05[UX]
  P02 --> P06[Art/Audio]
  P03 --> P09[Backlog]
  P04 --> P09
  P05 --> P09
  P06 --> P09
  P07[Architecture] --> P09
  P08[AI safety] --> P09
  P09 --> P10[Implement MVP]
  P10 --> P11[QA/Launch]
  P11 --> P12[Case study]
```

## Explicit non-roadmap for MVP window

Certification, unrestricted gen-AI state mutation, pygame desktop productisation.
