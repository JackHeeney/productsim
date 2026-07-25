import { advanceClock } from './clock'
import { applyEffects, type Effect } from './effects'
import { clamp } from './internal'
import { pushToast, type RunState } from './state'

export type DecisionOptionInput = {
  id: string
  label: string
  tags?: string[]
  durationMinutes?: number
  xp?: number
  effectsImmediate?: Effect[]
  schedule?: {
    id: string
    delayDays: number
    effects: Effect[]
    revealText: string
  }[]
  interviewDelta?: Record<string, number>
}

function xpFromOption(option: DecisionOptionInput): number {
  if (typeof option.xp === 'number') return option.xp
  const skillGain = (option.effectsImmediate ?? [])
    .filter((e) => e.op === 'skill')
    .reduce((sum, e) => sum + Math.max(0, e.delta), 0)
  return Math.max(5, skillGain * 2 + (option.tags?.includes('sought_evidence') ? 8 : 4))
}

export function applyDecision(
  state: RunState,
  decisionId: string,
  option: DecisionOptionInput,
): RunState {
  let next = applyEffects(state, option.effectsImmediate ?? [])
  const scheduled = [...next.scheduled]
  for (const item of option.schedule ?? []) {
    scheduled.push({
      id: item.id,
      fireDay: next.dayIndex + item.delayDays,
      effects: item.effects,
      revealText: item.revealText,
    })
  }

  const interviewScores = { ...next.interviewScores }
  for (const [k, v] of Object.entries(option.interviewDelta ?? {})) {
    interviewScores[k] = (interviewScores[k] ?? 0) + v
  }

  const duration = option.durationMinutes ?? 30
  next = advanceClock(next, duration)
  const gainedXp = xpFromOption(option)

  next = {
    ...next,
    scheduled,
    interviewScores,
    xp: next.xp + gainedXp,
    attention: clamp(next.attention - 1, 0, 8),
    actionLog: [
      ...next.actionLog,
      {
        at: { day: next.dayIndex, block: next.timeBlock },
        type: 'decision',
        decisionId,
        optionId: option.id,
        label: option.label,
        tags: option.tags,
      },
    ],
  }

  if (gainedXp > 0) {
    next = pushToast(next, {
      id: `toast_dec_${decisionId}_${option.id}`,
      text: `+${gainedXp} XP · ${option.label.slice(0, 48)}`,
      xp: gainedXp,
    })
  }

  return next
}
