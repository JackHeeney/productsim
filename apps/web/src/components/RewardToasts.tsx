'use client'

import { useEffect } from 'react'
import { useGameStore } from '@/lib/game-store'
import { PixelIcon, ToastChrome } from '@/components/ui/PixelChrome'
import { ui } from '@/lib/uiAssets'

function toastTitle(text: string): string {
  if (/\bxp\b/i.test(text)) return 'XP gained'
  if (/energy/i.test(text)) return 'Energy'
  if (/trust|amira|priya|dylan/i.test(text)) return 'Trust'
  if (/level/i.test(text)) return 'Level up'
  if (/task|quest/i.test(text)) return 'New task'
  return 'Reward'
}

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
      <ToastChrome title={toastTitle(activeToast.text)}>
        <div className="flex items-start gap-2.5">
          <PixelIcon src={ui.iconTrophy} size={20} className="mt-0.5 shrink-0" />
          <p className="leading-snug text-slate-800">{activeToast.text}</p>
        </div>
      </ToastChrome>
    </div>
  )
}
