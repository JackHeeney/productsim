import { applyEffects } from './effects'
import { pushToast, type MicroReward, type RunState } from './state'

export type InventoryItemId =
  | 'laptop'
  | 'phone'
  | 'sticky_notes'
  | 'snack'
  | 'drink'
  | 'document'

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
