# Success Metrics

**Status:** Draft for review (Prompt 02)  
**Owner:** Product Lead  
**Last updated:** 2026-07-24  

**Rule:** Do not treat proposed targets as commitments. All numeric targets are **hypotheses**.

## Metric tree

```
ProductSim success
├── Activation
├── Completion & return
├── Decision engagement
├── Learning / confidence (proxy)
├── Reflection quality
├── Scenario replay
├── Technical reliability
├── Content safety
└── Cost per completed run
```

## Metric dictionary

| ID | Metric | Definition | Event / source | Window | Segmentation | Guardrail | Limitation | Target hypothesis |
|---|---|---|---|---|---|---|---|---|
| M-ACT | Activation rate | % of starts that complete industry select + enter first interview | `run_start`, `industry_selected`, `interview_started` | 7d | industry, source | Bounce >70% after landing → fix onboarding copy | Marketing attribution may be messy early | ≥55% of starts reach interview 1 |
| M-COMP | Slice completion | % of hired runs that reach debrief complete | `hired`, `debrief_complete` | 14d | industry | <25% completion → shorten week | Survivorship vs difficulty confusion | ≥40% of hired runs complete |
| M-RET | Return rate | % of players who resume a save ≥1 day later | `session_start` with existing save | 14d | — | — | Local-only saves undercount cross-device | ≥30% of savers return |
| M-DEC | Decision engagement | Median time-to-choose; % options explored where UI allows | `decision_shown`, `option_selected` | per run | decision_id | Instant-click >80% may mean skim | Time ≠ quality | Hypothesis: median 8–45s on major decisions |
| M-DELAY | Delayed consequence recognition | % players who correctly identify a delayed effect in debrief quiz/survey | post-debrief item | per complete | — | — | Self-report bias | ≥60% correct on flagged item |
| M-LEARN | Confidence change | Delta on 1–5 “I can explain a PM trade-off” pre/post | opt-in survey | per complete | segment | — | Not objective learning | +0.5 mean delta |
| M-REFL | Reflection quality | % debriefs where player expands ≥1 evidence panel OR writes optional note | `debrief_expand`, `note_added` | per complete | — | — | Writing optional → sparse | ≥50% expand evidence |
| M-REPLAY | Replay rate | % completers who start a second run | `run_start` #2 | 30d | industry switch | — | Small n early | ≥20% |
| M-REL | Reliability | Crash-free sessions; save success rate | client error logs, `save_result` | 7d | browser | P0 crash >1% sessions blocks release | Depends on instrumentation | ≥99% save success; crash-free ≥99% |
| M-SAFE | Safety incidents | Count of blocked/escalated unsafe outputs; privacy incidents | safety logs | 30d | — | Any privacy incident = P0 | LLM path may be off in MVP | 0 privacy incidents; review all blocks |
| M-COST | Cost per completed run | LLM + infra variable cost / `debrief_complete` | billing + analytics | 30d | AI on/off | Cost > budget cap → force authored fallback | Infra amortization fuzzy | Cap hypothesis TBD by founder budget |
| M-QUAL | Craft quality signal | % rating visual quality ≥4/5 in post-run survey | survey | per complete | — | <50% ≥4 blocks “MVP craft” claim | Subjective | ≥70% ≥4/5 |

## Instrumentation minimum for MVP

Must emit: `run_start`, `industry_selected`, `interview_started`, `interview_completed`, `offer_result`, `day_started`, `decision_shown`, `option_selected`, `trust_delta`, `launch_resolved`, `review_started`, `debrief_complete`, `save_result`, `client_error`.

## What we will not pretend

- No fabricated baselines from other products as our targets  
- No claiming learning outcomes without assessment design beyond self-report in MVP
