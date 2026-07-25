# Testing Strategy

| Layer | Tools |
|---|---|
| Unit | Vitest on `packages/sim` |
| Content | Zod fixtures |
| Component | Testing Library |
| E2E | Playwright critical paths |
| A11y | axe-core on SCR decision/interview |
| Visual | optional later |
| Security | npm audit / pnpm audit |

Golden sim fixtures: seed + actions → expected KPIs.
