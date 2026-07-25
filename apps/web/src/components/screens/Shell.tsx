'use client'

import { useGameStore } from '@/lib/game-store'

export function Shell({
  title,
  children,
  wide = false,
}: {
  title: string
  children: React.ReactNode
  wide?: boolean
}) {
  const resetSave = useGameStore((s) => s.resetSave)
  const step = useGameStore((s) => s.step)

  return (
    <main
      className={`mx-auto flex min-h-screen flex-col gap-6 px-4 py-10 ${wide ? 'max-w-4xl' : 'max-w-3xl'}`}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm uppercase tracking-[0.2em] text-teal-800/70">ProductSim</p>
          <h1 className="text-3xl font-semibold text-slate-900">{title}</h1>
        </div>
        {step !== 'landing' && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear your local save and return to the title screen?')) {
                resetSave()
              }
            }}
            className="shrink-0 rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 hover:border-slate-700"
          >
            Reset save
          </button>
        )}
      </header>
      {children}
    </main>
  )
}

/**
 * Recovery screen for states that should not occur (missing pack/scene after
 * a bad save or content change) — restart rather than crash.
 */
export function RecoveryScreen() {
  const startFresh = useGameStore((s) => s.startFresh)
  return (
    <Shell title="Loading">
      <button type="button" onClick={startFresh} className="rounded-lg bg-teal-800 px-4 py-2 text-white">
        Restart
      </button>
    </Shell>
  )
}
