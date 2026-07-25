'use client'

import { SAVE_KEY, useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function LandingScreen() {
  const startFresh = useGameStore((s) => s.startFresh)
  const resetSave = useGameStore((s) => s.resetSave)

  return (
    <Shell title="Learn product management by doing the job">
      <p className="text-slate-700">
        Explore a pixel office, work from your desk (email, Slack, research, tasks), and face
        delayed consequences across dense workdays. Not a framework quiz.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={startFresh}
          className="w-fit rounded-lg bg-teal-800 px-5 py-3 text-white"
        >
          Begin
        </button>
        <button
          type="button"
          onClick={() => {
            resetSave()
            window.alert('Local save cleared.')
          }}
          className="w-fit rounded-lg border border-slate-400 bg-white px-5 py-3 text-slate-800"
        >
          Clear local save
        </button>
      </div>
      <p className="text-sm text-slate-600">
        Saves locally (`{SAVE_KEY}`). ~8 real minutes per in-game day. UK English.
      </p>
    </Shell>
  )
}
