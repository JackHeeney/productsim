'use client'

import { expansionTeasers, getPack, industries } from '@productsim/content'
import {
  advanceClock,
  applyDecision,
  applyEffects,
  availableSteps,
  buildDebrief,
  canOpenDeskRemotely,
  completeQuestStep,
  createInitialState,
  DAY_START_MINUTES,
  eodSummary,
  endDay,
  isDayComplete,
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
  type RunState,
} from '@productsim/sim'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { GameStore, Step } from './game-types'
import { dialogueSpeaker } from '@/game/office/floors'
import {
  appendLog,
  decisionById,
  decisionFollowUpBody,
  findAvailableTalkForSpot,
  findAvailableVisit,
  findQuestStep,
  findStepForDecision,
  nextStepDirection,
  receptionDirection,
  withInbox,
} from './quest-helpers'
import {
  adoptLegacySave,
  clearBrowserSaves,
  migrateState,
  safeLocalStorage,
  sanitisePersisted,
  SAVE_KEY,
} from './save'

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
          deskOpen: false,
          deskTab: 'tasks',
          activeToast: null,
          eodLines: [],
        })
      },

      submitSetup: (name) => {
        const trimmed = name.trim()
        if (!trimmed) return
        const state = setPlayer(get().state, trimmed)
        set({ state, step: 'industry' })
      },

      chooseIndustry: (id) => {
        const seed = get().state.seed
        const pack = getPack(id, seed)
        const state = setIndustry(get().state, id)
        // Email first — then walk into HQ for the interview.
        set({ pack, state, step: 'email', selectedOptionId: null })
      },

      continueFromEmail: () => set({ step: 'arrival' }),

      continueFromArrival: () => set({ step: 'reception', selectedOptionId: null }),

      continueFromReception: () => set({ step: 'interview_pl', selectedOptionId: null }),

      selectOption: (id) => set({ selectedOptionId: id }),

      confirmDecision: (decisionId, optionId) => {
        const { pack, state, selectedOptionId, step, activeInteraction } = get()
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
          deskOpen: false,
          activeInteraction: null,
        })
      },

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

        if (spot.id === 'door_exit') {
          get().finishWorkDay()
          return
        }

        if (spot.id === 'npc_reception') {
          const speaker = dialogueSpeaker(spot)
          set({
            state: advanceClock(appendLog(state, `Spoke to: ${speaker}`), 10),
            activeInteraction: {
              mode: 'flavour',
              label: speaker,
              sceneId: 'flavour_reception',
              body: receptionDirection(state, pack),
            },
            selectedOptionId: null,
          })
          get().syncPause()
          return
        }

        if (spot.kind === 'npc' && pack) {
          const speaker = dialogueSpeaker(spot)
          const linked = findAvailableTalkForSpot(pack, state, spot)
          if (linked?.step.decisionId) {
            get().openInteraction({
              decisionId: linked.step.decisionId,
              sceneId: linked.step.sceneId ?? spot.sceneId,
              label: speaker,
              questStepId: linked.step.id,
              questId: linked.quest.id,
            })
            return
          }
          const questNpc = Boolean(spot.npcId)
          if (questNpc) {
            const name = spot.name ?? speaker.split('·')[0]?.trim() ?? 'They'
            get().openFlavour({
              label: speaker,
              body: `${name} is busy right now. ${nextStepDirection(state, pack)}`,
            })
            return
          }
        }

        if (spot.kind === 'npc' && spot.ambientLines?.length) {
          const speaker = dialogueSpeaker(spot)
          const line =
            spot.ambientLines[Math.floor(Math.random() * spot.ambientLines.length)] ??
            spot.ambientLines[0]
          set({
            state: setClockPaused(
              advanceClock(appendLog(state, `Spoke to: ${speaker}`), 5),
              true,
            ),
            activeInteraction: {
              mode: 'flavour',
              label: speaker,
              body: line,
            },
            selectedOptionId: null,
          })
          return
        }

        if (spot.kind === 'npc') {
          const speaker = dialogueSpeaker(spot)
          const name = spot.name ?? speaker.split('·')[0]?.trim() ?? 'They'
          set({
            state: setClockPaused(
              advanceClock(appendLog(state, `Spoke to: ${speaker}`), 5),
              true,
            ),
            activeInteraction: {
              mode: 'flavour',
              label: speaker,
              body: `${name} looks up briefly. "Hey — good luck with the day. I am buried, but shout if you need a pointer."`,
            },
            selectedOptionId: null,
          })
          return
        }

        if (spot.kind === 'note') {
          set({
            state: setClockPaused(advanceClock(appendLog(state, `Read: ${spot.label}`), 2), true),
            activeInteraction: {
              mode: 'flavour',
              label: spot.label,
              sceneId: spot.sceneId,
            },
            selectedOptionId: null,
          })
          return
        }

        if (spot.id === 'coffee_machine') {
          const brewed = Boolean(state.flags.coffee_taken)
          if (!brewed) {
            const withCoffee = applyEffects(state, [
              { op: 'flag', key: 'coffee_taken', value: true },
              { op: 'item', id: 'drink', qty: 1 },
            ])
            set({
              state: setClockPaused(
                advanceClock(
                  appendLog(withCoffee, 'Brewed an office coffee (Inventory — use when energy dips)'),
                  5,
                ),
                true,
              ),
              activeInteraction: {
                mode: 'flavour',
                label: spot.label,
                sceneId: 'flavour_coffee',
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
              sceneId: 'flavour_coffee_again',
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

        // Apply a chosen reply's effects and XP, shared by Slack and email.
        const applyReply = (
          s: RunState,
          opt: { effectsImmediate?: Parameters<typeof applyEffects>[1]; xp?: number },
        ): RunState => {
          const applied = applyEffects(s, opt.effectsImmediate ?? [])
          return { ...applied, xp: applied.xp + (opt.xp ?? 0) }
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
              next = applyReply(next, opt)
              next = markSlackReplied(next, step.refId, replyOptionId)
            }
          }
        }
        if (
          (step.kind === 'send_email' || step.kind === 'read_email') &&
          step.refId &&
          replyOptionId
        ) {
          const mail = pack.emails?.find((e) => e.id === step.refId)
          const opt = mail?.replyOptions?.find((o) => o.id === replyOptionId)
          if (opt) {
            next = applyReply(next, opt)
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
        floorName: s.floorName,
        deskTab: s.deskTab,
      }),
      merge: (persisted, current) => {
        const p = sanitisePersisted(persisted)
        const state = migrateState(p.state)
        const pack = state.industryId ? getPack(state.industryId, state.seed) : null
        // Onboarding steps that need a pack/industry bounce home if corrupt.
        const needsPack: Step[] = ['email', 'arrival', 'reception']
        let step = p.step ?? current.step
        if (needsPack.includes(step as Step) && (!state.industryId || !pack)) {
          step = state.player?.name ? 'industry' : 'setup'
        }
        return {
          ...current,
          ...p,
          step,
          state,
          pack,
          deskOpen: false,
          activeToast: null,
          activeInteraction: null,
        }
      },
    },
  ),
)

// Re-export shims so existing import sites keep working after the split.
export { adoptLegacySave, SAVE_KEY } from './save'
export { nextStepDirection, receptionDirection } from './quest-helpers'
export type { ActiveInteraction, DeskTab, Step } from './game-types'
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
