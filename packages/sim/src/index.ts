export type IndustryId = 'IND-B2B' | 'IND-CON' | 'IND-MKT'

export type Phase = 'setup' | 'interview' | 'work' | 'review' | 'debrief'

export type InventoryItemId =
  | 'laptop'
  | 'phone'
  | 'sticky_notes'
  | 'snack'
  | 'drink'
  | 'document'

export type Effect =
  | { op: 'trust'; npc: string; delta: number }
  | { op: 'respect'; npc: string; delta: number }
  | { op: 'skill'; skill: string; delta: number }
  | { op: 'kpi'; key: string; delta: number }
  | { op: 'hidden'; key: string; delta: number }
  | { op: 'flag'; key: string; value: boolean | string | number }
  | { op: 'energy'; delta: number }
  | { op: 'attention'; delta: number }
  | { op: 'evidence'; id: string }
  | { op: 'item'; id: InventoryItemId; qty?: number; label?: string; evidenceId?: string }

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

/** Fixed sidebar bag capacity. */
export const INVENTORY_CAPACITY = 12

/** Day index (0-based) when IT issues the company laptop for remote desk access. */
export const LAPTOP_UNLOCK_DAY = 1
/** Day index (0-based) when IT issues the company phone. */
export const PHONE_UNLOCK_DAY = 2

export type InventoryItemDef = {
  id: InventoryItemId
  name: string
  short: string
  description: string
  /** Opens Tasks / Email / Slack / Research from anywhere. */
  opensDesk?: boolean
  stackable?: boolean
  energyOnUse?: number
}

export const INVENTORY_CATALOG: Record<InventoryItemId, InventoryItemDef> = {
  laptop: {
    id: 'laptop',
    name: 'Company laptop',
    short: 'LT',
    description: 'Issued on day 2. Open desk tools from anywhere.',
    opensDesk: true,
  },
  phone: {
    id: 'phone',
    name: 'Company phone',
    short: 'PH',
    description: 'Issued on day 3. Email and Slack on the go.',
    opensDesk: true,
  },
  sticky_notes: {
    id: 'sticky_notes',
    name: 'Sticky notes',
    short: 'ST',
    description: 'Capture hallway thoughts before they evaporate.',
    stackable: true,
  },
  snack: {
    id: 'snack',
    name: 'Kitchen snack',
    short: 'SN',
    description: 'A slightly crushed bar from the snack bowl. Restores energy.',
    stackable: true,
    energyOnUse: 8,
  },
  drink: {
    id: 'drink',
    name: 'Office coffee',
    short: 'DR',
    description: 'Questionable brew. Still counts as hydration.',
    stackable: true,
    energyOnUse: 5,
  },
  document: {
    id: 'document',
    name: 'Document',
    short: 'DOC',
    description: 'Research notes and evidence you have gathered.',
    stackable: false,
  },
}

export type InventorySlot = {
  itemId: InventoryItemId
  qty: number
  /** Display label override (documents / evidence). */
  label?: string
  evidenceId?: string
}

export function emptyInventory(): (InventorySlot | null)[] {
  return Array.from({ length: INVENTORY_CAPACITY }, () => null)
}

export function hasInventoryItem(state: RunState, itemId: InventoryItemId): boolean {
  return (state.inventorySlots ?? []).some((slot) => slot?.itemId === itemId)
}

/** Laptop or phone lets you open desk tools without walking to your desk. */
export function canOpenDeskRemotely(state: RunState): boolean {
  return hasInventoryItem(state, 'laptop') || hasInventoryItem(state, 'phone')
}

export function findInventorySlot(
  state: RunState,
  itemId: InventoryItemId,
  evidenceId?: string,
): number {
  return (state.inventorySlots ?? []).findIndex((slot) => {
    if (!slot || slot.itemId !== itemId) return false
    if (evidenceId) return slot.evidenceId === evidenceId
    return true
  })
}

export function addInventoryItem(
  state: RunState,
  item: Omit<InventorySlot, 'qty'> & { qty?: number },
): RunState {
  const qty = Math.max(1, item.qty ?? 1)
  const slots = [...(state.inventorySlots ?? emptyInventory())]
  while (slots.length < INVENTORY_CAPACITY) slots.push(null)

  const def = INVENTORY_CATALOG[item.itemId]
  if (def.stackable && !item.evidenceId) {
    const existing = findInventorySlot({ ...state, inventorySlots: slots }, item.itemId)
    if (existing >= 0) {
      const cur = slots[existing]!
      slots[existing] = { ...cur, qty: cur.qty + qty }
      return { ...state, inventorySlots: slots }
    }
  }

  if (item.itemId === 'document' && item.evidenceId) {
    const existing = findInventorySlot(
      { ...state, inventorySlots: slots },
      'document',
      item.evidenceId,
    )
    if (existing >= 0) return state
  }

  if (
    (item.itemId === 'laptop' || item.itemId === 'phone' || item.itemId === 'sticky_notes') &&
    findInventorySlot({ ...state, inventorySlots: slots }, item.itemId) >= 0
  ) {
    return state
  }

  const empty = slots.findIndex((s) => s === null)
  if (empty < 0) return state
  slots[empty] = {
    itemId: item.itemId,
    qty,
    label: item.label,
    evidenceId: item.evidenceId,
  }
  return { ...state, inventorySlots: slots }
}

export function removeInventoryQty(
  state: RunState,
  slotIndex: number,
  qty = 1,
): RunState {
  const slots = [...(state.inventorySlots ?? emptyInventory())]
  const slot = slots[slotIndex]
  if (!slot) return state
  if (slot.qty <= qty) {
    slots[slotIndex] = null
  } else {
    slots[slotIndex] = { ...slot, qty: slot.qty - qty }
  }
  return { ...state, inventorySlots: slots }
}

/**
 * Grant day-gated kit (sticky pad day 1, laptop day 2, phone day 3) and toast when new.
 */
export function syncDayGear(state: RunState): RunState {
  let next = state
  const toasts: MicroReward[] = []

  if (!hasInventoryItem(next, 'sticky_notes')) {
    next = addInventoryItem(next, { itemId: 'sticky_notes', qty: 1 })
  }

  if (next.dayIndex >= LAPTOP_UNLOCK_DAY && !hasInventoryItem(next, 'laptop')) {
    next = addInventoryItem(next, { itemId: 'laptop', qty: 1 })
    toasts.push({
      id: `gear_laptop_${next.dayIndex}`,
      text: 'IT issued your company laptop — desk tools from anywhere',
      xp: 4,
    })
  }

  if (next.dayIndex >= PHONE_UNLOCK_DAY && !hasInventoryItem(next, 'phone')) {
    next = addInventoryItem(next, { itemId: 'phone', qty: 1 })
    toasts.push({
      id: `gear_phone_${next.dayIndex}`,
      text: 'IT issued your company phone — email & Slack on the go',
      xp: 4,
    })
  }

  if (!toasts.length) return next
  return {
    ...next,
    pendingToasts: [...next.pendingToasts, ...toasts],
    xp: next.xp + toasts.reduce((sum, t) => sum + (t.xp ?? 0), 0),
  }
}

/** Consume snack/drink from a slot. Returns null action if not usable. */
export function useInventorySlot(
  state: RunState,
  slotIndex: number,
): { state: RunState; used: InventorySlot | null; opensDesk: boolean } {
  const slot = state.inventorySlots?.[slotIndex] ?? null
  if (!slot) return { state, used: null, opensDesk: false }
  const def = INVENTORY_CATALOG[slot.itemId]
  if (def.opensDesk) {
    return { state, used: slot, opensDesk: true }
  }
  if (typeof def.energyOnUse === 'number') {
    let next = removeInventoryQty(state, slotIndex, 1)
    next = applyEffects(next, [{ op: 'energy', delta: def.energyOnUse }])
    next = pushToast(next, {
      id: `use_${slot.itemId}_${Date.now()}`,
      text: `Used ${def.name} (+${def.energyOnUse} energy)`,
    })
    return { state: next, used: slot, opensDesk: false }
  }
  return { state, used: slot, opensDesk: false }
}

function evidenceLabel(id: string): string {
  return id
    .replace(/^ev_/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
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

/** Minutes from midnight. Workday runs 09:00–18:00 by default. */
export const DAY_START_MINUTES = 9 * 60
export const DAY_END_MINUTES = 18 * 60
/** 540 game minutes / 480 real seconds ≈ 1.125 */
export const GAME_MINUTES_PER_REAL_SECOND = 1.125
/** Systems-first slice: debrief after this many completed work days. */
export const WORK_DAYS_BEFORE_DEBRIEF = 3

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

export function formatClock(minutes: number): string {
  const clamped = Math.max(0, minutes)
  const h = Math.floor(clamped / 60) % 24
  const m = Math.floor(clamped % 60)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function formatClockWithSeconds(minutes: number): string {
  const clamped = Math.max(0, minutes)
  const totalSeconds = Math.floor(clamped * 60)
  const h = Math.floor(totalSeconds / 3600) % 24
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function dayProgress(clockMinutes: number): number {
  const span = DAY_END_MINUTES - DAY_START_MINUTES
  return clamp((clockMinutes - DAY_START_MINUTES) / span, 0, 1)
}

export function setClockPaused(state: RunState, paused: boolean): RunState {
  return { ...state, clockPaused: paused }
}

export function advanceClock(state: RunState, minutes: number): RunState {
  if (minutes <= 0) return state
  const nextClock = Math.min(DAY_END_MINUTES, state.clockMinutes + minutes)
  if (nextClock === state.clockMinutes) return state
  const blocksAdvanced =
    Math.floor((nextClock - DAY_START_MINUTES) / 60) -
    Math.floor((state.clockMinutes - DAY_START_MINUTES) / 60)
  return {
    ...state,
    clockMinutes: nextClock,
    timeBlock: clamp(state.timeBlock + Math.max(0, blocksAdvanced), 0, 8),
  }
}

/** Advance by real elapsed seconds using the hybrid workday rate. No-op if paused. */
export function tickClock(state: RunState, realSeconds: number): RunState {
  if (state.clockPaused || realSeconds <= 0) return state
  if (state.phase !== 'work') return state
  return advanceClock(state, realSeconds * GAME_MINUTES_PER_REAL_SECOND)
}

export function isDayComplete(state: RunState): boolean {
  return state.clockMinutes >= DAY_END_MINUTES
}

export function unreadCount(state: RunState): number {
  const mail = Object.values(state.emails).filter((e) => !e.read && !e.archived).length
  const slack = Object.values(state.slackThreads).filter((t) => !t.read).length
  return mail + slack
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

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function applyEffects(state: RunState, effects: Effect[]): RunState {
  let next: RunState = {
    ...state,
    skills: { ...state.skills },
    npcs: Object.fromEntries(
      Object.entries(state.npcs).map(([k, v]) => [k, { ...v }]),
    ),
    hidden: { ...state.hidden },
    kpis: { ...state.kpis },
    flags: { ...state.flags },
    inventoryEvidence: [...state.inventoryEvidence],
    inventorySlots: [...(state.inventorySlots ?? emptyInventory())],
  }

  for (const effect of effects) {
    switch (effect.op) {
      case 'trust': {
        const npc = next.npcs[effect.npc] ?? { trust: 50, respect: 50 }
        npc.trust = clamp(npc.trust + effect.delta, 0, 100)
        next.npcs[effect.npc] = npc
        break
      }
      case 'respect': {
        const npc = next.npcs[effect.npc] ?? { trust: 50, respect: 50 }
        npc.respect = clamp(npc.respect + effect.delta, 0, 100)
        next.npcs[effect.npc] = npc
        break
      }
      case 'skill': {
        const cur = next.skills[effect.skill] ?? 0
        next.skills[effect.skill] = clamp(cur + effect.delta, 0, 100)
        break
      }
      case 'kpi': {
        next.kpis[effect.key] = (next.kpis[effect.key] ?? 0) + effect.delta
        break
      }
      case 'hidden': {
        next.hidden[effect.key] = clamp(
          (next.hidden[effect.key] ?? 0) + effect.delta,
          0,
          100,
        )
        break
      }
      case 'flag': {
        next.flags[effect.key] = effect.value
        break
      }
      case 'energy': {
        next.energy = clamp(next.energy + effect.delta, 0, 100)
        break
      }
      case 'attention': {
        next.attention = clamp(next.attention + effect.delta, 0, 8)
        break
      }
      case 'evidence': {
        if (!next.inventoryEvidence.includes(effect.id)) {
          next.inventoryEvidence.push(effect.id)
          next = addInventoryItem(next, {
            itemId: 'document',
            qty: 1,
            evidenceId: effect.id,
            label: evidenceLabel(effect.id),
          })
        }
        break
      }
      case 'item': {
        next = addInventoryItem(next, {
          itemId: effect.id,
          qty: effect.qty ?? 1,
          label: effect.label,
          evidenceId: effect.evidenceId,
        })
        break
      }
    }
  }

  return next
}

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

export type EmailInput = {
  id: string
  day: number
  arriveAtMinutes?: number
  from: string
  subject: string
  body: string
  priority?: 'low' | 'normal' | 'high'
}

export type SlackThreadInput = {
  id: string
  day: number
  arriveAtMinutes?: number
  channel: string
  title: string
  unlockFlag?: string
}

export type ResearchDocInput = {
  id: string
  day: number
  title: string
  unlockFlag?: string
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

/**
 * Deliver any newly due emails, Slack threads, and research docs.
 * Returns the same state reference when nothing new is due, so callers on the
 * clock hot path can short-circuit with a reference-equality check.
 */
export function deliverDueInbox(
  state: RunState,
  emails: EmailInput[],
  slack: SlackThreadInput[],
  research: ResearchDocInput[],
): RunState {
  let changed = false
  const emailsNext = { ...state.emails }
  const slackNext = { ...state.slackThreads }
  const researchNext = { ...state.researchDocs }

  for (const mail of emails) {
    if (emailsNext[mail.id]) continue
    const arrive = mail.arriveAtMinutes ?? DAY_START_MINUTES
    if (mail.day < state.dayIndex || (mail.day === state.dayIndex && state.clockMinutes >= arrive)) {
      emailsNext[mail.id] = { id: mail.id, read: false, archived: false }
      changed = true
    }
  }
  for (const thread of slack) {
    if (slackNext[thread.id]) continue
    if (thread.unlockFlag && !state.flags[thread.unlockFlag]) continue
    const arrive = thread.arriveAtMinutes ?? DAY_START_MINUTES
    if (
      thread.day < state.dayIndex ||
      (thread.day === state.dayIndex && state.clockMinutes >= arrive)
    ) {
      slackNext[thread.id] = { id: thread.id, read: false }
      changed = true
    }
  }
  for (const doc of research) {
    if (researchNext[doc.id]) continue
    if (doc.unlockFlag && !state.flags[doc.unlockFlag]) continue
    if (doc.day <= state.dayIndex) {
      researchNext[doc.id] = { id: doc.id, read: false }
      changed = true
    }
  }

  if (!changed) return state

  return {
    ...state,
    emails: emailsNext,
    slackThreads: slackNext,
    researchDocs: researchNext,
  }
}

export function markEmailRead(state: RunState, id: string): RunState {
  const cur = state.emails[id]
  if (!cur) return state
  return {
    ...state,
    emails: { ...state.emails, [id]: { ...cur, read: true } },
  }
}

export function markSlackRead(state: RunState, id: string): RunState {
  const cur = state.slackThreads[id]
  if (!cur) return state
  return {
    ...state,
    slackThreads: { ...state.slackThreads, [id]: { ...cur, read: true } },
  }
}

export function markResearchRead(state: RunState, id: string): RunState {
  const cur = state.researchDocs[id]
  if (!cur) return state
  return {
    ...state,
    researchDocs: { ...state.researchDocs, [id]: { ...cur, read: true } },
  }
}

export function markEmailReplied(state: RunState, id: string, optionId: string): RunState {
  const cur = state.emails[id]
  if (!cur) return state
  return {
    ...state,
    emails: {
      ...state.emails,
      [id]: { ...cur, read: true, repliedOptionId: optionId },
    },
  }
}

export function markSlackReplied(state: RunState, id: string, optionId: string): RunState {
  const cur = state.slackThreads[id]
  if (!cur) return state
  return {
    ...state,
    slackThreads: {
      ...state.slackThreads,
      [id]: { ...cur, read: true, repliedOptionId: optionId },
    },
  }
}

export function endDay(state: RunState): RunState {
  const fireDay = state.dayIndex
  let next: RunState = {
    ...state,
    pendingReveals: [...state.pendingReveals],
    scheduled: [...state.scheduled],
    actionLog: [...state.actionLog],
  }

  const remaining: ScheduledConsequence[] = []
  for (const c of next.scheduled) {
    if (c.fireDay <= fireDay) {
      next = applyEffects(next, c.effects)
      next.pendingReveals = [...next.pendingReveals, c.revealText]
      next.actionLog = [
        ...next.actionLog,
        {
          at: { day: fireDay, block: 7 },
          type: 'consequence',
          label: c.revealText,
        },
      ]
    } else {
      remaining.push(c)
    }
  }

  return {
    ...next,
    scheduled: remaining,
    dayIndex: state.dayIndex + 1,
    timeBlock: 0,
    clockMinutes: DAY_START_MINUTES,
    clockPaused: false,
    attention: 8,
    energy: clamp(state.energy + 10, 0, 100),
    flags: {
      ...next.flags,
      snack_taken: false,
    },
  }
}

/** True when enough work days have been completed to show final debrief. */
export function shouldDebriefAfterEod(stateAfterEndDay: RunState): boolean {
  return stateAfterEndDay.dayIndex >= WORK_DAYS_BEFORE_DEBRIEF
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

export function buildDebrief(state: RunState) {
  const decisions = state.actionLog.filter((a) => a.type === 'decision')
  const consequences = state.actionLog.filter((a) => a.type === 'consequence')
  const quests = state.actionLog.filter((a) => a.type === 'quest')
  const tags = new Set(decisions.flatMap((d) => d.tags ?? []))

  return {
    timeline: state.actionLog,
    evidenceCount: state.inventoryEvidence.length,
    questStepsCompleted: quests.length,
    optimisedFor: [...tags],
    stakeholderSnapshot: state.npcs,
    skills: state.skills,
    kpis: state.kpis,
    stories: [
      tags.has('sought_evidence')
        ? 'You can tell a story about buying clarity before committing roadmap space.'
        : 'Consider how you might gather evidence earlier next run.',
      tags.has('principled_pushback')
        ? 'You practised disagreeing without collapsing the relationship.'
        : 'Look for a moment to push back with evidence next time.',
      consequences.length
        ? 'You saw at least one delayed consequence land — connect it to an earlier choice.'
        : 'Replay and watch for consequences that fire on later days.',
      quests.length >= 5
        ? 'You treated the desk as work: mail, Slack, research, and conversations chained together.'
        : 'Next run, try completing more desk quest steps before chasing hallway chats.',
    ],
  }
}

export function morningBriefLines(state: RunState): string[] {
  const day = state.dayIndex + 1
  const lines = [
    `Good morning. Day ${day} at the office — clock is live from 09:00 to 18:00.`,
  ]
  if (canOpenDeskRemotely(state)) {
    lines.push(
      'Use your laptop or phone from Inventory for Tasks, Email, Slack, and Research — or walk to your desk.',
    )
  } else {
    lines.push(
      'Walk to your desk for Tasks, Email, Slack, and Research. IT issues remote kit on days 2–3.',
    )
  }
  if (state.pendingReveals.length) {
    lines.push('Overnight updates landed — check your end-of-day notes and inbox.')
  }
  if (day === 1) {
    lines.push(
      'Today: orient, choose a Monday focus with Amira, then work the chain — desk, war room, Engineering, boardroom.',
    )
  } else if (day === 2) {
    lines.push(
      'IT dropped your company laptop in Inventory — desk tools work from anywhere now.',
    )
    lines.push(
      'Today: triangulate — Jordan in the plaza, war room, desk research, then lock a priority with real follow-ups.',
    )
  } else if (day === 3) {
    lines.push('Your company phone is in Inventory — quick email and Slack on the go.')
    lines.push(
      'Today: crisis mode — support spike, analytics setback, rooms (kitchen / eng / boardroom), then the ship call.',
    )
  }
  return lines
}

export function eodSummary(state: RunState): string[] {
  const stepsToday = state.actionLog.filter(
    (a) => a.at.day === state.dayIndex && (a.type === 'quest' || a.type === 'decision'),
  )
  return [
    `Day ${state.dayIndex + 1} closed at ${formatClock(state.clockMinutes)}.`,
    `Actions logged today: ${stepsToday.length}.`,
    `Evidence gathered: ${state.inventoryEvidence.length} artefacts.`,
    unreadCount(state) > 0
      ? `${unreadCount(state)} unread items may schedule consequences overnight.`
      : 'Inbox looks clear enough — good discipline.',
    ...state.pendingReveals.slice(-3),
  ]
}
