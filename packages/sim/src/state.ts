import type { Effect } from './effects'
import { emptyInventory, type InventorySlot } from './inventory'
import { DAY_START_MINUTES } from './clock'

export type IndustryId = 'IND-B2B' | 'IND-CON' | 'IND-MKT'

export type Phase = 'setup' | 'interview' | 'work' | 'review' | 'debrief'

export type ScheduledConsequence = {
  id: string
  fireDay: number
  effects: Effect[]
  revealText: string
}

export type ActionLogEntry = {
  at: { day: number; block: number }
  type: 'decision' | 'consequence' | 'system' | 'quest'
  decisionId?: string
  optionId?: string
  label: string
  tags?: string[]
}

export type MicroReward = {
  id: string
  text: string
  xp?: number
  evidenceId?: string
}

export type InboxEmailState = {
  id: string
  read: boolean
  archived: boolean
  repliedOptionId?: string
}

export type SlackThreadState = {
  id: string
  read: boolean
  repliedOptionId?: string
}

export type ResearchDocState = {
  id: string
  read: boolean
}

export const SAVE_VERSION = 5

export type RunState = {
  version: number
  seed: number
  phase: Phase
  player: { name: string; avatarId: string }
  industryId: IndustryId | null
  dayIndex: number
  timeBlock: number
  /** Current clock within the workday (minutes from midnight; fractional = seconds). */
  clockMinutes: number
  clockPaused: boolean
  attention: number
  energy: number
  xp: number
  skills: Record<string, number>
  npcs: Record<string, { trust: number; respect: number }>
  hidden: Record<string, number>
  kpis: Record<string, number>
  flags: Record<string, boolean | string | number>
  inventoryEvidence: string[]
  /** 12-slot bag: devices, consumables, documents. */
  inventorySlots: (InventorySlot | null)[]
  actionLog: ActionLogEntry[]
  scheduled: ScheduledConsequence[]
  interviewScores: Record<string, number>
  pendingReveals: string[]
  pendingToasts: MicroReward[]
  hireResult: 'pending' | 'offer' | 'reject' | null
  /** Quest step ids completed this run. */
  completedSteps: string[]
  /** Quest ids that have been started (first step available). */
  activeQuestIds: string[]
  /** Quest ids fully completed. */
  completedQuestIds: string[]
  emails: Record<string, InboxEmailState>
  slackThreads: Record<string, SlackThreadState>
  researchDocs: Record<string, ResearchDocState>
  /** Next-layer hooks (unused in systems-first). */
  floorsUnlocked: string[]
  careerLevel: string
  externalOffers: { id: string; company: string; role: string }[]
}

export function createInitialState(seed = 42): RunState {
  return {
    version: SAVE_VERSION,
    seed,
    phase: 'setup',
    player: { name: '', avatarId: 'avatar_01' },
    industryId: null,
    dayIndex: 0,
    timeBlock: 0,
    clockMinutes: DAY_START_MINUTES,
    clockPaused: false,
    attention: 8,
    energy: 100,
    xp: 0,
    skills: {
      discovery: 10,
      prioritisation: 10,
      stakeholder: 10,
      delivery: 10,
      communication: 10,
    },
    npcs: {
      npc_pl: { trust: 50, respect: 50 },
      npc_cpo: { trust: 50, respect: 50 },
      npc_eng: { trust: 50, respect: 50 },
      npc_des: { trust: 50, respect: 50 },
      npc_sales: { trust: 50, respect: 50 },
      npc_sup: { trust: 50, respect: 50 },
    },
    hidden: {
      techDebt: 48,
      decisionDebt: 20,
      teamMorale: 62,
      burnoutRisk: 15,
      productQuality: 58,
      politicalCapital: 40,
      customerHappiness: 55,
      deliveryRisk: 35,
    },
    kpis: {
      activation: 42,
      retention: 61,
      ticketVolume: 180,
      nps: 31,
    },
    flags: {},
    inventoryEvidence: [],
    inventorySlots: emptyInventory(),
    actionLog: [],
    scheduled: [],
    interviewScores: {
      signalClarity: 0,
      productJudgment: 0,
      stakeholderEmpathy: 0,
      executionSense: 0,
      riskAwareness: 0,
    },
    pendingReveals: [],
    pendingToasts: [],
    hireResult: null,
    completedSteps: [],
    activeQuestIds: [],
    completedQuestIds: [],
    emails: {},
    slackThreads: {},
    researchDocs: {},
    floorsUnlocked: ['lobby', 'product', 'engineering', 'meetings'],
    careerLevel: 'APM',
    externalOffers: [],
  }
}

export function pushToast(state: RunState, toast: MicroReward): RunState {
  return {
    ...state,
    pendingToasts: [...state.pendingToasts, toast],
  }
}

export function shiftToast(state: RunState): { state: RunState; toast: MicroReward | null } {
  if (!state.pendingToasts.length) return { state, toast: null }
  const [toast, ...rest] = state.pendingToasts
  return { state: { ...state, pendingToasts: rest }, toast }
}

export function setPlayer(
  state: RunState,
  name: string,
  avatarId = 'avatar_01',
): RunState {
  return { ...state, player: { name: name.trim(), avatarId } }
}

export function setIndustry(state: RunState, industryId: IndustryId): RunState {
  return { ...state, industryId, phase: 'interview' }
}

export function resolveHire(state: RunState): RunState {
  const score =
    (state.interviewScores.productJudgment ?? 0) +
    (state.interviewScores.signalClarity ?? 0) +
    (state.interviewScores.stakeholderEmpathy ?? 0) +
    (state.interviewScores.executionSense ?? 0) +
    (state.interviewScores.riskAwareness ?? 0)

  const hireResult = score >= 2 ? 'offer' : score >= 0 ? 'offer' : 'reject'
  const result = score >= -1 ? 'offer' : 'reject'

  return {
    ...state,
    hireResult: result,
    phase: result === 'offer' ? 'work' : 'setup',
    flags: {
      ...state.flags,
      interviewScoreTotal: score,
      hireBand: hireResult,
    },
  }
}
