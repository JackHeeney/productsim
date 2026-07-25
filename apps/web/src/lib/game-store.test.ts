import { beforeEach, describe, expect, it } from 'vitest'
import { getPack, type ContentPack } from '@productsim/content'
import {
  DAY_END_MINUTES,
  DAY_START_MINUTES,
  GAME_MINUTES_PER_REAL_SECOND,
  type RunState,
} from '@productsim/sim'
import { adoptLegacySave, SAVE_KEY, useGameStore } from './game-store'

function interviewScore(option: { interviewDelta?: Record<string, number> }): number {
  return Object.values(option.interviewDelta ?? {}).reduce((sum, v) => sum + v, 0)
}

/** Pick the interview answer with the highest score so the run always reaches an offer. */
function bestOptionId(pack: ContentPack, decisionId: string): string {
  const decision = pack.decisions.find((d) => d.id === decisionId)
  if (!decision) throw new Error(`Missing decision ${decisionId}`)
  return decision.options.reduce((best, o) =>
    interviewScore(o) > interviewScore(best) ? o : best,
  ).id
}

/** Drive the store from the landing screen to the first live workday. */
function reachWorkday() {
  const store = () => useGameStore.getState()
  store().startFresh()
  store().submitSetup('Test Player')
  store().chooseIndustry('IND-B2B')
  store().continueFromEmail()
  store().continueFromArrival()
  const pack = store().pack
  if (!pack) throw new Error('Pack missing after choosing industry')
  store().confirmDecision('dec_pl_start', bestOptionId(pack, 'dec_pl_start'))
  store().confirmDecision('dec_cpo_integrity', bestOptionId(pack, 'dec_cpo_integrity'))
  store().continueAfterOffer()
  store().continueMorning()
}

beforeEach(() => {
  window.localStorage.clear()
  useGameStore.getState().resetSave()
})

describe('game store happy path', () => {
  it('walks from landing to the first workday', () => {
    const store = () => useGameStore.getState()

    store().startFresh()
    expect(store().step).toBe('setup')

    store().submitSetup('Test Player')
    expect(store().step).toBe('industry')
    expect(store().state.player.name).toBe('Test Player')

    store().chooseIndustry('IND-B2B')
    expect(store().step).toBe('email')
    expect(store().pack?.companyName).toBe('Harborline')

    store().continueFromEmail()
    expect(store().step).toBe('arrival')

    store().continueFromArrival()
    expect(store().step).toBe('interview_pl')

    const pack = store().pack!
    store().confirmDecision('dec_pl_start', bestOptionId(pack, 'dec_pl_start'))
    expect(store().step).toBe('interview_cpo')

    store().confirmDecision('dec_cpo_integrity', bestOptionId(pack, 'dec_cpo_integrity'))
    expect(store().step).toBe('offer')
    expect(store().state.hireResult).toBe('offer')

    store().continueAfterOffer()
    expect(store().step).toBe('morning')
    expect(store().state.phase).toBe('work')
    expect(store().state.clockMinutes).toBe(DAY_START_MINUTES)

    store().continueMorning()
    expect(store().step).toBe('work')
    expect(store().state.clockPaused).toBe(false)
  })

  it('delivers due day-one inbox items on entering the office', () => {
    reachWorkday()
    const { state, pack } = useGameStore.getState()
    const dueEmails = (pack?.emails ?? []).filter(
      (e) => e.day === 0 && (e.arriveAtMinutes ?? DAY_START_MINUTES) <= state.clockMinutes,
    )
    for (const mail of dueEmails) {
      expect(state.emails[mail.id]).toBeDefined()
    }
  })
})

describe('workday clock', () => {
  it('advances the clock at the hybrid rate while working', () => {
    reachWorkday()
    const before = useGameStore.getState().state.clockMinutes
    useGameStore.getState().tick(10)
    const after = useGameStore.getState().state.clockMinutes
    expect(after).toBeCloseTo(before + 10 * GAME_MINUTES_PER_REAL_SECOND, 5)
  })

  it('does not advance while the desk is open', () => {
    reachWorkday()
    useGameStore.getState().openDesk('tasks')
    expect(useGameStore.getState().deskOpen).toBe(true)
    const before = useGameStore.getState().state.clockMinutes
    useGameStore.getState().tick(10)
    expect(useGameStore.getState().state.clockMinutes).toBe(before)
    useGameStore.getState().closeDesk()
    expect(useGameStore.getState().state.clockPaused).toBe(false)
  })

  it('does not advance outside the work step', () => {
    useGameStore.getState().startFresh()
    const before = useGameStore.getState().state.clockMinutes
    useGameStore.getState().tick(10)
    expect(useGameStore.getState().state.clockMinutes).toBe(before)
  })

  it('rolls through three days into the debrief', () => {
    reachWorkday()
    const store = () => useGameStore.getState()

    for (let day = 0; day < 3; day += 1) {
      expect(store().step).toBe('work')
      store().tick((DAY_END_MINUTES - DAY_START_MINUTES) / GAME_MINUTES_PER_REAL_SECOND + 1)
      expect(store().step).toBe('eod')
      expect(store().state.dayIndex).toBe(day + 1)
      store().continueFromEod()
      if (day < 2) {
        expect(store().step).toBe('morning')
        store().continueMorning()
      }
    }

    expect(store().step).toBe('debrief')
  })
})

function savedRunState(seed: number): RunState {
  return {
    seed,
    phase: 'work',
    player: { name: 'Saved Player', avatarId: 'avatar_01' },
    industryId: 'IND-B2B',
    dayIndex: 1,
    clockMinutes: 600,
    xp: 25,
    inventoryEvidence: ['ev_ticket_theme'],
  } as unknown as RunState
}

describe('save rehydration', () => {
  it('adopts a legacy v5 save (dropping the persisted pack) and rehydrates it', async () => {
    const seed = 7
    window.localStorage.setItem(
      'productsim.save.v5',
      JSON.stringify({
        state: {
          step: 'work',
          state: savedRunState(seed),
          pack: getPack('IND-B2B', seed),
          completedInteractions: [],
          floorName: 'Floor 2 — Product',
          deskTab: 'email',
        },
        version: 0,
      }),
    )

    // Simulate the real upgrade: a v5 save exists but no v6 slot yet
    // (resetSave in beforeEach persisted a fresh v6 entry).
    window.localStorage.removeItem(SAVE_KEY)
    adoptLegacySave()

    const adopted = window.localStorage.getItem(SAVE_KEY)
    expect(adopted).toBeTruthy()
    expect(JSON.parse(adopted!).state.pack).toBeUndefined()

    await useGameStore.persist.rehydrate()
    const store = useGameStore.getState()

    expect(store.step).toBe('work')
    expect(store.state.player.name).toBe('Saved Player')
    expect(store.state.clockMinutes).toBe(600)
    expect(store.state.dayIndex).toBe(1)
    expect(store.state.xp).toBeGreaterThanOrEqual(25)
    expect(store.state.inventorySlots).toHaveLength(12)
    expect(store.state.inventoryEvidence).toContain('ev_ticket_theme')
    // Collected evidence is rebuilt into the bag as a document.
    expect(
      store.state.inventorySlots.some((s) => s?.evidenceId === 'ev_ticket_theme'),
    ).toBe(true)
    expect(store.state.skills.discovery).toBeGreaterThan(0)
    expect(store.deskOpen).toBe(false)
    expect(store.activeInteraction).toBeNull()

    // The pack is rebuilt deterministically from industryId + seed.
    expect(store.pack?.companyName).toBe('Harborline')
    expect(store.pack?.industryId).toBe('IND-B2B')
  })

  it('rehydrates a v6 save and rebuilds the pack from industryId + seed', async () => {
    const seed = 11
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        state: {
          step: 'work',
          state: savedRunState(seed),
          completedInteractions: [],
          floorName: 'Floor 2 — Product',
          deskTab: 'tasks',
        },
        version: 0,
      }),
    )

    await useGameStore.persist.rehydrate()
    const store = useGameStore.getState()

    expect(store.step).toBe('work')
    expect(store.pack?.companyName).toBe('Harborline')
    expect(store.pack?.decisions.length).toBeGreaterThan(0)
  })

  it('does not write the content pack into localStorage', () => {
    reachWorkday()
    const raw = window.localStorage.getItem(SAVE_KEY)
    expect(raw).toBeTruthy()
    const persisted = JSON.parse(raw!)
    expect(persisted.state.pack).toBeUndefined()
    expect(persisted.state.state.player.name).toBe('Test Player')
  })

  it('recovers from a corrupt or malformed save instead of crashing', async () => {
    window.localStorage.setItem(SAVE_KEY, 'not valid json {{{')
    await useGameStore.persist.rehydrate()
    expect(useGameStore.getState().step).toBe('landing')

    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        state: {
          step: 'not_a_real_step',
          state: 'garbage',
          completedInteractions: [42],
          floorName: 9,
          deskTab: 'nonsense',
        },
        version: 0,
      }),
    )
    await useGameStore.persist.rehydrate()
    const store = useGameStore.getState()
    expect(store.step).toBe('landing')
    expect(store.state.clockMinutes).toBe(DAY_START_MINUTES)
    expect(store.completedInteractions).toEqual([])
    expect(store.deskTab).toBe('tasks')
    expect(store.pack).toBeNull()
  })
})
