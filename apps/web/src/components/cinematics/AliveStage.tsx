'use client'

import type { ReactNode } from 'react'

type Props = {
  /** Scene content — drifts slowly */
  children: ReactNode
  /** Fixed HUD / dialogue above the drift layer */
  overlay?: ReactNode
  className?: string
  driftClassName?: string
  particles?: boolean
  dusk?: boolean
}

/**
 * Full-bleed living backdrop: slow camera drift + optional dust motes.
 */
export function AliveStage({
  children,
  overlay,
  className = '',
  driftClassName = '',
  particles = true,
  dusk = false,
}: Props) {
  return (
    <main
      className={`relative flex min-h-screen flex-col overflow-hidden text-slate-100 ${className}`}
      style={{
        background: dusk
          ? 'linear-gradient(180deg, #1a1028 0%, #2a1838 40%, #0f172a 100%)'
          : 'linear-gradient(180deg, #152a4a 0%, #0d2137 48%, #0a1628 100%)',
      }}
    >
      <style>{`
        @keyframes psCameraDrift {
          0% { transform: scale(1) translate(0, 0); }
          50% { transform: scale(1.04) translate(-0.6%, -0.4%); }
          100% { transform: scale(1) translate(0, 0); }
        }
        @keyframes psDust {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          15% { opacity: 0.45; }
          85% { opacity: 0.35; }
          100% { transform: translateY(-48vh) translateX(12px); opacity: 0; }
        }
        @keyframes psSteam {
          0% { transform: translateY(0) scale(1); opacity: 0.35; }
          100% { transform: translateY(-28px) scale(1.4); opacity: 0; }
        }
      `}</style>

      <div
        className={`absolute inset-[-4%] will-change-transform ${driftClassName}`}
        style={{ animation: 'psCameraDrift 22s ease-in-out infinite' }}
      >
        {children}
      </div>

      {particles && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="absolute h-[2px] w-[2px] rounded-full bg-white/50"
              style={{
                left: `${6 + ((i * 17) % 88)}%`,
                bottom: `${(i * 11) % 40}%`,
                animation: `psDust ${10 + (i % 5)}s linear ${i * 0.7}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {overlay && <div className="relative z-30 flex min-h-screen flex-col">{overlay}</div>}
    </main>
  )
}
