# Learning and Debrief System

**Status:** Draft  
**Owner:** Systems Design + Learning

## Purpose

Translate the run into transferable judgment — evidence quality and trade-offs — without patronising “correct answer” slides.

## Learning objects

Each major scene declares `learningObjectiveIds[]`. Debrief aggregates fired objectives.

## Debrief structure

1. What happened (factual timeline from action log)  
2. What you optimised for (inferred from option tags)  
3. Evidence quality by topic  
4. Stakeholder impact  
5. Counterfactual notes (“also defensible if…”)  
6. Interview-story prompts (player-facing bullets)

## Scoring philosophy

No single grade as truth. Show bands + explanations. Optional self-rating pre/post (metrics M-LEARN).

## Feedback during play

Light coaching only via NPC in-world; system avoids spoiling optimal paths.

## Telemetry

`debrief_open`, `debrief_expand`, `objective_surfaced`
