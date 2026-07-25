# Decision and Consequence System

**Status:** Draft  
**Owner:** Systems Design

## Purpose

Make choices multi-defensible; outcomes depend on evidence quality, timing, communication, and execution — not a single keyed answer.

## Decision schema (logical)

```
Decision { id, prompt, options[], requires?, toolsOptional[] }
Option { id, tags[], effectsImmediate[], schedule[], evidenceHints[] }
```

## Evidence quality

| Variable | Range | Update |
|---|---|---|
| `evidenceQuality` (per topic) | 0–3 | +1 on solid artefact consumed; capped |
| `uncertainty` | 0–1 | High when quality low |

Checks may require `evidenceQuality >= n` for strong outcomes; weaker paths remain available with risk tags.

## Interview scoring (no single right answer)

Each interview option adds vectors:

- `signalClarity`, `productJudgment`, `stakeholderEmpathy`, `executionSense`, `riskAwareness` (−2…+2)

Hire threshold: weighted sum + trust seeds; bands: `strong_hire`, `hire`, `borderline`, `reject`. Multiple option sets can reach `hire`.

## Consequence timing

| Class | When | Example |
|---|---|---|
| Immediate | same scene | trust ±, energy ± |
| Short | end of day / next morning | slack backlash |
| Medium | 1–2 days | metric dip, eng capacity |
| Long | review / debrief | KPI story, probation |

Engine stores `ScheduledConsequence { id, fireDay, fireBlock?, effects[], revealTextId }`.

## Determinism

Given `runSeed` + content version + player action log → identical state. RNG only via seeded PRNG when content requests `roll`.

## Feedback

Immediate toast/system line; delayed via morning brief or NPC message; full causal chain in debrief.

## Exploits / failure modes

- Save-scumming: allowed in MVP; optional “iron” later  
- Ignoring evidence then lucking out: possible but debrief highlights thin evidence  
- Trust min-maxing by always agreeing: principled pushback can raise respect channels (see relationships)

## Telemetry

`decision_shown`, `option_selected`, `consequence_scheduled`, `consequence_fired`
