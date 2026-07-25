'use client'

import { useMemo, useState } from 'react'
import { morningBriefLines } from '@productsim/sim'
import { OfficeWorld } from '@/components/OfficeWorld'
import { InGameDialogue } from '@/components/InGameDialogue'
import { useGameStore } from '@/lib/game-store'

type Page = { speaker: string; body: string }

export function MorningScreen() {
  const state = useGameStore((s) => s.state)
  const continueMorning = useGameStore((s) => s.continueMorning)
  const resetSave = useGameStore((s) => s.resetSave)

  const pages = useMemo((): Page[] => {
    const brief = morningBriefLines(state)
    const out: Page[] = brief.map((body) => ({
      speaker: 'Amira · Product Lead',
      body,
    }))
    for (const reveal of state.pendingReveals.slice(-3)) {
      out.push({ speaker: 'Amira · Product Lead', body: reveal })
    }
    if (out.length === 0) {
      out.push({
        speaker: 'Amira · Product Lead',
        body: `Good morning. Day ${state.dayIndex + 1} — the floor is yours.`,
      })
    }
    return out
  }, [state])

  const [page, setPage] = useState(0)
  const current = pages[Math.min(page, pages.length - 1)]!
  const last = page >= pages.length - 1

  return (
    <div className="fixed inset-0 z-0 bg-slate-950">
      <OfficeWorld
        paused
        onPrompt={() => {}}
        onFloorChange={() => {}}
        onInteract={() => {}}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25" />

        <div className="pointer-events-none absolute left-4 top-4 z-20 sm:left-6 sm:top-5">
          <p className="font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.28em] text-teal-300/90">
            ProductSim
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-white drop-shadow-md sm:text-xl">
            Morning — Day {state.dayIndex + 1}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm('Reset save and return to title?')) resetSave()
          }}
          className="pointer-events-auto absolute right-4 top-4 z-20 rounded border border-white/25 bg-black/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/80 backdrop-blur-sm hover:bg-black/55 sm:right-6 sm:top-5"
        >
          Reset save
        </button>

        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-4 py-8 sm:px-6">
          <div className="pointer-events-auto w-full max-w-2xl [&_section]:max-h-[min(70vh,36rem)] [&_section]:w-full">
            <InGameDialogue
              key={page}
              mode="flavour"
              speaker={current.speaker}
              body={current.body}
              continueLabel={last ? 'Enter the office' : 'Continue'}
              onConfirm={() => {
                if (last) continueMorning()
                else setPage((p) => p + 1)
              }}
              embedded={false}
            />
          </div>
        </div>
      </OfficeWorld>
    </div>
  )
}
