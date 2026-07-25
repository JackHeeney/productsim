import { DAY_START_MINUTES } from './clock'
import type { RunState } from './state'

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

export function unreadCount(state: RunState): number {
  const mail = Object.values(state.emails).filter((e) => !e.read && !e.archived).length
  const slack = Object.values(state.slackThreads).filter((t) => !t.read).length
  return mail + slack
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
