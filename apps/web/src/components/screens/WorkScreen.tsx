'use client'

import { useCallback, useEffect, useState } from 'react'
import type { ContentPack } from '@productsim/content'
import { formatClockWithSeconds } from '@productsim/sim'
import { isDayComplete, useGameStore } from '@/lib/game-store'
import { OfficeWorld } from '@/components/OfficeWorld'
import { InGameDialogue } from '@/components/InGameDialogue'
import { StatusSidebar } from '@/components/StatusSidebar'
import { DeskWorkspace } from '@/components/DeskWorkspace'
import { RewardToasts } from '@/components/RewardToasts'
import type { Interactable } from '@/game/office/floors'

function nearbyPrompt(item: Interactable) {
  if (item.kind === 'elevator') {
    // Cabin buttons use short floor ids (G / 2 / 3 / 4).
    return item.targetFloor ? `E - Floor ${item.label}` : 'E - Take elevator'
  }
  if (item.kind === 'note') return `E - Read ${item.label.toLowerCase()}`
  if (item.id === 'coffee_machine') return 'E - Brew a coffee (~5m)'
  if (item.id === 'kitchen') return 'E - Grab a snack (~15m)'
  if (item.id === 'door_exit') return 'E - Leave for the day'
  if (item.id === 'meeting_product') return 'E - Sit in on the war room'
  if (item.id === 'boardroom') return 'E - Start a board meeting'
  if (item.id === 'npc_reception') return 'E - Ask reception (~10m)'
  if (item.id === 'desk_player' || item.kind === 'desk') return 'E - Open desk (Tasks / Email / Slack / Research)'
  if (item.kind === 'npc') {
    const who = item.name ?? item.label.split('·')[0]?.trim() ?? item.label
    return `E - Talk to ${who}`
  }
  return `E - ${item.label}`
}

export function WorkScreen({ pack }: { pack: ContentPack }) {
  const state = useGameStore((s) => s.state)
  const floorName = useGameStore((s) => s.floorName)
  const activeInteraction = useGameStore((s) => s.activeInteraction)
  const deskOpen = useGameStore((s) => s.deskOpen)
  const resetSave = useGameStore((s) => s.resetSave)
  const confirmDecision = useGameStore((s) => s.confirmDecision)
  const finishWorkDay = useGameStore((s) => s.finishWorkDay)
  const closeInteraction = useGameStore((s) => s.closeInteraction)
  const setFloorName = useGameStore((s) => s.setFloorName)
  const interactSpot = useGameStore((s) => s.interactSpot)
  const openDesk = useGameStore((s) => s.openDesk)
  const closeDesk = useGameStore((s) => s.closeDesk)
  const setDeskTab = useGameStore((s) => s.setDeskTab)
  const useInventory = useGameStore((s) => s.useInventory)
  const tick = useGameStore((s) => s.tick)
  const [nearby, setNearby] = useState<Interactable | null>(null)

  // Stable reference so the memoised sidebar is not re-rendered by hot
  // parent updates (clock ticks, proximity prompts).
  const openDeskRemote = useCallback(() => openDesk('tasks', { remote: true }), [openDesk])

  const handleOfficeInteract = (item: Interactable) => {
    interactSpot(item)
  }

  // Live hybrid clock (throttle store updates to ~10Hz)
  useEffect(() => {
    let last = performance.now()
    let acc = 0
    let raf = 0
    const loop = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      acc += dt
      if (acc >= 0.1) {
        tick(acc)
        acc = 0
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [tick])

  // Desk hotkeys + esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deskOpen) {
          closeDesk()
          return
        }
        if (activeInteraction) {
          closeInteraction()
          return
        }
      }
      if (activeInteraction) return
      if (e.key === 'f' || e.key === 'F') {
        const el = document.getElementById('game-stage')
        if (!el) return
        if (!document.fullscreenElement) void el.requestFullscreen()
        else void document.exitFullscreen()
        return
      }
      if (['1', '2', '3', '4'].includes(e.key)) {
        const map = { '1': 'tasks', '2': 'email', '3': 'slack', '4': 'research' } as const
        const tab = map[e.key as '1' | '2' | '3' | '4']
        if (deskOpen) setDeskTab(tab)
        else openDesk(tab, { remote: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [deskOpen, activeInteraction, openDesk, closeDesk, closeInteraction, setDeskTab])

  const scene = activeInteraction?.sceneId
    ? pack.scenes.find((s) => s.id === activeInteraction.sceneId)
    : null

  return (
    <div id="game-stage" className="fixed inset-0 z-10 flex flex-col bg-slate-950 text-slate-100">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-700 bg-slate-900/95 px-3 py-2 text-sm">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-semibold tracking-wide text-teal-300">ProductSim</span>
          <span className="text-slate-400">·</span>
          <span className="truncate">{pack.companyName} HQ</span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs">{floorName}</span>
          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-teal-200">
            {formatClockWithSeconds(state.clockMinutes)}
          </span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
            Day {state.dayIndex + 1}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openDeskRemote}
            className="rounded border border-teal-500/40 bg-teal-500/10 px-2 py-1 text-xs text-teal-100"
          >
            Desk
          </button>
          <button
            type="button"
            onClick={finishWorkDay}
            className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-1 text-xs text-amber-100"
          >
            End day
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear your local save and return to the title screen?')) {
                resetSave()
              }
            }}
            className="rounded border border-slate-600 px-2 py-1 text-xs text-slate-300"
          >
            Reset
          </button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <div className="relative min-h-0 min-w-0 flex-1">
          <OfficeWorld
            paused={Boolean(activeInteraction) || deskOpen}
            onFloorChange={(_id, name) => setFloorName(name)}
            onPrompt={setNearby}
            onInteract={handleOfficeInteract}
          >
            {!activeInteraction && !deskOpen && nearby && (
              <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 border border-slate-500 bg-slate-900/90 px-4 py-2 text-sm text-slate-100 shadow-lg backdrop-blur">
                {nearbyPrompt(nearby)}
              </div>
            )}

            {deskOpen && <DeskWorkspace />}

            {activeInteraction && (
              <InGameDialogue
                mode={activeInteraction.mode}
                decisionId={activeInteraction.decisionId}
                speaker={activeInteraction.label}
                body={activeInteraction.body ?? scene?.body}
                onConfirm={(optionId) => {
                  if (activeInteraction.mode === 'flavour') {
                    closeInteraction()
                    return
                  }
                  if (activeInteraction.decisionId) {
                    confirmDecision(activeInteraction.decisionId, optionId)
                  }
                }}
                onClose={closeInteraction}
                embedded
              />
            )}

            <RewardToasts />
          </OfficeWorld>
        </div>
        <StatusSidebar
          state={state}
          companyName={pack.companyName}
          pack={pack}
          onOpenDesk={openDeskRemote}
          onUseInventory={useInventory}
        />
      </div>

      <footer className="shrink-0 border-t border-slate-700 bg-slate-900/95 px-3 py-1.5 text-xs text-slate-400">
        WASD move · E interact · Inventory for kit · 1–4 desk tabs (after laptop/phone) · Clock ~8
        min/day · Esc closes
        {isDayComplete(state) ? ' · Day complete' : ''}
      </footer>
    </div>
  )
}
