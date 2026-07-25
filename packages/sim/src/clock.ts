import { clamp } from './internal'
import type { RunState } from './state'

/** Minutes from midnight. Workday runs 09:00–18:00 by default. */
export const DAY_START_MINUTES = 9 * 60
export const DAY_END_MINUTES = 18 * 60
/** 540 game minutes / 480 real seconds ≈ 1.125 */
export const GAME_MINUTES_PER_REAL_SECOND = 1.125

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
