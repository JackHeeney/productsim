# Decision Log

**Status:** Living  
**Owner:** Product  
**Last updated:** 2026-07-24

| ID | Decision | Status | Rationale | Date |
|---|---|---|---|---|
| D-001 | ProductSim is browser-first, not desktop-pygame-first. | **proposed** | Vision and README specify browser; current `productsim_pokemon.py` is an exploratory prototype only. | 2026-07-24 |
| D-002 | Simulation owns canonical state; AI may perform NPCs but not author outcomes. | **accepted** (foundation) | Safety, teachability, replayability. | 2026-07-24 |
| D-003 | MVP ends at first performance review + debrief, not full career ladder. | **accepted** (foundation) | Vertical slice over breadth. | 2026-07-24 |
| D-004 | Launch with three selectable industries; additional industries are post-MVP expansions. | **proposed** | Founder preference FP-02; aligns with expansion roadmap. | 2026-07-24 |
| D-005 | Proposed launch industries: **B2B SaaS**, **Consumer App**, **Marketplace**. | **proposed** | Broad PM-role coverage; distinct stakeholder/KPI pressures. Awaiting founder lock (OQ-01). | 2026-07-24 |
| D-006 | MVP content depth: ship **one fully authored primary scenario** plus industry selection UI for all three; second and third industries may launch as thinner variants or gated “early access” shells unless capacity allows equal depth. | **proposed** | Prompt 02 requires challenging infeasible breadth; equal triple-depth risks non-shipping MVP. | 2026-07-24 |
| D-007 | Art direction: HD-2D pixel art using lawful free/paid packs and/or AI-assisted assets under Prompt 06 pipeline — not procedural coloured rectangles. | **proposed** | Founder feedback; itch.io free pixel-art ecosystem is viable starting point ([itch.io free pixel art](https://itch.io/game-assets/free/tag-pixel-art)). | 2026-07-24 |
| D-008 | Documentation language: UK English. | **accepted** | Repo quality bar. | 2026-07-24 |
| D-009 | `productsim_pokemon.py` is non-canonical prototype; not the MVP codebase. | **proposed** | Far below vertical-slice bar; wrong platform assumptions. | 2026-07-24 |
| D-010 | Prompt 02 product pack drafted under desk-research-only discovery; primary interviews remain outstanding as a condition to proceed. | **accepted** | Opportunity assessment: proceed with conditions. | 2026-07-24 |
| D-011 | Prompts 03–09 accepted as implementation inputs; Prompt 10 walking skeleton started in Next.js monorepo. | **accepted** | Founder requested proceed through prompts to begin building. | 2026-07-24 |
| D-012 | Work mode fantasy: Habbo-style multi-floor pixel office (hallways, elevators, departments, meeting rooms, outdoor plaza); decisions trigger via spatial interaction, not quiz screens alone. | **accepted** | Founder feedback — quiz feel; wants exploration. | 2026-07-24 |
| D-013 | Art north star locked to founder concept sheet (`assets/reference/office-pixel-north-star.png`): Habbo/Kairosoft-like modern office pixel art, multi-floor, character creator target, in-frame dialogue. | **accepted** | Founder attachment 2026-07-24. | 2026-07-24 |
| D-014 | Dense workday systems-first: hybrid ticking clock (~8 real min/day, HH:MM:SS, pause on modal), desk-primary tools (Tasks/Email/Slack/Research), multi-step chain quests, micro-rewards; ~3 dense days before promotions/floor gates/external offers. | **accepted** | Founder feedback — slice felt like an idea, not a job. | 2026-07-24 |
