# Product Requirements Document (PRD)

**Status:** Draft for review (Prompt 02)  
**Product:** ProductSim  
**Owner:** Product Lead  
**Last updated:** 2026-07-24  
**Related:** `product-strategy.md`, `mvp-scope.md`, `success-metrics.md`

## 1. Context

ProductSim is a browser-based HD-2D pixel-art career simulation teaching product management through decisions and delayed consequences. Players start unemployed, choose an industry, complete interviews, join as an APM, survive a first working week, and receive a performance review with debrief.

**Discovery limitation:** Primary interviews not yet run. Where evidence is thin, requirements cite assumptions (A-xx) and remain testable.

## 2. Problem

Aspiring and early-career PMs lack a safe environment to practise workplace judgment with consequences, so they over-index on frameworks and under-prepare for stakeholders, discovery, and delivery pressure. (`docs/01-discovery/problem-statement.md`)

## 3. Audience

- **P0:** Career switchers seeking first PM/APM/PO role; newly appointed APMs  
- **P1:** Graduates/bootcamp alumni; adjacent pivots (eng/design/CSM)  
- **Out of MVP buyer focus:** Enterprise L&D admins

## 4. Value proposition

Practise a believable APM first week — interviews, industry context, workplace tools, delayed consequences, and a debrief you can turn into interview stories — in a game people actually finish.

## 5. Evidence

| Claim | Basis |
|---|---|
| Category interest in PM practice sims | Desk: ProductDo, Sandbox4PM, Upgrix, ProfPilot, PM Path (marketing pages, 2026-07-24) |
| Pixel asset ecosystem exists | Desk: [itch.io free pixel art](https://itch.io/game-assets/free/tag-pixel-art) |
| Delayed consequences educate better than quizzes | **Assumption A-02** — unvalidated |
| 2–4h completion willingness | **Assumption A-01** — unvalidated |
| Three industries required at select screen | **Founder preference FP-02** |

## 6. Goals and measurable outcomes

| Goal ID | Goal | Outcome (hypothesis) |
|---|---|---|
| G-01 | Prove educational engagement | Players complete vertical slice and can retell trade-offs |
| G-02 | Prove technical feasibility | Stable save/resume, deterministic outcomes, acceptable cost/run |
| G-03 | Prove desirability of craft | Players rate visual/UI quality as “serious product,” not placeholder |
| G-04 | Prove industry framing | Industry choice understood; affects perceived relevance |

Metrics detailed in `success-metrics.md`. Targets labelled hypotheses only.

## 7. Non-goals (MVP)

- Full career ladder beyond APM first review  
- More than three launch industries  
- Equal content depth guaranteed across all three industries on day one (stretch; see D-006)  
- Multiplayer, creator marketplace, enterprise admin, certification  
- Unrestricted generative scenarios that mutate canonical state  
- Native mobile apps  
- Replacing `productsim_pokemon.py` polish as if it were the product

## 8. Player journey (landing → performance review)

```mermaid
flowchart TD
  A[Landing / start] --> B[Character and name setup]
  B --> C[Industry select: 3 majors]
  C --> D[Product Lead interview]
  D --> E[CPO interview]
  E --> F{Offer?}
  F -->|Yes| G[Onboarding]
  F -->|Constructive rejection| H[Debrief lite + retry path]
  G --> I[First working week]
  I --> J[Discovery activity]
  I --> K[Prioritisation + board]
  I --> L[Slack / email / calendar pressure]
  I --> M[Stakeholder trust shifts]
  J --> N[Launch or major product decision]
  K --> N
  L --> N
  M --> N
  N --> O[Performance review]
  O --> P[Full debrief: evidence and trade-offs]
```

## 9. Functional requirements

| ID | Requirement | Priority | Notes |
|---|---|---|---|
| FR-001 | Player can create a simple character identity (display name required; optional cosmetic avatar from approved set). | MVP | |
| FR-002 | Player must select exactly one of three launch industries before interviews. | MVP | IND-B2B, IND-CON, IND-MKT |
| FR-003 | Locked/expansion industries visible as “coming later” teasers without being selectable. | MVP | Manages expectation |
| FR-004 | Product Lead interview: multi-scene conversation with scored decisions affecting hire likelihood and trust seeds. | MVP | |
| FR-005 | CPO interview: strategy/prioritisation judgment with distinct rubric from Product Lead. | MVP | |
| FR-006 | System can issue job offer **or** constructive rejection with actionable feedback. | MVP | |
| FR-007 | On hire, player enters APM onboarding for selected industry’s company scenario. | MVP | |
| FR-008 | First working week includes scheduled days/scenes with calendar representation. | MVP | |
| FR-009 | Workplace surfaces: Slack-style messages, email, calendar, analytics view, feedback, work board. | MVP | Fidelity can be stylised |
| FR-010 | At least one meaningful discovery activity with evidence captured into simulation state. | MVP | |
| FR-011 | At least one prioritisation decision with conflicting stakeholder inputs. | MVP | |
| FR-012 | Stakeholder relationship/trust values update from player behaviour. | MVP | |
| FR-013 | Skill progression tracks update from demonstrated behaviours (not quiz scores alone). | MVP | |
| FR-014 | At least one consequence is delayed across scenes/days (not only immediate). | MVP | Core thesis |
| FR-015 | One launch or major product decision resolves using current state. | MVP | |
| FR-016 | Performance review references run evidence (decisions, trust, KPIs, delivery). | MVP | |
| FR-017 | Debrief explains evidence quality and trade-offs in plain language. | MVP | |
| FR-018 | Player can save and resume a run. | MVP | |
| FR-019 | Outcomes are deterministic given state + choices (seeded randomness only if declared). | MVP | |
| FR-020 | AI NPC dialogue, if present, cannot alter canonical state outside allow-listed tools. | MVP | Details Prompt 08 |
| FR-021 | UI presents HD-2D pixel presentation for player, key NPCs, and primary environments (not coloured primitive placeholders). | MVP | Art bar; Prompt 06 |
| FR-022 | Story/quest journal summarises arc progress suitable for later expansion. | MVP | Lightweight |
| FR-023 | Analytics events emitted for funnel and decision engagement (privacy-respecting). | MVP | See metrics |
| FR-024 | Accessibility: keyboard navigation for core decisions; text alternatives for critical info. | MVP | |
| FR-025 | Content packs structured so additional industries can be added without rewriting core sim. | MVP | Architecture constraint |

## 10. Non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| NFR-001 | Target modern evergreen browsers (Chrome, Firefox, Edge, Safari latest-1). | MVP |
| NFR-002 | Initial load budget hypothesis: interactive within 5s on broadband mid-tier laptop (hypothesis; measure). | MVP |
| NFR-003 | Save integrity: no silent corruption; clear recovery messaging on failure. | MVP |
| NFR-004 | Privacy: minimise PII; document retention; no selling personal data. | MVP |
| NFR-005 | Security: auth (if accounts exist) via reputable provider; protect saves from trivial tampering where practical. | MVP |
| NFR-006 | Cost: LLM spend per completed run bounded by configurable caps; fail soft to authored dialogue. | MVP |
| NFR-007 | Content safety: block harassment/self-harm escalation patterns per safety design. | MVP |
| NFR-008 | Performance: 60fps not required; UI remains responsive during dialogue/board interactions. | MVP |
| NFR-009 | Locale: UK English copy for MVP. | MVP |
| NFR-010 | Licensing: all art/audio either owned, commissioned, or licensed for game use; AI assets reviewed. | MVP |

## 11. Content requirements

| ID | Requirement |
|---|---|
| CR-001 | Authored decision graphs with consequence tables for MVP path |
| CR-002 | Industry flavour: company name, product, KPI set, stakeholder cast per active industry path |
| CR-003 | Rejection path content (not a dead end without learning) |
| CR-004 | Debrief templates driven by flags/metrics, not free-form hallucination |

## 12. Accessibility, privacy, security, performance, browser, save, cost

Covered by FR-024 and NFR-001–010. Acceptance: checklist in QA prompt later; MVP gate requires no critical a11y blockers on decision screens.

## 13. Analytics and experimentation

| Need | Detail |
|---|---|
| Funnel | start → industry → interviews → hire → week day N → launch → review → debrief complete |
| Decision engagement | option selected, time-to-decide, revisits if allowed |
| Learning proxy | debrief item expanded; post-run self-report (opt-in survey) |
| Reliability | client errors, save failures, LLM fallback rate |
| Experiments | copy/order of industry cards; debrief format — only after instrumentation exists |

## 14. Dependencies

- Prompt 03–06 design docs before heavy implementation  
- Art pipeline and licences  
- Tech stack selection (Prompt 07)  
- AI safety design if LLM NPCs ship in MVP (can ship authored-only dialogue first)

## 15. Risks and trade-offs

See `risk-register.md`. Key trade-off: **three industries selectable** vs **one deep scenario** — mitigated by D-006.

## 16. Open questions

OQ-01–OQ-05 in foundation assumptions; plus:

| ID | Question |
|---|---|
| OQ-06 | Accounts required for MVP saves vs local-only? |
| OQ-07 | Must LLM NPCs ship in MVP or is authored dialogue enough? |

## 17. Rollout criteria

See `release-plan.md`. Summary: private alpha completes slice with art bar met; instrumented; no P0 defects; research synthesis does not invalidate problem.

## 18. Requirements traceability

See appendix table at end of `mvp-scope.md` (single traceability home) and mirrored summary in Prompt 02 completion notes.
