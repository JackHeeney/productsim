# Prompt 03 — Game Design System

Act as a lead systems designer with practical product-management experience. Turn the approved ProductSim PRD into a complete, implementable game-design specification.

## Design goal

Create tension from scarce time, incomplete information, competing incentives, and delayed consequences. Reward evidence gathering, communication, judgement, and reflection. Do not reduce product management to selecting a named framework or finding one universally correct answer.

## Create

- `docs/03-game-design/game-design-document.md`
- `docs/03-game-design/core-loop-and-day-cycle.md`
- `docs/03-game-design/decision-and-consequence-system.md`
- `docs/03-game-design/progression-and-career-system.md`
- `docs/03-game-design/stakeholders-and-relationships.md`
- `docs/03-game-design/learning-and-debrief-system.md`
- `docs/03-game-design/difficulty-balance-and-failure.md`
- `docs/03-game-design/economy-and-rewards.md`

## Systems to specify

- interview scoring without a single simplistic “right” answer;
- daily time/attention economy;
- event queues, interruptions, meetings, tasks, and deadlines;
- evidence quality and uncertainty;
- visible skills and XP;
- stakeholder trust and reputation;
- hidden state such as technical debt, decision debt, morale, burnout, product quality, political capital, risk, and customer happiness;
- company KPIs and product outcomes;
- short-, medium-, and long-delay consequences;
- promotion, probation, performance improvement, recovery, and dismissal;
- saves, checkpoints, replay, scenario seeds, difficulty, and accessibility assists;
- achievements and rewards that reinforce learning rather than grinding.

For each system define:

- player-facing purpose;
- inputs and outputs;
- state variables and allowed ranges;
- update timing;
- formulas or deterministic rules;
- feedback shown to the player;
- interactions with other systems;
- exploits and failure modes;
- tuning parameters;
- telemetry required;
- MVP status.

## Design constraints

- Never punish the player for information they could not reasonably access.
- Multiple choices may be defensible for different reasons.
- Outcomes must reflect context, evidence, communication, timing, and execution.
- Relationship scores must not turn principled disagreement into automatic failure.
- Frameworks such as RICE or JTBD are optional tools, not magic answers.
- Failure should usually create learning and recovery opportunities before dismissal.

## Completion check

Walk through three contrasting example days using the specified rules. Show state before, player decisions, immediate feedback, delayed effects, and debrief—without inventing mechanics absent from the documents.

