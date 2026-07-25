import {
  addInventoryItem,
  createInitialState,
  DAY_START_MINUTES,
  emptyInventory,
  INVENTORY_CAPACITY,
  syncDayGear,
  type IndustryId,
  type RunState,
} from '@productsim/sim'
import type { StateStorage } from 'zustand/middleware'
import type { DeskTab, GameStore, Step } from './game-types'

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

export function migrateState(raw: RunState | null | undefined): RunState {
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
  'reception',
  'interview_pl',
  'interview_cpo',
  'offer',
  'morning',
  'work',
  'eod',
  'debrief',
]

/** Map retired / reordered step ids from older saves. */
export function migrateStep(raw: unknown): Step | undefined {
  if (typeof raw !== 'string') return undefined
  // Street commute cutscene removed — resume at HQ walk-in.
  if (raw === 'travel') return 'arrival'
  if ((STEP_VALUES as readonly string[]).includes(raw)) return raw as Step
  return undefined
}

const DESK_TAB_VALUES: readonly DeskTab[] = ['tasks', 'email', 'slack', 'research']

/**
 * Structural check on persisted data before it is merged into the store.
 * Anything malformed is dropped so a corrupt save degrades to a fresh field
 * instead of crashing the game.
 */
export function sanitisePersisted(persisted: unknown): Partial<GameStore> {
  if (!persisted || typeof persisted !== 'object') return {}
  const p = persisted as Record<string, unknown>
  const out: Partial<GameStore> = {}
  const step = migrateStep(p.step)
  if (step) out.step = step
  if (p.state && typeof p.state === 'object' && !Array.isArray(p.state)) {
    out.state = p.state as RunState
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
export const safeLocalStorage: StateStorage = {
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

export function clearBrowserSaves() {
  if (typeof window === 'undefined') return
  for (const key of LEGACY_SAVE_KEYS) {
    safeLocalStorage.removeItem(key)
  }
}
