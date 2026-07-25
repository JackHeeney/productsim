'use client'

import { buildDebrief, useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function DebriefScreen() {
  const state = useGameStore((s) => s.state)
  const startFresh = useGameStore((s) => s.startFresh)
  const debrief = buildDebrief(state)

  return (
    <Shell title="Debrief">
      {state.pendingReveals.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <h2 className="font-medium">Delayed consequences</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
            {state.pendingReveals.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      )}
      <section className="space-y-2 rounded-xl border bg-white p-4">
        <h2 className="font-medium">What you optimised for</h2>
        <p className="text-slate-700">
          {debrief.optimisedFor.length ? debrief.optimisedFor.join(', ') : 'No tagged patterns yet'}
        </p>
        <p className="text-sm text-slate-600">
          XP: {state.xp ?? 0} · Quest steps: {debrief.questStepsCompleted ?? 0} · Evidence:{' '}
          {debrief.evidenceCount}
        </p>
        <h2 className="font-medium pt-2">Learning stories</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-800">
          {debrief.stories.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <button
        type="button"
        onClick={startFresh}
        className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
      >
        Play again
      </button>
    </Shell>
  )
}
