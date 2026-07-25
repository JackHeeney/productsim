# Prompt 08 — AI NPC and Safety Design

Act as an AI product architect, narrative designer, and safety reviewer. Define how AI can make ProductSim characters feel responsive without allowing generated text to corrupt simulation truth, scoring, or educational integrity.

## Principle

The simulation is the director; AI is an actor. Canonical facts, available actions, state changes, scoring, and consequences are deterministic and validated by code. AI may phrase dialogue within a bounded role and context.

## Create

- `docs/08-ai/ai-role-and-boundaries.md`
- `docs/08-ai/npc-context-and-prompt-contract.md`
- `docs/08-ai/structured-output-contracts.md`
- `docs/08-ai/safety-privacy-and-moderation.md`
- `docs/08-ai/evaluation-plan.md`
- `docs/08-ai/fallback-and-cost-controls.md`
- `docs/08-ai/authored-versus-generated-content.md`

## Specify

- which interactions are authored, templated, generated, or hybrid;
- context assembly from approved scenario facts and player history;
- strict structured outputs and server-side validation;
- character consistency and knowledge boundaries;
- prohibited state mutations and claims;
- how player free text is handled, stored, moderated, and minimised;
- prompt-injection defences;
- harassment, discrimination, self-harm, sexual content, illegal advice, and workplace-safety handling;
- age-positioning considerations;
- retry, timeout, refusal, unavailable-service, and offline fallbacks;
- latency and token budgets;
- caching and deterministic replay implications;
- human-authored gold test sets;
- evaluations for factual grounding, persona, helpfulness, bias, safety, repetition, leakage, latency, and cost.

Do not send secrets, hidden scoring formulas, unrelated player data, or personal information to a model. Do not allow AI output to become executable code or trusted markup.

## Completion check

Threat-model five adversarial player inputs and five ordinary model failures. For each, show expected containment and user experience. Define an MVP that remains fully playable when AI is disabled.

