'use client'

import { expansionTeasers, industries, useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function IndustryScreen() {
  const chooseIndustry = useGameStore((s) => s.chooseIndustry)

  return (
    <Shell title="Choose your startup">
      <p className="text-slate-700">
        Each path has its own interview question pool. Questions are randomised each run.
      </p>
      <div className="grid gap-3">
        {industries.map((ind) => (
          <button
            key={ind.id}
            type="button"
            onClick={() => chooseIndustry(ind.id)}
            className="rounded-xl border border-slate-300 bg-white p-4 text-left hover:border-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold">{ind.name}</h2>
              <span className="text-xs uppercase tracking-wide text-slate-500">{ind.depth}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {ind.company} · {ind.product}
            </p>
            <p className="mt-2 text-slate-700">{ind.blurb}</p>
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-600">Coming later: {expansionTeasers.join(' · ')}</p>
    </Shell>
  )
}
