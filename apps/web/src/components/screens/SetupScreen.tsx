'use client'

import { useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function SetupScreen() {
  const submitSetup = useGameStore((s) => s.submitSetup)

  return (
    <Shell title="Character setup">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const name = String(data.get('name') ?? '')
          if (name.trim()) submitSetup(name)
        }}
      >
        <label className="block space-y-2">
          <span className="text-sm font-medium">Display name</span>
          <input
            name="name"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="e.g. Alex Heeney"
          />
        </label>
        <button type="submit" className="rounded-lg bg-teal-800 px-4 py-2 text-white">
          Continue
        </button>
      </form>
    </Shell>
  )
}
