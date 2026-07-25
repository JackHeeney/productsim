# Architecture

**Status:** Draft for implementation  
**Stack decision:** Validate hypothesis — accept with notes below.

## Chosen stack

| Layer | Choice | Rationale |
|---|---|---|
| App shell / workplace UI | **Next.js + React + TypeScript** | Dense accessible HTML UIs |
| Spatial scenes | **Phaser 3 optional** behind feature; not for forms | Avoid Phaser-for-dashboards anti-pattern |
| Client state | **Zustand** | Small, clear |
| Sim core | **Pure TS package** `packages/sim` | Deterministic, testable, UI-agnostic |
| Content | JSON packs + Zod validation `packages/content` | |
| Backend | **Supabase** (Postgres, Auth, RLS) | Saves/accounts; local-first save OK for earliest increments |
| AI | OpenAI Responses API **feature-flagged** | Actor only; authored fallback |
| Analytics | PostHog (EU if needed) | Privacy-conscious config |
| Audio | Howler.js | |
| Deploy | Vercel | |
| Stripe | **Deferred** until monetisation locked |

## Diagram

```mermaid
flowchart TB
  UI[Next.js UI] --> Sim[Sim Engine]
  UI --> Content[Content Loader]
  Content --> Sim
  Sim --> Save[Save Adapter]
  Save --> Local[LocalStorage]
  Save --> API[Supabase]
  UI --> AI[NPC Proxy API]
  AI --> LLM[OpenAI]
  AI --> Sim
  UI --> Telemetry[PostHog]
```

## Boundaries

- Browser never holds service role keys  
- LLM never writes sim state directly  
- Content validated at load  

## Decision trace (completion)

UI click → validate option id → `sim.applyDecision` pure → schedule consequences → persist save blob → emit telemetry → later `sim.tick` fires delay → debrief reads action log. Trust boundaries: client tampering (revalidate critical on server later), LLM output (schema reject), RLS on cloud saves.
