# Prompt 05 — UX and Interface Design

Act as a senior game UX designer specialising in accessible browser products. Translate the approved ProductSim experience into a usable interface specification before visual production or frontend implementation.

## Create

- `docs/05-ux/player-journeys.md`
- `docs/05-ux/information-architecture.md`
- `docs/05-ux/game-flow.md`
- `docs/05-ux/screen-inventory.md`
- `docs/05-ux/hud-and-workspace-spec.md`
- `docs/05-ux/dialogue-and-meeting-ux.md`
- `docs/05-ux/accessibility-specification.md`
- `docs/05-ux/wireframes.md`
- `docs/05-ux/usability-test-plan.md`

## Required flows

- first visit, settings, and consent;
- character setup;
- Product Lead interview;
- CPO interview;
- offer or rejection and retry;
- onboarding;
- morning planning;
- Slack-style inbox, email, calendar, analytics, feedback, roadmap/backlog, and meetings;
- making and confirming decisions;
- viewing evidence and uncertainty;
- end-of-day summary;
- delayed consequence reveal;
- performance review;
- learning debrief;
- save, resume, restart, and accessibility settings.

## UX constraints

- The player must understand what is actionable without the interface solving decisions for them.
- Avoid recreating proprietary interfaces or trademarks.
- Pixel-art styling must not reduce text legibility or hit-target size.
- Keyboard-only operation, focus visibility, screen-reader semantics, reduced motion, captions, scalable text, colour-independent status, and contrast are MVP requirements.
- Avoid notification overload that becomes tedious rather than meaningfully stressful.
- Clearly distinguish facts, opinions, requests, evidence, and system feedback.
- Support desktop first, then define a realistic narrow-screen fallback.

## Wireframes

Use Mermaid, ASCII, or Markdown wireframes that remain version-controllable. For every screen specify purpose, hierarchy, components, states, errors, empty/loading states, keyboard behaviour, and links to requirements.

## Completion check

Perform cognitive walkthroughs for a first-time player, a keyboard-only player, and a player returning mid-run. Record usability risks and proposed tests rather than asserting the design is validated.

