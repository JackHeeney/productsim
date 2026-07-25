'use client'

import { eodSummary, useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function EodScreen() {
  const state = useGameStore((s) => s.state)
  const eodLines = useGameStore((s) => s.eodLines)
  const continueFromEod = useGameStore((s) => s.continueFromEod)
  const dayJustEnded = Math.max(1, state.dayIndex)

  return (
    <Shell title={`End of day ${dayJustEnded}`}>
      <ul className="list-disc space-y-2 pl-5 text-slate-800">
        {(eodLines.length ? eodLines : eodSummary(state)).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={continueFromEod}
        className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
      >
        Continue
      </button>
    </Shell>
  )
}
