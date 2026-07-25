import { DAY_START_MINUTES, formatClock } from './clock'
import { applyEffects } from './effects'
import { unreadCount } from './inbox'
import { clamp } from './internal'
import { canOpenDeskRemotely } from './inventory'
import type { RunState, ScheduledConsequence } from './state'

/** Systems-first slice: debrief after this many completed work days. */
export const WORK_DAYS_BEFORE_DEBRIEF = 3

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
