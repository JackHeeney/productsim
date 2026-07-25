# Stakeholders and Relationships

**Status:** Draft  
**Owner:** Systems Design

## Purpose

Model people with incentives — not approval meters you must max.

## Per-stakeholder state

| Field | Range |
|---|---|
| `trust` | 0–100 |
| `respect` | 0–100 (can rise when you disagree well) |
| `access` | enum low/med/high |
| `mood` | enum |
| `lastTopic` | id |

## Update rules (deterministic)

```
on effect:
  trust += Δt
  respect += Δr
  if option.tags includes "principled_pushback" and evidenceQuality>=2:
    respect += 2; trust += 0..1
  if option.tags includes "empty_agree":
    trust +=1; respect -=2
```

Relationship failure ≠ automatic run failure. Review weights multiple stakeholders.

## Reputation

`orgReputation = weightedAvg(trust, delivery outcomes, customerHappiness)` clamped 0–100. Shown vaguely (“solid / shaky / strong”).

## Cast roles (MVP)

Product Lead, CPO, Eng Lead, Designer, Sales/CS, Support lead, Peer PM (optional). Full bible in content docs.

## Telemetry

`trust_delta`, `meeting_outcome`
