'use client'

import { memo, useMemo } from 'react'
import {
  DAY_END_MINUTES,
  DAY_START_MINUTES,
  dayProgress,
  formatClockWithSeconds,
  unreadCount,
  availableSteps,
  canOpenDeskRemotely,
  INVENTORY_CAPACITY,
  INVENTORY_CATALOG,
  emptyInventory,
  type InventorySlot,
  type RunState,
} from '@productsim/sim'
import type { ContentPack } from '@productsim/content'
import { nextStepDirection } from '@/lib/game-store'
import { PixelIcon } from '@/components/ui/PixelChrome'
import { inventoryIcon, ui } from '@/lib/uiAssets'

type Props = {
  state: RunState
  companyName: string
  pack: ContentPack | null
  onOpenDesk: () => void
  onUseInventory: (slotIndex: number) => void
}

function Meter({
  label,
  value,
  max = 100,
  color,
}: {
  label: string
  value: number
  max?: number
  color: string
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="uppercase tracking-wide text-slate-400">{label}</span>
        <span className="tabular-nums text-slate-200">{Math.round(value)}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-sm bg-slate-800">
        <div
          className="h-full rounded-sm transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

function xpLevel(xp: number) {
  const level = Math.floor(xp / 100) + 1
  const into = xp % 100
  return { level, into, max: 100 }
}

function slotAccent(itemId: InventorySlot['itemId']): string {
  switch (itemId) {
    case 'laptop':
      return 'border-teal-500/50 bg-teal-500/15 text-teal-100'
    case 'phone':
      return 'border-sky-500/50 bg-sky-500/15 text-sky-100'
    case 'sticky_notes':
      return 'border-amber-400/40 bg-amber-500/10 text-amber-100'
    case 'snack':
      return 'border-orange-400/40 bg-orange-500/10 text-orange-100'
    case 'drink':
      return 'border-stone-400/40 bg-stone-500/10 text-stone-100'
    case 'document':
      return 'border-violet-400/40 bg-violet-500/10 text-violet-100'
    default:
      return 'border-slate-600 bg-slate-900 text-slate-300'
  }
}

function InventoryGrid({
  state,
  onUseInventory,
}: {
  state: RunState
  onUseInventory: (slotIndex: number) => void
}) {
  const slots = state.inventorySlots?.length
    ? state.inventorySlots
    : emptyInventory()
  const filled = slots.filter(Boolean).length

  return (
    <div className="rounded border border-slate-700 bg-slate-950/40 p-2">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <p className="text-[10px] uppercase tracking-wide text-slate-500">Inventory</p>
        <p className="tabular-nums text-[10px] text-slate-500">
          {filled}/{INVENTORY_CAPACITY}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {Array.from({ length: INVENTORY_CAPACITY }, (_, i) => {
          const slot = slots[i] ?? null
          if (!slot) {
            return (
              <div
                key={`empty-${i}`}
                className="aspect-square rounded-sm border border-dashed border-slate-700/80 bg-slate-950/30"
                aria-label="Empty slot"
              />
            )
          }
          const def = INVENTORY_CATALOG[slot.itemId]
          const title = slot.label ?? def.name
          const tip =
            def.opensDesk
              ? `${title} — click to open desk`
              : def.energyOnUse
                ? `${title} — click to use (+${def.energyOnUse} energy)`
                : title
          return (
            <button
              key={`${slot.itemId}-${slot.evidenceId ?? i}`}
              type="button"
              title={tip}
              onClick={() => onUseInventory(i)}
              className={`relative aspect-square rounded-sm border text-[9px] font-semibold leading-tight tracking-wide transition hover:brightness-125 ${slotAccent(slot.itemId)}`}
            >
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-0.5 text-center">
                <PixelIcon src={inventoryIcon(slot.itemId)} size={20} />
                <span className="sr-only">{def.short}</span>
              </span>
              {slot.qty > 1 && (
                <span className="absolute bottom-0 right-0 rounded-tl bg-slate-950/80 px-0.5 text-[8px] tabular-nums text-slate-200">
                  {slot.qty}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className="mt-1.5 text-[9px] leading-snug text-slate-500">
        {canOpenDeskRemotely(state)
          ? 'Laptop / phone open desk from anywhere.'
          : 'Day 1: walk to your desk. Laptop day 2 · phone day 3.'}
      </p>
    </div>
  )
}

export const StatusSidebar = memo(function StatusSidebar({
  state,
  companyName,
  pack,
  onOpenDesk,
  onUseInventory,
}: Props) {
  const clock = formatClockWithSeconds(state.clockMinutes ?? DAY_START_MINUTES)
  const progress = dayProgress(state.clockMinutes ?? DAY_START_MINUTES)
  const eng = state.npcs.npc_eng?.trust ?? 50
  const pl = state.npcs.npc_pl?.trust ?? 50
  const cpo = state.npcs.npc_cpo?.trust ?? 50
  const { level, into, max } = xpLevel(state.xp ?? 0)
  const nearEnd = (state.clockMinutes ?? DAY_START_MINUTES) >= DAY_END_MINUTES - 90
  const unread = unreadCount(state)
  // Quest walking is the priciest computation here; only redo it when the
  // run state object itself changes, not on every parent render.
  const nextStep = useMemo(
    () => (pack ? availableSteps(state, pack.quests ?? [])[0] : undefined),
    [state, pack],
  )
  const direction = useMemo(() => nextStepDirection(state, pack), [state, pack])
  const remoteReady = canOpenDeskRemotely(state)

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col gap-3 overflow-y-auto border-l border-slate-700 bg-slate-900/95 px-3 py-3 text-slate-100">
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-teal-400/80">ProductSim</p>
        <p className="truncate text-sm font-medium text-slate-100">{companyName}</p>
        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <PixelIcon src={ui.iconCalendar} size={14} />
          Day {state.dayIndex + 1} · {state.careerLevel}
        </p>
      </div>

      <div className="rounded border border-slate-700 bg-slate-950/60 p-2">
        <div className="flex items-end justify-between">
          <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-slate-500">
            <PixelIcon src={ui.iconCloud} size={12} />
            Clock
          </span>
          <span
            className={`font-mono text-xl tabular-nums leading-none ${nearEnd ? 'text-amber-300' : 'text-teal-200'}`}
          >
            {clock}
          </span>
        </div>
        {state.clockPaused && (
          <p className="mt-1 text-[10px] uppercase tracking-wide text-amber-400/80">Paused</p>
        )}
        <div className="mt-2 h-1.5 overflow-hidden rounded-sm bg-slate-800">
          <div
            className="h-full rounded-sm bg-teal-500/80 transition-[width] duration-300"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        {nearEnd && (
          <p className="mt-1 text-[10px] text-amber-300">Late afternoon — wrap quests soon</p>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenDesk}
        className="rounded border border-teal-500/40 bg-teal-500/10 px-2 py-2 text-left text-xs text-teal-100 hover:bg-teal-500/20"
      >
        <span className="flex items-center gap-1.5">
          <PixelIcon src={ui.iconNotebook} size={16} />
          {remoteReady ? 'Open desk' : 'Desk (walk to seat)'}
          {unread > 0 ? (
            <span className="inline-flex items-center gap-0.5 text-amber-200">
              · <PixelIcon src={ui.iconMail} size={12} /> {unread}
            </span>
          ) : null}
        </span>
        <span className="mt-0.5 block text-[10px] text-slate-400">
          {remoteReady ? 'Hotkeys 1–4 · or Inventory' : 'Use your desk on Floor 2 · hotkeys after day 2'}
        </span>
      </button>

      {nextStep && (
        <div className="rounded border border-slate-700 bg-slate-950/40 p-2 text-xs">
          <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-slate-500">
            <PixelIcon src={ui.iconLocation} size={12} />
            Next task
          </p>
          <p className="mt-1 text-slate-200">{nextStep.label}</p>
          <p className="mt-1 text-[10px] leading-snug text-slate-400">{direction}</p>
        </div>
      )}

      <InventoryGrid state={state} onUseInventory={onUseInventory} />

      <Meter label="Energy" value={state.energy} color="#2dd4bf" />
      <div className="flex items-center gap-1.5">
        <PixelIcon src={ui.iconTrophy} size={14} />
        <div className="min-w-0 flex-1">
          <Meter label={`Level ${level}`} value={into} max={max} color="#a78bfa" />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] uppercase tracking-wide text-slate-500">Trust</p>
        <Meter label="Amira" value={pl} color="#38bdf8" />
        <Meter label="Priya" value={eng} color="#f472b6" />
        <Meter label="Dylan" value={cpo} color="#fbbf24" />
      </div>

      <div className="mt-auto text-[10px] leading-relaxed text-slate-500">
        Clock runs ~8 min/day. Pauses on desk & dialogue. Inventory holds kit, snacks, and documents.
      </div>
    </aside>
  )
})
