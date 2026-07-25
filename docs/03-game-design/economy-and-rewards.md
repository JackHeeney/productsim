# Economy and Rewards

**Status:** Draft  
**Owner:** Systems Design  
**Last updated:** 2026-07-24

## Currencies

| Resource | Sink | Source |
|---|---|---|
| Time (clock) | Actions + real-time drain | Daily refresh at 09:00 |
| Energy | Hard days, overtime | Rest, good wins, EOD recover |
| Political capital | Big asks | Delivered outcomes |
| XP / skills | — | Quest steps + tagged decisions |

No premium currency in MVP.

## Micro-rewards (systems-first)

Every completed quest step grants a small, visible reward:

- XP (typically 4–15)
- Optional skill tick
- Optional evidence chip
- Toast copy (factual / educational, not loot spam)

Big decisions still grant larger XP and may schedule delayed consequences.

## Rewards that teach

- Artefact unlocks (research notes, feedback digests)
- Access unlocks (new Slack threads, meetings, quest branches)
- Debrief badges for behaviours (`sought_evidence`, `managed_up`, `cut_scope_well`) — not grind streaks

## Achievements (MVP light)

`first_hire`, `delayed_payoff_seen`, `principled_pushback`, `shipped_with_eyes_open`, `desk_day_complete`

## Anti-grind

No repetitive empty tasks for XP. Skills and XP come from meaningful tagged steps and decisions. Reading the same email twice does not re-award.

## Telemetry

`achievement_unlocked`, `resource_spent`, `micro_reward_shown`, `quest_step_complete`
