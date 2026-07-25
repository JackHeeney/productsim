import type { ContentPack, QuestDef, QuestStepDef } from '@productsim/content'
import {
  availableSteps,
  deliverDueInbox,
  isStepAvailable,
  type RunState,
} from '@productsim/sim'
import type { SpotInteract } from './game-types'

export function decisionById(pack: ContentPack, id: string) {
  const d = pack.decisions.find((x) => x.id === id)
  if (!d) throw new Error(`Missing decision ${id}`)
  return d
}

export function appendLog(state: RunState, label: string): RunState {
  return {
    ...state,
    actionLog: [
      ...state.actionLog,
      {
        at: { day: state.dayIndex, block: state.timeBlock },
        type: 'system',
        label,
      },
    ],
  }
}

export function withInbox(state: RunState, pack: ContentPack | null): RunState {
  if (!pack) return state
  return deliverDueInbox(
    state,
    pack.emails ?? [],
    pack.slackThreads ?? [],
    pack.researchDocs ?? [],
  )
}

export function findQuestStep(pack: ContentPack, questId: string, stepId: string) {
  const quest = pack.quests?.find((q) => q.id === questId)
  const step = quest?.steps.find((s) => s.id === stepId)
  return { quest, step }
}

/** Walk every quest for the first available step matching the predicate. */
function findAvailableStep(
  pack: ContentPack,
  state: RunState,
  matches: (step: QuestStepDef) => boolean,
): { quest: QuestDef; step: QuestStepDef } | null {
  for (const quest of pack.quests ?? []) {
    for (const step of quest.steps) {
      if (matches(step) && isStepAvailable(state, quest, step)) {
        return { quest, step }
      }
    }
  }
  return null
}

export function findStepForDecision(pack: ContentPack, decisionId: string, state: RunState) {
  return findAvailableStep(pack, state, (step) => step.decisionId === decisionId)
}

export function findAvailableTalkForSpot(
  pack: ContentPack,
  state: RunState,
  spot: SpotInteract,
) {
  return findAvailableStep(
    pack,
    state,
    (step) =>
      step.kind === 'talk_npc' &&
      (Boolean(spot.npcId && step.npcId === spot.npcId) ||
        Boolean(spot.decisionId && step.decisionId === spot.decisionId)),
  )
}

export function findAvailableVisit(pack: ContentPack, state: RunState, spotId: string) {
  return findAvailableStep(
    pack,
    state,
    (step) => step.kind === 'visit' && step.refId === spotId,
  )
}

/** First quest step the player can act on right now, if any. */
function nextAvailableStep(state: RunState, pack: ContentPack | null) {
  return pack ? availableSteps(state, pack.quests ?? [])[0] : undefined
}

export function nextStepDirection(state: RunState, pack: ContentPack | null): string {
  const next = nextAvailableStep(state, pack)
  if (!next) {
    return 'Queue clear for now — explore the floors, or leave via the Lobby exit when you are ready.'
  }
  if (next.kind === 'talk_npc') {
    if (next.npcId === 'npc_pl') return 'Next: find Amira on Floor 2 — Product.'
    if (next.npcId === 'npc_eng') return 'Next: find Priya on Floor 3 — Engineering.'
    if (next.npcId === 'npc_cpo') return 'Next: find Dylan on Floor 4 — Meetings / boardroom.'
    if (next.npcId === 'npc_sup') return 'Next: find Jordan (Support) in the Lobby / Plaza.'
    return `Next: go talk to them — ${next.label}.`
  }
  if (next.kind === 'visit') {
    if (next.refId === 'meeting_product') return 'Next: Product war room on Floor 2.'
    if (next.refId === 'boardroom') return 'Next: boardroom on Floor 4.'
    if (next.refId === 'kitchen') return 'Next: kitchen on Floor 3 — Engineering.'
    if (next.refId === 'door_plaza') return 'Next: outdoor plaza off the Lobby.'
    if (next.refId === 'desk_player') return 'Next: sit at your desk on Floor 2.'
    return `Next: go there — ${next.label}.`
  }
  if (
    next.kind === 'research' ||
    next.kind === 'reply_slack' ||
    next.kind === 'read_email' ||
    next.kind === 'send_email' ||
    next.kind === 'desk_decision'
  ) {
    return `Next: your desk — ${next.label}. (Hotkeys 1–4)`
  }
  return `Next: ${next.label}.`
}

export function decisionFollowUpBody(
  label: string,
  optionLabel: string,
  state: RunState,
  pack: ContentPack | null,
): string {
  const name = label.split('·')[0]?.trim() || 'They'
  return `${name} nods. "Alright — ${optionLabel.slice(0, 72)}${optionLabel.length > 72 ? '…".' : '."'} ${nextStepDirection(state, pack)}`
}

export function receptionDirection(state: RunState, pack: ContentPack | null): string {
  const next = nextAvailableStep(state, pack)
  if (!next) {
    return 'Sam smiles. "Looks like your queue is clear. Explore if you like — plaza, kitchen, your desk — then head out through the Lobby exit when you are ready."'
  }
  if (next.kind === 'talk_npc' && next.npcId === 'npc_pl') {
    return 'Sam looks up. "Amira is on Floor 2 — Product. Elevator to your right."'
  }
  if (next.kind === 'talk_npc' && next.npcId === 'npc_eng') {
    return 'Sam taps the directory. "Priya on Engineering — Floor 3 — usually wants the honest conversation."'
  }
  if (next.kind === 'talk_npc' && next.npcId === 'npc_cpo') {
    return 'Sam lowers their voice. "Dylan is holding the boardroom on Floor 4."'
  }
  if (next.kind === 'talk_npc' && next.npcId === 'npc_sup') {
    return 'Sam points at the plaza doors. "Jordan from Support is usually out there with a coffee — good for ticket reality checks."'
  }
  if (next.kind === 'visit') {
    return `Sam nods. "${nextStepDirection(state, pack)}"`
  }
  if (
    next.kind === 'research' ||
    next.kind === 'reply_slack' ||
    next.kind === 'read_email' ||
    next.kind === 'desk_decision'
  ) {
    return `Sam nods at your laptop. "Desk time — ${next.label}. Hotkeys 1–4 open Tasks, Email, Slack, Research."`
  }
  return `Sam nods. "${nextStepDirection(state, pack)}"`
}
