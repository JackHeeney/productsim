# Progression and Career System

**Status:** Draft  
**Owner:** Systems Design

## Purpose

Show growth in capabilities without turning the game into XP grinding.

## Career (MVP)

| Stage | State |
|---|---|
| Unemployed | pre-hire |
| Candidate | interviews |
| APM | hired |
| Review outcome | `exceeds` / `meets` / `mixed` / `pip_warning` |

Post-MVP: promotion, dismissal after repeated failure with recovery arcs.

## Skills (visible)

| Skill | 0–100 | Gains from |
|---|---|---|
| `discovery` | | research actions, evidence quality |
| `prioritisation` | | backlog decisions |
| `stakeholder` | | meetings handled well |
| `delivery` | | shipping/scope calls |
| `communication` | | message/meeting choices |

XP into skill: `skill += clamp(gain, 1, 8)` per tagged successful behaviour; soft cap diminishing returns above 70.

## Hidden state (MVP subset)

| Var | Range | Player visibility |
|---|---|---|
| `techDebt` | 0–100 | partial via eng NPC |
| `decisionDebt` | 0–100 | debrief |
| `teamMorale` | 0–100 | ambient |
| `burnoutRisk` | 0–100 | energy linkage |
| `productQuality` | 0–100 | support/analytics |
| `politicalCapital` | 0–100 | hidden until review |
| `customerHappiness` | 0–100 | feedback tool |
| `deliveryRisk` | 0–100 | board warnings |

## Company KPIs (industry-skinned)

Examples B2B: `activation`, `retention`, `nrrProxy`, `ticketVolume`. Updated by authored effects, not AI.

## Feedback

Skills sparklines; review cites top deltas; no level-up fanfare that overshadows judgment.

## MVP status

Skills + hidden subset + review bands. Full PIP/dismissal loops post-MVP (warn only).
