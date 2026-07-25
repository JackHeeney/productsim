'use client'

import { useCallback } from 'react'
import { WalkCinematic } from '@/components/cinematics/WalkCinematic'

type Props = {
  companyName: string
  onEnter: () => void
}

/**
 * Arrive at HQ — layered exterior plate + character walks to the doors.
 * Replaces the old CSS-block skyscraper mockup.
 */
export function OpeningArrival({ companyName, onEnter }: Props) {
  const complete = useCallback(() => onEnter(), [onEnter])

  return (
    <WalkCinematic
      backgroundSrc="/img/environment/cinematics/hq_approach.png"
      companyName={companyName}
      caption="Walking in for your interviews"
      durationMs={6200}
      fromPercent={12}
      toPercent={52}
      groundPercent={72}
      facing="right"
      walkerScale={4}
      onComplete={complete}
      badge={
        <div className="absolute left-1/2 top-10 z-30 -translate-x-1/2 rounded-sm border border-teal-700/60 bg-slate-950/70 px-4 py-2 backdrop-blur-sm">
          <p className="text-center text-xs uppercase tracking-[0.35em] text-teal-300">
            {companyName} HQ
          </p>
        </div>
      }
    />
  )
}
