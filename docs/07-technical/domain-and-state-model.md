# Domain and State Model

```ts
type RunState = {
  version: number
  seed: number
  phase: 'setup'|'interview'|'work'|'review'|'debrief'
  player: { name: string; avatarId: string }
  industryId: 'IND-B2B'|'IND-CON'|'IND-MKT'
  dayIndex: number
  timeBlock: number
  attention: number
  energy: number
  skills: Record<string, number>
  npcs: Record<string, { trust: number; respect: number }>
  hidden: Record<string, number>
  kpis: Record<string, number>
  flags: Record<string, boolean | string | number>
  inventoryEvidence: string[]
  inventorySlots: ({ itemId: string; qty: number; label?: string; evidenceId?: string } | null)[] // length 12
  actionLog: ActionLogEntry[]
  scheduled: ScheduledConsequence[]
  interviewScores: Record<string, number>
}
```

Transitions via pure functions; never mutate in React without engine.
