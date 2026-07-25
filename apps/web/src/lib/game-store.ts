'use client'

import {
  expansionTeasers,
  getPack,
  industries,
  type ContentPack,
} from '@productsim/content'
import {
  addInventoryItem,
  advanceClock,
  applyDecision,
  applyEffects,
  availableSteps,
  buildDebrief,
  canOpenDeskRemotely,
  completeQuestStep,
  createInitialState,
  DAY_START_MINUTES,
  deliverDueInbox,
  emptyInventory,
  eodSummary,
  endDay,
  INVENTORY_CAPACITY,
  isDayComplete,
  isStepAvailable,
  markEmailRead,
  markEmailReplied,
  markResearchRead,
  markSlackRead,
  markSlackReplied,
  morningBriefLines,
  resolveHire,
  setClockPaused,
  setIndustry,
  setPlayer,
  shouldDebriefAfterEod,
  shiftToast,
  syncDayGear,
  tickClock,
  unreadCount,
  useInventorySlot,
  type IndustryId,
  type MicroReward,
  type RunState,
} from '@productsim/sim'
import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

type Step =
  | 'landing'
  | 'setup'
  | 'industry'
  | 'email'
  | 'arrival'
  | 'interview_pl'
  | 'interview_cpo'
  | 'offer'
  | 'morning'
  | 'work'
  | 'eod'
  | 'debrief'

export type DeskTab = 'tasks' | 'email' | 'slack' | 'research'

export type ActiveInteraction = {
  mode: 'decision' | 'flavour'
  label: string
  decisionId?: string
  sceneId?: string
  body?: string
  /** Quest step completed when this decision resolves (talk_npc / desk_decision). */
  questStepId?: string
  questId?: string
} | null

type SpotInteract = {
  id: string
  label: string
  sceneId?: string
  decisionId?: string
  npcId?: string
  kind?: string
  ambientLines?: string[]
}

type GameStore = {
  step: Step
  state: RunState
  pack: ContentPack | null
  selectedOptionId: string | null
  activeInteraction: ActiveInteraction
  floorName: string
  completedInteractions: string[]
  deskOpen: boolean
  deskTab: DeskTab
  activeToast: MicroReward | null
  eodLines: string[]
  startFresh: () => void
  resetSave: () => void
  submitSetup: (name: string) => void
  chooseIndustry: (id: IndustryId) => void
  continueFromEmail: () => void
  continueFromArrival: () => void
  selectOption: (id: string) => void
  confirmDecision: (decisionId: string, optionId?: string) => void
  continueAfterOffer: () => void
  continueMorning: () => void
  finishWorkDay: () => void
  continueFromEod: () => void
  openDebrief: () => void
  openDesk: (tab?: DeskTab, opts?: { remote?: boolean }) => void
  closeDesk: () => void
  setDeskTab: (tab: DeskTab) => void
  useInventory: (slotIndex: number) => void
  openInteraction: (interaction: {
    decisionId: string
    sceneId?: string
    label: string
    questStepId?: string
    questId?: string
  }) => void
  openFlavour: (interaction: {
    label: string
    sceneId?: string
    body?: string
  }) => void
  interactSpot: (spot: SpotInteract) => void
  closeInteraction: () => void
  setFloorName: (name: string) => void
  noteFlavour: (label: string) => void
  tick: (realSeconds: number) => void
  syncInbox: () => void
  completeDeskStep: (questId: string, stepId: string, replyOptionId?: string) => void
  consumeToast: () => void
  syncPause: () => void
}

export const SAVE_KEY = 'productsim.save.v6'

const LEGACY_SAVE_KEYS = [
  'productsim.save.v1',
  'productsim.save.v2',
  'productsim.save.v3',
  'productsim.save.v4',
  'productsim.save.v5',
]

/**
 * One-time adoption of a v5 save into the v6 slot. v6 stops persisting the
 * content pack (it is rebuilt deterministically from industryId + seed), so
 * the copied payload simply drops the pack field.
 */
export function adoptLegacySave() {
  if (typeof window === 'undefined') return
  try {
    if (window.localStorage.getItem(SAVE_KEY)) return
    const legacy = window.localStorage.getItem('productsim.save.v5')
    if (!legacy) return
    const parsed = JSON.parse(legacy) as { state?: Record<string, unknown> }
    if (parsed?.state && typeof parsed.state === 'object') {
      delete parsed.state.pack
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(parsed))
    }
  } catch {
    // Unreadable legacy save — the player starts fresh instead of crashing.
  }
}

function migrateInventory(raw: RunState): RunState['inventorySlots'] {
  const hasValidSlots =
    Array.isArray(raw.inventorySlots) && raw.inventorySlots.length === INVENTORY_CAPACITY
  let next: RunState = hasValidSlots ? raw : { ...raw, inventorySlots: emptyInventory() }
  // Ensure every collected evidence id is present as a document in the bag
  // (addInventoryItem de-duplicates documents by evidenceId).
  for (const id of raw.inventoryEvidence ?? []) {
    next = addInventoryItem(next, {
      itemId: 'document',
      qty: 1,
      evidenceId: id,
      label: id
        .replace(/^ev_/, '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()),
    })
  }
  return next.inventorySlots
}

const VALID_INDUSTRY_IDS: readonly IndustryId[] = ['IND-B2B', 'IND-CON', 'IND-MKT']

function migrateState(raw: RunState | null | undefined): RunState {
  const seed = typeof raw?.seed === 'number' && Number.isFinite(raw.seed) ? raw.seed : 42
  const base = createInitialState(seed)
  if (!raw) return base
  const merged: RunState = {
    ...base,
    ...raw,
    version: base.version,
    industryId: VALID_INDUSTRY_IDS.includes(raw.industryId as IndustryId)
      ? raw.industryId
      : null,
    clockMinutes:
      typeof raw.clockMinutes === 'number' ? raw.clockMinutes : DAY_START_MINUTES,
    clockPaused: Boolean(raw.clockPaused),
    xp: typeof raw.xp === 'number' ? raw.xp : 0,
    skills: { ...base.skills, ...raw.skills },
    npcs: { ...base.npcs, ...raw.npcs },
    hidden: { ...base.hidden, ...raw.hidden },
    kpis: { ...base.kpis, ...raw.kpis },
    interviewScores: { ...base.interviewScores, ...raw.interviewScores },
    completedSteps: raw.completedSteps ?? [],
    activeQuestIds: raw.activeQuestIds ?? [],
    completedQuestIds: raw.completedQuestIds ?? [],
    emails: raw.emails ?? {},
    slackThreads: raw.slackThreads ?? {},
    researchDocs: raw.researchDocs ?? {},
    pendingToasts: raw.pendingToasts ?? [],
    floorsUnlocked: raw.floorsUnlocked ?? base.floorsUnlocked,
    careerLevel: raw.careerLevel ?? base.careerLevel,
    externalOffers: raw.externalOffers ?? [],
    inventoryEvidence: raw.inventoryEvidence ?? [],
  }
  const withSlots = { ...merged, inventorySlots: migrateInventory(merged) }
  return withSlots.phase === 'work' ? syncDayGear(withSlots) : withSlots
}

const STEP_VALUES: readonly Step[] = [
  'landing',
  'setup',
  'industry',
  'email',
  'arrival',
  'interview_pl',
  'interview_cpo',
  'offer',
  'morning',
  'work',
  'eod',
  'debrief',
]

const DESK_TAB_VALUES: readonly DeskTab[] = ['tasks', 'email', 'slack', 'research']

/**
 * Structural check on persisted data before it is merged into the store.
 * Anything malformed is dropped so a corrupt save degrades to a fresh field
 * instead of crashing the game.
 */
function sanitisePersisted(persisted: unknown): Partial<GameStore> {
  if (!persisted || typeof persisted !== 'object') return {}
  const p = persisted as Record<string, unknown>
  const out: Partial<GameStore> = {}
  if (typeof p.step === 'string' && (STEP_VALUES as readonly string[]).includes(p.step)) {
    out.step = p.step as Step
  }
  if (p.state && typeof p.state === 'object' && !Array.isArray(p.state)) {
    out.state = p.state as RunState
  }
  if (
    Array.isArray(p.completedInteractions) &&
    p.completedInteractions.every((x) => typeof x === 'string')
  ) {
    out.completedInteractions = p.completedInteractions as string[]
  }
  if (typeof p.floorName === 'string') out.floorName = p.floorName
  if (
    typeof p.deskTab === 'string' &&
    (DESK_TAB_VALUES as readonly string[]).includes(p.deskTab)
  ) {
    out.deskTab = p.deskTab as DeskTab
  }
  return out
}

/**
 * localStorage can throw (private browsing, quota, disabled storage) and can
 * hold corrupt JSON. Failures degrade to an unsaved in-memory session.
 */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      const raw = window.localStorage.getItem(name)
      if (raw !== null) JSON.parse(raw)
      return raw
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
    } catch {
      // Save skipped — the session keeps playing in memory.
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      // Nothing to recover.
    }
  },
}

function clearBrowserSaves() {
  if (typeof window === 'undefined') return
  for (const key of LEGACY_SAVE_KEYS) {
    safeLocalStorage.removeItem(key)
  }
}

function decisionById(pack: ContentPack, id: string) {
  const d = pack.decisions.find((x) => x.id === id)
  if (!d) throw new Error(`Missing decision ${id}`)
  return d
}

function appendLog(state: RunState, label: string): RunState {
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

function withInbox(state: RunState, pack: ContentPack | null): RunState {
  if (!pack) return state
  return deliverDueInbox(
    state,
    pack.emails ?? [],
    pack.slackThreads ?? [],
    pack.researchDocs ?? [],
  )
}

function findQuestStep(pack: ContentPack, questId: string, stepId: string) {
  const quest = pack.quests?.find((q) => q.id === questId)
  const step = quest?.steps.find((s) => s.id === stepId)
  return { quest, step }
}

function findStepForDecision(pack: ContentPack, decisionId: string, state: RunState) {
  for (const quest of pack.quests ?? []) {
    for (const step of quest.steps) {
      if (step.decisionId === decisionId && isStepAvailable(state, quest, step)) {
        return { quest, step }
      }
    }
  }
  return null
}

function findAvailableTalkForSpot(
  pack: ContentPack,
  state: RunState,
  spot: SpotInteract,
) {
  for (const quest of pack.quests ?? []) {
    for (const step of quest.steps) {
      if (step.kind !== 'talk_npc' || !isStepAvailable(state, quest, step)) continue
      const npcMatch = spot.npcId && step.npcId === spot.npcId
      const decisionMatch = spot.decisionId && step.decisionId === spot.decisionId
      if (npcMatch || decisionMatch) return { quest, step }
    }
  }
  return null
}

function findAvailableVisit(
  pack: ContentPack,
  state: RunState,
  spotId: string,
) {
  for (const quest of pack.quests ?? []) {
    for (const step of quest.steps) {
      if (
        step.kind === 'visit' &&
        step.refId === spotId &&
        isStepAvailable(state, quest, step)
      ) {
        return { quest, step }
      }
    }
  }
  return null
}

export function nextStepDirection(state: RunState, pack: ContentPack | null): string {
  const next = pack ? availableSteps(state, pack.quests ?? [])[0] : undefined
  if (!next) {
    return 'Queue clear for now — explore the floors, or End day when you are ready.'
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

function decisionFollowUpBody(
  label: string,
  optionLabel: string,
  state: RunState,
  pack: ContentPack | null,
): string {
  const name = label.split('·')[0]?.trim() || 'They'
  return `${name} nods. "Alright — ${optionLabel.slice(0, 72)}${optionLabel.length > 72 ? '…".' : '."'} ${nextStepDirection(state, pack)}`
}

export function receptionDirection(state: RunState, pack: ContentPack | null): string {
  const steps = pack ? availableSteps(state, pack.quests ?? []) : []
  const next = steps[0]
  if (!next) {
    return 'Sam smiles. "Looks like your queue is clear. Explore if you like — plaza, kitchen, your desk — then End day when you are ready."'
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


adoptLegacySave()

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      step: 'landing',
      state: createInitialState(),
      pack: null,
      selectedOptionId: null,
      activeInteraction: null,
      floorName: 'Lobby & Plaza',
      completedInteractions: [],
      deskOpen: false,
      deskTab: 'tasks',
      activeToast: null,
      eodLines: [],

      startFresh: () =>
        set({
          step: 'setup',
          state: createInitialState(Date.now() % 100000),
          pack: null,
          selectedOptionId: null,
          activeInteraction: null,
          floorName: 'Lobby & Plaza',
          completedInteractions: [],
          deskOpen: false,
          deskTab: 'tasks',
          activeToast: null,
          eodLines: [],
        }),

      resetSave: () => {
        clearBrowserSaves()
        void useGameStore.persist.clearStorage()
        set({
          step: 'landing',
          state: createInitialState(),
          pack: null,
          selectedOptionId: null,
          activeInteraction: null,
          floorName: 'Lobby & Plaza',
          completedInteractions: [],
          deskOpen: false,
          deskTab: 'tasks',
          activeToast: null,
          eodLines: [],
        })
      },

      submitSetup: (name) => {
        const state = setPlayer(get().state, name)
        set({ state, step: 'industry' })
      },

      chooseIndustry: (id) => {
        const seed = get().state.seed
        const pack = getPack(id, seed)
        const state = setIndustry(get().state, id)
        set({ pack, state, step: 'email', selectedOptionId: null })
      },

      continueFromEmail: () => set({ step: 'arrival' }),

      continueFromArrival: () => set({ step: 'interview_pl', selectedOptionId: null }),

      selectOption: (id) => set({ selectedOptionId: id }),

      confirmDecision: (decisionId, optionId) => {
        const {
          pack,
          state,
          selectedOptionId,
          step,
          completedInteractions,
          activeInteraction,
        } = get()
        const chosen = optionId ?? selectedOptionId
        if (!pack || !chosen) return
        const decision = decisionById(pack, decisionId)
        const option = decision.options.find((o) => o.id === chosen)
        if (!option) return
        const withDuration = {
          ...option,
          durationMinutes:
            option.durationMinutes ??
            decision.defaultDurationMinutes ??
            (step === 'work' ? 45 : 20),
        }
        let next =
          step === 'work'
            ? applyDecision(state, decisionId, withDuration)
            : applyDecision(state, decisionId, { ...withDuration, durationMinutes: 0 })

        if (step === 'interview_pl') {
          set({ state: next, step: 'interview_cpo', selectedOptionId: null })
          return
        }
        if (step === 'interview_cpo') {
          set({
            state: resolveHire(next),
            step: 'offer',
            selectedOptionId: null,
          })
          return
        }
        if (step === 'work') {
          const done = completedInteractions.includes(decisionId)
            ? completedInteractions
            : [...completedInteractions, decisionId]

          const linked =
            activeInteraction?.questStepId && activeInteraction.questId
              ? findQuestStep(pack, activeInteraction.questId, activeInteraction.questStepId)
              : findStepForDecision(pack, decisionId, next)

          if (linked?.quest && linked.step) {
            next = completeQuestStep(next, linked.quest, linked.step)
          }

          next = withInbox(next, pack)
          const { state: toasted, toast } = shiftToast(next)
          const speaker = activeInteraction?.label ?? 'Colleague'

          set({
            state: toasted,
            selectedOptionId: null,
            completedInteractions: done,
            deskOpen: false,
            activeToast: toast ?? get().activeToast,
            activeInteraction: {
              mode: 'flavour',
              label: speaker,
              body: decisionFollowUpBody(speaker, option.label, toasted, pack),
            },
          })
        }
      },

      continueAfterOffer: () => {
        const { state, pack } = get()
        if (state.hireResult === 'reject') {
          set({
            step: 'setup',
            state: createInitialState(Date.now() % 100000),
            pack: null,
            selectedOptionId: null,
            activeInteraction: null,
            completedInteractions: [],
            deskOpen: false,
          })
          return
        }
        let next: RunState = {
          ...state,
          clockMinutes: DAY_START_MINUTES,
          phase: 'work',
          clockPaused: true,
        }
        next = syncDayGear(next)
        next = withInbox(next, pack)
        set({
          step: 'morning',
          selectedOptionId: null,
          activeInteraction: null,
          state: next,
          deskOpen: false,
        })
      },

      continueMorning: () => {
        let state = syncDayGear(get().state)
        state = setClockPaused(state, false)
        set({
          step: 'work',
          state: withInbox(state, get().pack),
        })
        get().syncPause()
      },

      finishWorkDay: () => {
        const before = get().state
        const lines = eodSummary(before)
        const next = endDay(before)
        set({
          state: setClockPaused(next, true),
          step: 'eod',
          activeInteraction: null,
          deskOpen: false,
          eodLines: lines,
        })
      },

      continueFromEod: () => {
        const { state, pack } = get()
        if (shouldDebriefAfterEod(state)) {
          set({ step: 'debrief', state: setClockPaused(state, true) })
          return
        }
        let next = syncDayGear(state)
        next = withInbox(next, pack)
        next = setClockPaused(next, true)
        set({
          step: 'morning',
          state: next,
          completedInteractions: [],
          deskOpen: false,
          activeInteraction: null,
        })
      },

      openDebrief: () => set({ step: 'debrief' }),

      openDesk: (tab = 'tasks', opts) => {
        const state = get().state
        if (opts?.remote && !canOpenDeskRemotely(state)) {
          set({
            activeInteraction: {
              mode: 'flavour',
              label: 'Desk locked',
              body: 'Walk to your desk on Floor 2 — IT has not issued a laptop or company phone yet. Remote access unlocks on days 2–3.',
            },
            state: setClockPaused(state, true),
          })
          return
        }
        set({
          deskOpen: true,
          deskTab: tab,
          state: setClockPaused(get().state, true),
        })
      },

      closeDesk: () => {
        set({ deskOpen: false })
        get().syncPause()
      },

      setDeskTab: (tab) => set({ deskTab: tab }),

      useInventory: (slotIndex) => {
        const { state, deskOpen } = get()
        const result = useInventorySlot(state, slotIndex)
        if (!result.used) return
        if (result.opensDesk) {
          get().openDesk(deskOpen ? get().deskTab : 'tasks', { remote: true })
          return
        }
        const { state: toasted, toast } = shiftToast(result.state)
        set({
          state: toasted,
          activeToast: toast ?? get().activeToast,
        })
      },

      openInteraction: (interaction) => {
        set({
          activeInteraction: {
            mode: 'decision',
            decisionId: interaction.decisionId,
            sceneId: interaction.sceneId,
            label: interaction.label,
            questStepId: interaction.questStepId,
            questId: interaction.questId,
          },
          selectedOptionId: null,
          deskOpen: false,
          state: setClockPaused(get().state, true),
        })
      },

      openFlavour: (interaction) => {
        set({
          activeInteraction: {
            mode: 'flavour',
            label: interaction.label,
            sceneId: interaction.sceneId,
            body: interaction.body,
          },
          selectedOptionId: null,
          state: setClockPaused(get().state, true),
        })
      },

      interactSpot: (spot) => {
        const { state, pack } = get()

        if (pack) {
          const visit = findAvailableVisit(pack, state, spot.id)
          if (visit) {
            let next = completeQuestStep(state, visit.quest, visit.step)
            next = withInbox(next, pack)
            const { state: toasted, toast } = shiftToast(next)
            const sceneId = visit.step.sceneId ?? spot.sceneId
            const sceneBody = sceneId
              ? pack.scenes.find((s) => s.id === sceneId)?.body
              : undefined
            set({
              state: setClockPaused(appendLog(toasted, `Visited: ${spot.label}`), true),
              activeInteraction: {
                mode: 'flavour',
                label: spot.label,
                sceneId,
                body: sceneBody
                  ? `${sceneBody}\n\n${nextStepDirection(toasted, pack)}`
                  : `${visit.step.label}. ${nextStepDirection(toasted, pack)}`,
              },
              activeToast: toast ?? get().activeToast,
              selectedOptionId: null,
              deskOpen: false,
            })
            return
          }
        }

        if (spot.id === 'desk_player' || spot.kind === 'desk') {
          get().openDesk('tasks')
          return
        }

        if (spot.id === 'npc_reception') {
          set({
            state: advanceClock(appendLog(state, 'Spoke to: Reception'), 10),
            activeInteraction: {
              mode: 'flavour',
              label: spot.label,
              sceneId: 'flavour_reception',
              body: receptionDirection(state, pack),
            },
            selectedOptionId: null,
          })
          get().syncPause()
          return
        }

        if (spot.kind === 'npc' && pack) {
          const linked = findAvailableTalkForSpot(pack, state, spot)
          if (linked?.step.decisionId) {
            get().openInteraction({
              decisionId: linked.step.decisionId,
              sceneId: linked.step.sceneId ?? spot.sceneId,
              label: spot.label,
              questStepId: linked.step.id,
              questId: linked.quest.id,
            })
            return
          }
          const questNpc = Boolean(spot.npcId)
          if (questNpc) {
            const name = spot.label.split('·')[0]?.trim() ?? 'They'
            get().openFlavour({
              label: spot.label,
              body: `${name} is busy right now. ${nextStepDirection(state, pack)}`,
            })
            return
          }
        }

        if (spot.kind === 'npc' && spot.ambientLines?.length) {
          const line =
            spot.ambientLines[Math.floor(Math.random() * spot.ambientLines.length)] ??
            spot.ambientLines[0]
          set({
            state: setClockPaused(
              advanceClock(appendLog(state, `Spoke to: ${spot.label}`), 5),
              true,
            ),
            activeInteraction: {
              mode: 'flavour',
              label: spot.label,
              body: line,
            },
            selectedOptionId: null,
          })
          return
        }

        if (spot.kind === 'npc') {
          const name = spot.label.split('·')[0]?.trim() || 'They'
          set({
            state: setClockPaused(
              advanceClock(appendLog(state, `Spoke to: ${spot.label}`), 5),
              true,
            ),
            activeInteraction: {
              mode: 'flavour',
              label: spot.label,
              body: `${name} looks up briefly. "Hey — good luck with the day. I am buried, but shout if you need a pointer."`,
            },
            selectedOptionId: null,
          })
          return
        }

        if (spot.id === 'kitchen') {
          const taken = Boolean(state.flags.snack_taken)
          if (!taken) {
            const picked = applyEffects(state, [
              { op: 'flag', key: 'snack_taken', value: true },
              { op: 'item', id: 'snack', qty: 1 },
            ])
            set({
              state: setClockPaused(
                advanceClock(
                  appendLog(picked, 'Picked up a kitchen snack (Inventory — use when you need energy)'),
                  15,
                ),
                true,
              ),
              activeInteraction: {
                mode: 'flavour',
                label: spot.label,
                sceneId: 'flavour_kitchen_snack',
                body: 'You pocket a snack for later. Open Inventory on the right and tap it when your energy dips.',
              },
              selectedOptionId: null,
            })
            return
          }
          set({
            state: setClockPaused(advanceClock(state, 5), true),
            activeInteraction: {
              mode: 'flavour',
              label: spot.label,
              sceneId: 'flavour_kitchen_empty',
            },
            selectedOptionId: null,
          })
          return
        }

        if (spot.sceneId) {
          set({
            state: setClockPaused(
              advanceClock(appendLog(state, `Visited: ${spot.label}`), 20),
              true,
            ),
            activeInteraction: {
              mode: 'flavour',
              label: spot.label,
              sceneId: spot.sceneId,
            },
            selectedOptionId: null,
          })
          return
        }

        set({ state: appendLog(state, `Visited: ${spot.label}`) })
      },

      closeInteraction: () => {
        set({ activeInteraction: null, selectedOptionId: null })
        get().syncPause()
      },

      setFloorName: (name) => set({ floorName: name }),

      noteFlavour: (label) => {
        set({ state: appendLog(get().state, `Visited: ${label}`) })
      },

      tick: (realSeconds) => {
        const { step, state, pack, deskOpen, activeInteraction } = get()
        if (step !== 'work' || deskOpen || activeInteraction) return
        let next = tickClock(state, realSeconds)
        next = withInbox(next, pack)
        // Skip the store write (and persist) entirely when nothing moved,
        // e.g. while paused or once the clock is clamped at end of day.
        if (next === state) return
        if (isDayComplete(next) && !isDayComplete(state)) {
          set({ state: next })
          get().finishWorkDay()
          return
        }
        set({ state: next })
      },

      syncInbox: () => {
        set({ state: withInbox(get().state, get().pack) })
      },

      completeDeskStep: (questId, stepId, replyOptionId) => {
        const { pack, state } = get()
        if (!pack) return
        const { quest, step } = findQuestStep(pack, questId, stepId)
        if (!quest || !step) return

        // talk_npc / visit must be done in the office (walk up + E), not from the laptop.
        if (step.kind === 'talk_npc' || step.kind === 'visit') {
          get().closeDesk()
          return
        }

        if (step.kind === 'desk_decision' && step.decisionId) {
          get().openInteraction({
            decisionId: step.decisionId,
            label: step.label,
            questStepId: step.id,
            questId: quest.id,
          })
          return
        }

        let next = state

        if (step.kind === 'read_email' && step.refId) {
          next = markEmailRead(next, step.refId)
        }
        if (step.kind === 'research' && step.refId) {
          next = markResearchRead(next, step.refId)
        }
        if (step.kind === 'reply_slack' && step.refId) {
          next = markSlackRead(next, step.refId)
          if (replyOptionId) {
            const thread = pack.slackThreads?.find((t) => t.id === step.refId)
            const opt = thread?.replyOptions?.find((o) => o.id === replyOptionId)
            if (opt) {
              next = applyEffects(next, opt.effectsImmediate ?? [])
              next = {
                ...next,
                xp: next.xp + (opt.xp ?? 0),
              }
              next = markSlackReplied(next, step.refId, replyOptionId)
            }
          }
        }
        if (step.kind === 'send_email' && step.refId && replyOptionId) {
          const mail = pack.emails?.find((e) => e.id === step.refId)
          const opt = mail?.replyOptions?.find((o) => o.id === replyOptionId)
          if (opt) {
            next = applyEffects(next, opt.effectsImmediate ?? [])
            next = {
              ...next,
              xp: next.xp + (opt.xp ?? 0),
            }
            next = markEmailReplied(next, step.refId, replyOptionId)
          }
        }
        if (step.kind === 'read_email' && step.refId && replyOptionId) {
          const mail = pack.emails?.find((e) => e.id === step.refId)
          const opt = mail?.replyOptions?.find((o) => o.id === replyOptionId)
          if (opt) {
            next = applyEffects(next, opt.effectsImmediate ?? [])
            next = {
              ...next,
              xp: next.xp + (opt.xp ?? 0),
            }
            next = markEmailReplied(next, step.refId, replyOptionId)
          }
        }

        next = completeQuestStep(next, quest, step)
        next = withInbox(next, pack)
        const { state: toasted, toast } = shiftToast(next)
        set({
          state: toasted,
          activeToast: toast ?? get().activeToast,
        })
      },

      consumeToast: () => {
        const { state, activeToast } = get()
        if (!activeToast && state.pendingToasts.length) {
          const { state: toasted, toast } = shiftToast(state)
          set({ state: toasted, activeToast: toast })
          return
        }
        if (state.pendingToasts.length) {
          const { state: toasted, toast } = shiftToast(state)
          set({ state: toasted, activeToast: toast })
        } else {
          set({ activeToast: null })
        }
      },

      syncPause: () => {
        const { deskOpen, activeInteraction, step, state } = get()
        const shouldPause =
          step !== 'work' || deskOpen || Boolean(activeInteraction)
        if (state.clockPaused !== shouldPause) {
          set({ state: setClockPaused(state, shouldPause) })
        }
      },
    }),
    {
      name: SAVE_KEY,
      storage: createJSONStorage(() => safeLocalStorage),
      // The content pack is deliberately not persisted: it is large and fully
      // deterministic, so it is rebuilt from industryId + seed on rehydrate.
      partialize: (s) => ({
        step: s.step,
        state: s.state,
        completedInteractions: s.completedInteractions,
        floorName: s.floorName,
        deskTab: s.deskTab,
      }),
      merge: (persisted, current) => {
        const p = sanitisePersisted(persisted)
        const state = migrateState(p.state)
        return {
          ...current,
          ...p,
          state,
          pack: state.industryId ? getPack(state.industryId, state.seed) : null,
          deskOpen: false,
          activeToast: null,
          activeInteraction: null,
        }
      },
    },
  ),
)

export {
  industries,
  expansionTeasers,
  buildDebrief,
  isDayComplete,
  morningBriefLines,
  eodSummary,
  unreadCount,
  availableSteps,
}
