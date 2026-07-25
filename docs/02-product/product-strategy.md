# Product Strategy

**Status:** Draft for review (Prompt 02)  
**Owner:** Product Lead  
**Last updated:** 2026-07-24  
**Inputs:** `docs/00-foundation/*`, `docs/01-discovery/*` (desk-only; primary research incomplete)

## Strategy in one paragraph

ProductSim will win aspiring and early-career PMs by being the first practice environment that feels like **holding an APM job for a week**: industry-context choice, interviews, workplace tools, delayed consequences, and a performance debrief — delivered as a polished HD-2D browser experience. We defer career ladders, many industries, multiplayer, and enterprise until the vertical slice proves educational engagement and technical feasibility.

## Where we play

- Browser career simulation for individuals (not L&D suites first)
- Educational entertainment with serious debrief value
- Launch industries (proposed): **B2B SaaS**, **Consumer App**, **Marketplace**
- Expansions later: Fintech, Healthtech, Gaming, Enterprise Platform, etc.

## How we win

| Pillar | Strategy |
|---|---|
| Judgment | Authored decisions with delayed, explainable consequences |
| Believable work | Slack-style, email, calendar, board, analytics, feedback surfaces |
| Craft | HD-2D pixel art at itch.io-adjacent quality; no placeholder MVP |
| Safety | Simulation authority; AI dialogue constrained |
| Focus | One vertical slice done properly before breadth |

## Industry strategy

**At game start:** player chooses one of three major industries (D-004, FP-02).

| Industry ID | Name | Distinct pressure (hypothesis) | MVP depth policy |
|---|---|---|---|
| IND-B2B | B2B SaaS | Enterprise stakeholders, expansion revenue, implementation risk | **Primary full vertical slice** (default deep path) |
| IND-CON | Consumer App | Growth metrics, UX debt, viral/retention trade-offs | Thinner variant or phased equal-depth (D-006) |
| IND-MKT | Marketplace | Two-sided dynamics, trust & safety, supply/demand balance | Thinner variant or phased equal-depth (D-006) |

**Expansion industries:** locked content packs unlocked post-MVP — do not block MVP ship.

**Limitation:** Equal narrative depth across three industries at MVP is a schedule risk. Strategy accepts industry **selection** as MVP-required UX, and **full authored parity** as a stretch goal managed in `mvp-scope.md`.

## Story arc (high level)

1. Unemployed aspirant creates character / name  
2. Chooses industry  
3. Product Lead interview → CPO interview  
4. Offer or constructive rejection (rejection still teaches; may unlock retry)  
5. Onboarding + first working week inside company scenario  
6. Discovery, prioritisation, delivery pressure, stakeholder relationships  
7. Launch / major product decision  
8. Performance review + debrief  
9. (Post-MVP) longer arcs, promotions, new industries

## Business model (hypothesis — not validated)

| Phase | Model hypothesis |
|---|---|
| Private alpha | Free for research participants |
| Public MVP | Free vertical slice **or** low one-time / freemium (OQ-03) |
| v1+ | Paid industry packs / subscription for ongoing scenarios |

Do not fabricate conversion targets.

## Strategic non-goals

- Certifying PMs
- Unrestricted generative scenarios that invent company truth
- Shipping the pygame coloured-square prototype as ProductSim

## Success for strategy

MVP proves: players complete the slice, report that decisions felt consequential, can retell evidence/trade-offs, and technical reliability holds within cost envelope (see success metrics).
