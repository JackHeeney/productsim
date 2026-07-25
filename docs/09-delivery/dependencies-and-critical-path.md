# Dependencies and Critical Path

```mermaid
flowchart LR
  E01 --> E02 --> E03 --> E04
  E03 --> E05
  E03 --> E06 --> E07 --> E08
  E07 --> E09
  E05 --> E11
  E06 -.-> E10
```

**Critical path:** E01 → E02 → E03 → E04/E05 → E06 → E07 → E09  

Blockers: industry names lock (OQ-01 soft — defaults exist); monetisation not blocking; Supabase not blocking skeleton.
