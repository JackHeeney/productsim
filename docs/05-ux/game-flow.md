# Game Flow

**Status:** Draft  
**Last updated:** 2026-07-24

```mermaid
stateDiagram-v2
  [*] --> Landing
  Landing --> Setup
  Setup --> Industry
  Industry --> InterviewPL
  InterviewPL --> InterviewCPO
  InterviewCPO --> Offer: hire
  InterviewCPO --> Reject: reject
  Reject --> Setup: retry
  Offer --> Morning
  Morning --> Work
  Work --> EOD: clock_1800_or_end
  EOD --> Morning: day_lt_3
  EOD --> Debrief: day_ge_3
  Debrief --> [*]
```

## Work day detail

1. Morning brief (day goals + inbox arrivals).  
2. Walk office and/or open desk (Tasks / Email / Slack / Research).  
3. Complete multi-step quests; talk to NPCs when steps require it.  
4. Hybrid clock drains (~8 real minutes per day); pauses on modals.  
5. EOD summary → next morning or final debrief after day 3.
