'use client'

import { morningBriefLines, useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function MorningScreen() {
  const state = useGameStore((s) => s.state)
  const continueMorning = useGameStore((s) => s.continueMorning)
  const lines = morningBriefLines(state)

  return (
    <Shell title={`Morning — Day ${state.dayIndex + 1}`}>
      <ul className="list-disc space-y-2 pl-5 text-slate-800">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {state.pendingReveals.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <h2 className="font-medium">Overnight updates</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
            {state.pendingReveals.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      )}
      <button
        type="button"
        onClick={continueMorning}
        className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
      >
        Enter the office
      </button>
    </Shell>
  )
}
