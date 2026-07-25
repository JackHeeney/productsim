'use client'

import { useEffect } from 'react'
import { useGameStore } from '@/lib/game-store'

export function RewardToasts() {
  const activeToast = useGameStore((s) => s.activeToast)
  const consumeToast = useGameStore((s) => s.consumeToast)
  const pending = useGameStore((s) => s.state.pendingToasts.length)

  useEffect(() => {
    if (!activeToast && pending > 0) {
      consumeToast()
      return
    }
    if (!activeToast) return
    const t = window.setTimeout(() => consumeToast(), 2800)
    return () => window.clearTimeout(t)
  }, [activeToast, pending, consumeToast])

  if (!activeToast) return null

  return (
    <div className="pointer-events-none absolute top-4 left-1/2 z-40 -translate-x-1/2">
      <div className="animate-[emailIn_0.25s_ease-out] border-4 border-[#1a1a2e] bg-[#7fdbca] px-4 py-2 font-mono text-sm text-[#0d1117] shadow-[4px_4px_0_#000]">
        {activeToast.text}
      </div>
    </div>
  )
}
