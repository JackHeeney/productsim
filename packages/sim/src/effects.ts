import { clamp } from './internal'
import { addInventoryItem, emptyInventory, type InventoryItemId } from './inventory'
import type { RunState } from './state'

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

function evidenceLabel(id: string): string {
  return id
    .replace(/^ev_/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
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
