# Core Loop and Day Cycle

**Status:** Draft  
**Owner:** Systems Design  
**Last updated:** 2026-07-24

## Player-facing purpose

Create scarce attention: you cannot do everything; choosing when to dig vs ship is the game. Days must feel like real work shifts — desk tools, messages, research, and multi-step quests — not one quiz per floor.

## Loop

```
Morning brief → Act (desk tools / walk / meetings / quest steps)
→ Real-time clock drains → Interruptions & inbox arrivals
→ End-of-day summary → Night resolves delayed queue → Next morning
```

After the dense systems slice (3 work days), performance review + debrief. Promotions / floor gates / external offers are next-layer.

## Time model (hybrid)

| Variable | Rule |
|---|---|
| Workday | 09:00–18:00 fictional (540 minutes) |
| Real duration | ~**8 real minutes** ≈ 1 workday |
| Tick rate | ~**1.125 game minutes per real second** (display **HH:MM:SS**) |
| Action costs | Authored `durationMinutes` still advance the clock |
| Pause | Clock **pauses** while dialogue or desk modals are open |
| Day end | At 18:00 (or End day) → EOD summary → `dayIndex++` → morning; **not** immediate final debrief |

## State

| Variable | Range | Notes |
|---|---|---|
| `dayIndex` | 0–2 systems slice (Mon–Wed); expand later | |
| `clockMinutes` | 540–1080 (fractional OK for seconds) | Live tick + action costs |
| `clockPaused` | bool | Modal / dialogue |
| `attention` | 0–8 | Soft budget; inbox pressure competes |
| `energy` | 0–100 | Low energy raises mistake risk flags |
| `inboxPressure` | derived | Unread priority mail/Slack |
| `activeQuests` / `completedSteps` | ids | Chain quest progress |

## Rules

1. Each intentional desk/NPC action costs authored duration and may complete a quest step.  
2. Mandatory meetings / high-priority unread items schedule consequences if ignored at EOD.  
3. Player may end day early; unfinished high-priority steps schedule consequences.  
4. Night phase resolves `scheduledConsequences` with `fireDay <= elapsed`.  
5. Micro-rewards fire on **every** completed quest step (XP, skill tick, evidence, toast).

## Feedback

- HUD: day, live clock with seconds, energy, active quest tip, trust glance  
- Desk: Tasks / Email / Slack / Research  
- Toasts: “+12 XP · Evidence: churn note”  
- EOD: what slipped, what moved, seeds planted  

## Telemetry

`day_started`, `clock_paused`, `quest_step_complete`, `day_ended`, `inbox_unread_eod`

## MVP (systems-first)

3 dense workdays + desk tools + chain quests + hybrid clock. Post-MVP: full Mon–Fri, overtime, promotions, floor unlocks, external offers.
