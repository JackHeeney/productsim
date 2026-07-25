import { describe, expect, it } from 'vitest'
import {
  advanceClock,
  applyDecision,
  applyEffects,
  availableSteps,
  buildDebrief,
  canOpenDeskRemotely,
  completeQuestStep,
  createInitialState,
  DAY_END_MINUTES,
  deliverDueInbox,
  endDay,
  formatClockWithSeconds,
  GAME_MINUTES_PER_REAL_SECOND,
  hasInventoryItem,
  setClockPaused,
  shouldDebriefAfterEod,
  syncDayGear,
  tickClock,
  useInventorySlot,
  WORK_DAYS_BEFORE_DEBRIEF,
  type QuestInput,
} from './index'

const sampleQuest: QuestInput = {
  id: 'q_test',
  title: 'Test quest',
  day: 0,
  steps: [
    {
      id: 's1',
      kind: 'read_email',
      label: 'Read mail',
      refId: 'mail_a',
      durationMinutes: 10,
      xp: 6,
      effects: [{ op: 'evidence', id: 'ev_a' }],
    },
    {
      id: 's2',
      kind: 'research',
      label: 'Research',
      refId: 'doc_a',
      requires: ['s1'],
      durationMinutes: 12,
      xp: 8,
    },
  ],
}

describe('sim engine', () => {
  it('applies immediate effects and schedules delayed consequences', () => {
    let state = createInitialState(7)
    state = applyDecision(state, 'd_test', {
      id: 'opt_evidence',
      label: 'Gather evidence first',
      tags: ['sought_evidence'],
      effectsImmediate: [
        { op: 'trust', npc: 'npc_pl', delta: 2 },
        { op: 'skill', skill: 'discovery', delta: 3 },
        { op: 'evidence', id: 'ev_tickets' },
      ],
      schedule: [
        {
          id: 'c1',
          delayDays: 0,
          effects: [{ op: 'kpi', key: 'ticketVolume', delta: -10 }],
          revealText: 'Ticket volume eases after your discovery focus.',
        },
      ],
    })

    expect(state.npcs.npc_pl.trust).toBe(52)
    expect(state.skills.discovery).toBe(13)
    expect(state.inventoryEvidence).toContain('ev_tickets')
    expect(state.scheduled).toHaveLength(1)
    expect(state.clockMinutes).toBeGreaterThan(9 * 60)
    expect(state.xp).toBeGreaterThan(0)

    state = endDay(state)
    expect(state.kpis.ticketVolume).toBe(170)
    expect(state.pendingReveals[0]).toMatch(/Ticket volume/)
    expect(state.dayIndex).toBe(1)
    expect(state.clockMinutes).toBe(9 * 60)

    const debrief = buildDebrief(state)
    expect(debrief.optimisedFor).toContain('sought_evidence')
    expect(debrief.stories[0]).toMatch(/clarity/)
  })

  it('is deterministic for the same seed and actions', () => {
    const run = () => {
      let s = createInitialState(99)
      s = applyDecision(s, 'd', {
        id: 'a',
        label: 'A',
        effectsImmediate: [{ op: 'energy', delta: -5 }],
      })
      return endDay(s)
    }
    expect(run().energy).toBe(run().energy)
  })

  it('ticks hybrid clock and pauses when asked', () => {
    let state = createInitialState(1)
    state = { ...state, phase: 'work' }
    state = tickClock(state, 10)
    expect(state.clockMinutes).toBeCloseTo(9 * 60 + 10 * GAME_MINUTES_PER_REAL_SECOND, 5)
    expect(formatClockWithSeconds(state.clockMinutes)).toMatch(/^\d{2}:\d{2}:\d{2}$/)

    state = setClockPaused(state, true)
    const pausedAt = state.clockMinutes
    state = tickClock(state, 30)
    expect(state.clockMinutes).toBe(pausedAt)
  })

  it('gates quest steps and awards micro-rewards', () => {
    let state = createInitialState(3)
    state = { ...state, phase: 'work' }
    expect(availableSteps(state, [sampleQuest])).toHaveLength(1)

    state = completeQuestStep(state, sampleQuest, sampleQuest.steps[0]!)
    expect(state.completedSteps).toContain('s1')
    expect(state.inventoryEvidence).toContain('ev_a')
    expect(state.pendingToasts.length).toBeGreaterThan(0)
    expect(availableSteps(state, [sampleQuest])[0]?.id).toBe('s2')

    // Cannot skip ahead
    const blocked = completeQuestStep(state, sampleQuest, sampleQuest.steps[1]!)
    expect(blocked.completedSteps).toContain('s2')
  })

  it('gates desk ticket steps behind focus flags and unlocks research', () => {
    const ticketQuest: QuestInput = {
      id: 'q_tickets',
      title: 'Tickets',
      day: 0,
      steps: [
        {
          id: 'talk',
          kind: 'talk_npc',
          label: 'Talk',
          npcId: 'npc_pl',
          decisionId: 'dec_mon_focus',
        },
        {
          id: 'tickets',
          kind: 'research',
          label: 'Tickets',
          refId: 'research_support_tickets',
          requires: ['talk'],
          requiresFlags: ['focus_tickets'],
          effects: [{ op: 'flag', key: 'morning_focus_done', value: true }],
        },
        {
          id: 'priya',
          kind: 'talk_npc',
          label: 'Priya',
          npcId: 'npc_eng',
          requires: ['talk'],
          requiresFlags: ['morning_focus_done'],
        },
      ],
    }

    let state = createInitialState(11)
    state = { ...state, phase: 'work', completedSteps: ['talk'] }
    expect(availableSteps(state, [ticketQuest])).toHaveLength(0)

    state = {
      ...state,
      flags: { ...state.flags, focus_tickets: true },
    }
    expect(availableSteps(state, [ticketQuest])[0]?.id).toBe('tickets')

    state = deliverDueInbox(
      state,
      [],
      [],
      [
        {
          id: 'research_support_tickets',
          day: 0,
          title: 'Tickets',
          unlockFlag: 'focus_tickets',
        },
        { id: 'research_other', day: 0, title: 'Other', unlockFlag: 'focus_sales' },
      ],
    )
    expect(state.researchDocs.research_support_tickets).toBeTruthy()
    expect(state.researchDocs.research_other).toBeFalsy()

    state = completeQuestStep(state, ticketQuest, ticketQuest.steps[1]!)
    expect(state.flags.morning_focus_done).toBe(true)
    expect(availableSteps(state, [ticketQuest])[0]?.id).toBe('priya')
  })

  it('delivers inbox by day and clock', () => {
    let state = createInitialState(2)
    state = { ...state, phase: 'work', clockMinutes: 9 * 60 }
    state = deliverDueInbox(
      state,
      [{ id: 'mail_a', day: 0, arriveAtMinutes: 540, from: 'a', subject: 's', body: 'b' }],
      [{ id: 'slack_a', day: 0, arriveAtMinutes: 600, channel: '#x', title: 't' }],
      [{ id: 'doc_a', day: 0, title: 'Doc' }],
    )
    expect(state.emails.mail_a).toBeTruthy()
    expect(state.researchDocs.doc_a).toBeTruthy()
    expect(state.slackThreads.slack_a).toBeFalsy()

    state = advanceClock(state, 70)
    state = deliverDueInbox(
      state,
      [{ id: 'mail_a', day: 0, arriveAtMinutes: 540, from: 'a', subject: 's', body: 'b' }],
      [{ id: 'slack_a', day: 0, arriveAtMinutes: 600, channel: '#x', title: 't' }],
      [{ id: 'doc_a', day: 0, title: 'Doc' }],
    )
    expect(state.slackThreads.slack_a).toBeTruthy()
  })

  it('returns the same state reference when nothing changes on the clock hot path', () => {
    let state = createInitialState(4)
    state = { ...state, phase: 'work' as const }

    // No time to add, or clock already clamped at end of day.
    expect(advanceClock(state, 0)).toBe(state)
    const atEnd = { ...state, clockMinutes: DAY_END_MINUTES }
    expect(advanceClock(atEnd, 5)).toBe(atEnd)
    const paused = setClockPaused(state, true)
    expect(tickClock(paused, 10)).toBe(paused)

    // Inbox delivery with nothing due keeps the reference stable.
    const inputs = {
      emails: [{ id: 'mail_late', day: 2, from: 'a', subject: 's', body: 'b' }],
      slack: [{ id: 'slack_late', day: 0, arriveAtMinutes: 900, channel: '#x', title: 't' }],
      research: [{ id: 'doc_late', day: 1, title: 'Doc' }],
    }
    expect(deliverDueInbox(state, inputs.emails, inputs.slack, inputs.research)).toBe(state)
    expect(deliverDueInbox(state, [], [], [])).toBe(state)

    // Once everything due has been delivered, repeat calls are stable too.
    const due = deliverDueInbox(
      state,
      [{ id: 'mail_now', day: 0, from: 'a', subject: 's', body: 'b' }],
      [],
      [{ id: 'doc_now', day: 0, title: 'Doc' }],
    )
    expect(due).not.toBe(state)
    expect(
      deliverDueInbox(
        due,
        [{ id: 'mail_now', day: 0, from: 'a', subject: 's', body: 'b' }],
        [],
        [{ id: 'doc_now', day: 0, title: 'Doc' }],
      ),
    ).toBe(due)
  })

  it('rolls days and debriefs after WORK_DAYS_BEFORE_DEBRIEF', () => {
    let state = createInitialState(5)
    for (let i = 0; i < WORK_DAYS_BEFORE_DEBRIEF; i++) {
      state = endDay(state)
    }
    expect(state.dayIndex).toBe(WORK_DAYS_BEFORE_DEBRIEF)
    expect(shouldDebriefAfterEod(state)).toBe(true)
  })

  it('gates remote desk until laptop/phone unlock and fills inventory slots', () => {
    let state = createInitialState(11)
    state = syncDayGear(state)
    expect(hasInventoryItem(state, 'sticky_notes')).toBe(true)
    expect(canOpenDeskRemotely(state)).toBe(false)

    state = endDay(state) // day 2
    state = syncDayGear(state)
    expect(hasInventoryItem(state, 'laptop')).toBe(true)
    expect(canOpenDeskRemotely(state)).toBe(true)

    state = endDay(state) // day 3
    state = syncDayGear(state)
    expect(hasInventoryItem(state, 'phone')).toBe(true)

    state = applyEffects(state, [
      { op: 'evidence', id: 'ev_demo' },
      { op: 'item', id: 'snack', qty: 2 },
    ])
    expect(state.inventoryEvidence).toContain('ev_demo')
    expect(state.inventorySlots.some((s) => s?.itemId === 'document' && s.evidenceId === 'ev_demo')).toBe(
      true,
    )
    expect(state.inventorySlots.some((s) => s?.itemId === 'snack' && s.qty === 2)).toBe(true)

    const snackIndex = state.inventorySlots.findIndex((s) => s?.itemId === 'snack')
    const before = state.energy
    const used = useInventorySlot(state, snackIndex)
    expect(used.state.energy).toBe(Math.min(100, before + 8))
    expect(used.state.inventorySlots[snackIndex]?.qty).toBe(1)
  })
})
