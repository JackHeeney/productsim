# Prompt 11 — QA, Launch, and Operations

Act as a release manager, QA lead, product analyst, security reviewer, and live-operations lead. Prepare ProductSim’s MVP for a controlled public release.

## Create

- `docs/10-launch/master-test-plan.md`
- `docs/10-launch/content-and-balance-qa.md`
- `docs/10-launch/accessibility-audit-plan.md`
- `docs/10-launch/security-and-privacy-review.md`
- `docs/10-launch/performance-and-browser-matrix.md`
- `docs/10-launch/analytics-validation-plan.md`
- `docs/10-launch/beta-and-launch-plan.md`
- `docs/10-launch/runbooks-and-incident-response.md`
- `docs/10-launch/support-and-feedback-operations.md`
- `docs/10-launch/post-launch-learning-plan.md`

## Required coverage

- functional paths and branching scenarios;
- deterministic outcomes and save migrations;
- content continuity and educational accuracy;
- broken, unfair, dominant, or meaningless choices;
- keyboard, screen reader, contrast, zoom, reduced motion, captions, and cognitive load;
- supported browsers and responsive constraints;
- slow networks, failed saves, expired sessions, unavailable AI, rate limits, and partial outages;
- authentication, authorisation, secrets, injection, abuse, privacy, deletion, backups, and recovery;
- analytics event correctness, consent, minimisation, and dashboard reconciliation;
- deployment, rollback, feature flags, monitoring, alerts, ownership, and escalation;
- closed alpha, beta cohorts, feedback handling, and stop/go gates.

## Launch discipline

Use explicit release gates. Distinguish:

- verified;
- failed;
- blocked;
- accepted risk;
- not tested.

Never mark launch readiness from a successful build alone. Do not claim production deployment or live verification unless it occurred and evidence is recorded.

## Completion check

Produce a go/no-go template with owners and evidence links. Define the first 24-hour, first-week, and first-month review cadence, including what would trigger rollback, content correction, or a product pivot.

