'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PixelWalker, type WalkFacing } from './PixelWalker'
import { sfxClick } from './sfx'

type Props = {
  /** Full-bleed layered background */
  backgroundSrc: string
  /** Optional soft mid-parallax layer (trees / plaza) */
  midSrc?: string
  companyName: string
  caption: string
  durationMs?: number
  /** Where the walker starts / ends as % of stage width */
  fromPercent?: number
  toPercent?: number
  /** Vertical placement of feet as % from top */
  groundPercent?: number
  facing?: WalkFacing
  walkerScale?: number
  onComplete: () => void
  /** Extra overlay (e.g. company badge) */
  badge?: ReactNode
}

/**
 * Layered PNG cinematic with the real character sprite walking across.
 */
export function WalkCinematic({
  backgroundSrc,
  midSrc,
  companyName,
  caption,
  durationMs = 5600,
  fromPercent = 8,
  toPercent = 72,
  groundPercent = 68,
  facing = 'right',
  walkerScale = 3.5,
  onComplete,
  badge,
}: Props) {
  const [progress, setProgress] = useState(0)
  const doneRef = useRef(false)

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    onComplete()
  }

  useEffect(() => {
    doneRef.current = false
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      setProgress(eased)
      if (t < 1) raf = requestAnimationFrame(tick)
      else finish()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish once per mount
  }, [durationMs])

  const left = fromPercent + (toPercent - fromPercent) * progress

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#0a1628] text-slate-100">
      <style>{`
        @keyframes cineDrift {
          0% { transform: scale(1.02) translate(0, 0); }
          100% { transform: scale(1.06) translate(-1.2%, -0.4%); }
        }
        @keyframes cineParallax {
          from { transform: translateX(0); }
          to { transform: translateX(-3%); }
        }
        @keyframes dustMote {
          0% { transform: translateY(0); opacity: 0; }
          20% { opacity: 0.4; }
          100% { transform: translateY(-40vh); opacity: 0; }
        }
      `}</style>

      {/* Background plate — slow Ken Burns */}
      <div
        className="absolute inset-[-3%] will-change-transform"
        style={{ animation: `cineDrift ${durationMs}ms ease-out both` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={backgroundSrc}
          alt=""
          className="h-full w-full object-cover"
          style={{ imageRendering: 'auto' }}
        />
      </div>

      {midSrc && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] opacity-90"
          style={{ animation: `cineParallax ${durationMs}ms linear both` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={midSrc}
            alt=""
            className="h-full w-full object-cover object-bottom"
            style={{ imageRendering: 'auto' }}
          />
        </div>
      )}

      {/* Soft vignette so UI stays readable */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40" />

      {/* Dust */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-[2px] w-[2px] rounded-full bg-white/50"
            style={{
              left: `${10 + i * 8}%`,
              bottom: '20%',
              animation: `dustMote ${8 + (i % 4)}s linear ${i * 0.5}s infinite`,
            }}
          />
        ))}
      </div>

      {badge}

      {/* Walking character */}
      <div
        className="absolute z-20 drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]"
        style={{
          left: `${left}%`,
          top: `${groundPercent}%`,
          transform: 'translate(-50%, -100%)',
        }}
      >
        <PixelWalker facing={facing} scale={walkerScale} walking fps={9} />
      </div>

      {/* HUD */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 px-4 pb-8 pt-16 bg-gradient-to-t from-slate-950/90 to-transparent">
        <p className="text-center text-xs uppercase tracking-[0.35em] text-teal-300/95">
          {caption}
          {companyName ? ` · ${companyName}` : ''}
        </p>
        <div className="h-2.5 w-72 max-w-[80vw] overflow-hidden rounded-sm border border-slate-500/80 bg-slate-950/80">
          <div
            className="h-full bg-teal-500 transition-[width] duration-75"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            sfxClick()
            finish()
          }}
          className="text-[11px] uppercase tracking-widest text-slate-400 hover:text-slate-200"
        >
          Skip
        </button>
      </div>
    </main>
  )
}
