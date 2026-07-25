import { advanceClock } from './clock'
import { applyEffects, type Effect } from './effects'
import { clamp } from './internal'
import { pushToast, type RunState } from './state'

export type QuestStepKind =
  | 'read_email'
  | 'send_email'
  | 'reply_slack'
  | 'research'
  | 'talk_npc'
  | 'desk_decision'
  | 'visit'

export type QuestStepInput = {
  id: string
  kind: QuestStepKind
  label: string
  refId?: string
  npcId?: string
  decisionId?: string
  sceneId?: string
  requires?: string[]
  requiresFlags?: string[]
  durationMinutes?: number
  xp?: number
  toast?: string
  effects?: Effect[]
  schedule?: {
    id: string
    delayDays: number
    effects: Effect[]
    revealText: string
  }[]
  tags?: string[]
}

export type QuestInput = {
  id: string
  title: string
  day?: number
  steps: QuestStepInput[]
}

export function stepRequirementsMet(state: RunState, step: QuestStepInput): boolean {
  const stepsOk = (step.requires ?? []).every((id) => state.completedSteps.includes(id))
  const flagsOk = (step.requiresFlags ?? []).every((key) => Boolean(state.flags[key]))
  return stepsOk && flagsOk
}

export function isStepAvailable(state: RunState, quest: QuestInput, step: QuestStepInput): boolean {
  if (state.completedSteps.includes(step.id)) return false
  if (typeof quest.day === 'number' && quest.day > state.dayIndex) return false
  return stepRequirementsMet(state, step)
}

export function availableSteps(state: RunState, quests: QuestInput[]): QuestStepInput[] {
  const out: QuestStepInput[] = []
  for (const quest of quests) {
    if (typeof quest.day === 'number' && quest.day > state.dayIndex) continue
    for (const step of quest.steps) {
      if (isStepAvailable(state, quest, step)) out.push(step)
    }
  }
  return out
}

export function completeQuestStep(
  state: RunState,
  quest: QuestInput,
  step: QuestStepInput,
): RunState {
  if (state.completedSteps.includes(step.id)) return state
  if (!isStepAvailable(state, quest, step)) return state

  let next = applyEffects(state, step.effects ?? [])
  const scheduled = [...next.scheduled]
  for (const item of step.schedule ?? []) {
    scheduled.push({
      id: item.id,
      fireDay: next.dayIndex + item.delayDays,
      effects: item.effects,
      revealText: item.revealText,
    })
  }

  const xp = step.xp ?? 6
  next = advanceClock(next, step.durationMinutes ?? 8)
  const completedSteps = [...next.completedSteps, step.id]
  const activeQuestIds = next.activeQuestIds.includes(quest.id)
    ? next.activeQuestIds
    : [...next.activeQuestIds, quest.id]

  const allDone = quest.steps.every((s) => completedSteps.includes(s.id))
  const completedQuestIds = allDone
    ? next.completedQuestIds.includes(quest.id)
      ? next.completedQuestIds
      : [...next.completedQuestIds, quest.id]
    : next.completedQuestIds

  const evidenceGain = (step.effects ?? []).find((e) => e.op === 'evidence')
  const toastText =
    step.toast ??
    `+${xp} XP · ${step.label}${evidenceGain && evidenceGain.op === 'evidence' ? ` · Evidence: ${evidenceGain.id}` : ''}`

  next = {
    ...next,
    scheduled,
    xp: next.xp + xp,
    completedSteps,
    activeQuestIds,
    completedQuestIds,
    attention: clamp(next.attention - (step.kind === 'desk_decision' ? 1 : 0), 0, 8),
    actionLog: [
      ...next.actionLog,
      {
        at: { day: next.dayIndex, block: next.timeBlock },
        type: 'quest',
        label: step.label,
        tags: step.tags,
      },
    ],
  }

  next = pushToast(next, {
    id: `toast_${step.id}`,
    text: toastText,
    xp,
    evidenceId: evidenceGain && evidenceGain.op === 'evidence' ? evidenceGain.id : undefined,
  })

  return next
}
