# MVP Scope

**Status:** Draft for review (Prompt 02)  
**Owner:** Product Lead  
**Last updated:** 2026-07-24

## MVP definition

A polished **vertical slice** that proves realistic workplace decisions with delayed consequences are educational, engaging, and technically feasible — from landing through performance review debrief — with industry selection and non-placeholder HD-2D presentation.

**Systems-first dense loop (D-014):** hybrid ticking clock (~8 real minutes per in-game day), desk-primary tools (email / Slack / tasks / research), multi-step chain quests, and micro-rewards across **~3 dense workdays** before full career content.

## In scope (must ship)

| Area | Included |
|---|---|
| Setup | Name/character setup |
| Industry | Select 1 of 3 launch industries; show locked expansions as teasers |
| Interviews | Product Lead + CPO; offer or constructive rejection |
| Work days | Onboarding + **≥3 dense desk-driven days** with chain quests |
| Tools | Desk workspace: Tasks, Email, Slack, Research (calendar/board as quest beats) |
| Gameplay | Discovery, prioritisation, stakeholder trust, skill progression, delayed consequences, micro-rewards |
| Time | Hybrid real-time + action-cost clock; pause on modals |
| Climax | One launch/major product decision (within dense days or Friday extension) |
| Ending | Performance review + evidence/trade-off debrief |
| Systems | Save/resume, deterministic sim, analytics events |
| Craft | Pixel art player + key NPCs + primary office/world presentation |

## Challenged / constrained items

| Prompt-default item | Challenge | Decision |
|---|---|---|
| “One initial product/company scenario” | Founder wants 3 industries at start | **Select 3; fully author 1 primary path (IND-B2B). IND-CON and IND-MKT ship as thinner variants if needed, or gated with honest “limited content” labelling.** |
| Full equal depth × 3 industries | Likely infeasible for first ship | Deferred parity to post-MVP |
| AI NPCs | Cost/safety risk | **Authored dialogue acceptable for MVP; AI optional if safety + cost ready** |
| Many workplace tool fidelities | Scope creep | Stylised pixel UI enough if interactions are real |

## Explicitly deferred

| Deferred | Horizon |
|---|---|
| Full career ladder (PM → Senior → …) | Future |
| Additional industries beyond 3 | Expansion packs |
| Multiplayer / cohorts | Future |
| Creator marketplace | Future |
| Enterprise administration / SSO / SCORM | Future |
| Certification | Future |
| Unrestricted generative scenarios | Rejected for core sim |
| Native mobile | Future |
| pygame desktop build as product | Rejected (D-001/D-009) |
| Promotions / career ladder in-run | Next layer (hooks only) |
| Floor unlock gates | Next layer (hooks only) |
| External competing job offers | Next layer (hooks only) |

## Acceptance-level MVP boundaries

MVP is accepted when a new player can:

1. Choose industry and complete interviews to an offer (or learn from rejection).  
2. Complete the week including discovery, prioritisation, and a major decision.  
3. Receive a review + debrief referencing their actual run.  
4. Experience at least one delayed consequence they can explain.  
5. Never confront coloured-rectangle placeholders as the primary visual language.  
6. Save/resume once without data loss in happy path.

## Content depth matrix

| Industry | Selection UI | Interviews skinned | Full week authored | Unique KPIs/cast |
|---|---|---|---|---|
| IND-B2B | Required | Required | **Required** | Required |
| IND-CON | Required | Required (may share structure) | Best-effort / thinner OK | Minimum viable flavour |
| IND-MKT | Required | Required (may share structure) | Best-effort / thinner OK | Minimum viable flavour |

## Traceability table

| Evidence / assumption | Problem | Objective | Requirement | Metric | Release |
|---|---|---|---|---|---|
| Problem statement + category desk research | Lack of consequence practice | G-01 engagement | FR-010–017 | M-COMP, M-DEC, M-LEARN | Alpha→MVP |
| A-02 delayed consequences | Quizzes ≠ judgment | G-01 | FR-014 | M-DEC delayed flag rate | Alpha |
| FP-02 / D-004 industry choice | Relevance & expansion story | G-04 | FR-002, FR-003, FR-025 | M-ACT industry select | MVP |
| FP-01 art bar + itch ecosystem | Trust & finishability | G-03 | FR-021, NFR-010 | M-QUAL survey | Alpha gate |
| A-01 time investment | Completion | G-01 | Journey FR-001–017 | M-COMP | MVP |
| D-002 sim authority | Safety/teachability | G-02 | FR-019, FR-020 | M-REL, M-SAFE | MVP |
| A-04 / cost concerns | Feasible ops | G-02 | NFR-006 | M-COST | MVP |
| Privacy principles | Trust | G-02 | NFR-004 | M-SAFE privacy incidents | MVP |
| Browser-first vision | Access | G-02 | NFR-001–002 | M-REL perf | MVP |
| Save need for long slice | Completion | G-01/G-02 | FR-018, NFR-003 | M-REL save | MVP |
| **Flag:** Employer L&D dashboards | — | — | **No FR** | — | Deferred — no orphan employer reqs |
| **Flag:** Certification | — | — | **No FR** | — | Deferred |

All MVP functional requirements FR-001–025 map to at least one goal G-01–G-04 above or to deferred-risk mitigation (FR-020/025).
