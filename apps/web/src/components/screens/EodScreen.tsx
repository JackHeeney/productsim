'use client'

import { useEffect, useMemo, useState } from 'react'
import { eodSummary, useGameStore } from '@/lib/game-store'
import { AliveStage } from '@/components/cinematics/AliveStage'
import { InGameDialogue } from '@/components/InGameDialogue'
import { useTypewriter } from '@/components/cinematics/useTypewriter'
import { sfxConfirm } from '@/components/cinematics/sfx'
import { ui } from '@/lib/uiAssets'

type Phase = 'dusk' | 'amira' | 'results' | 'tomorrow' | 'done'

function CountUp({ to, duration = 900 }: { to: number; duration?: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setN(Math.round(to * t))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, duration])
  return <span>{n}</span>
}

export function EodScreen() {
  const state = useGameStore((s) => s.state)
  const eodLines = useGameStore((s) => s.eodLines)
  const continueFromEod = useGameStore((s) => s.continueFromEod)
  const dayJustEnded = Math.max(1, state.dayIndex)
  const lines = eodLines.length ? eodLines : eodSummary(state)
  const [phase, setPhase] = useState<Phase>('dusk')

  const skillBits = useMemo(() => {
    const skills = state.skills
    return [
      { label: 'Discovery', value: skills.discovery ?? 0 },
      { label: 'Delivery', value: skills.delivery ?? 0 },
      { label: 'Comms', value: skills.communication ?? 0 },
      { label: 'Stakeholders', value: skills.stakeholder ?? 0 },
    ]
  }, [state.skills])

  useEffect(() => {
    if (phase !== 'dusk') return
    const id = window.setTimeout(() => setPhase('amira'), 2200)
    return () => window.clearTimeout(id)
  }, [phase])

  const headline = `DAY ${dayJustEnded} COMPLETE`
  const { visible: headlineVisible, done: headlineDone } = useTypewriter(
    headline,
    40,
    phase === 'results',
  )

  return (
    <AliveStage dusk particles>
      <style>{`
        @keyframes lightsDim {
          from { filter: brightness(1); }
          to { filter: brightness(0.55); }
        }
        @keyframes coinPop {
          0% { transform: translateY(8px) scale(0.6); opacity: 0; }
          60% { opacity: 1; }
          100% { transform: translateY(-24px) scale(1); opacity: 0; }
        }
      `}</style>

      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 35%, #0f172a 100%)',
          animation: phase === 'dusk' ? 'lightsDim 2s ease-out both' : undefined,
        }}
      />

      {/* Empty office silhouette */}
      <div className="absolute inset-x-[12%] top-[18%] bottom-[36%] border-2 border-slate-800 bg-slate-900/80">
        <div className="absolute inset-x-4 top-4 grid grid-cols-6 gap-2 opacity-40">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-8 rounded-sm bg-slate-700" />
          ))}
        </div>
        <div className="absolute bottom-4 left-6 h-10 w-16 rounded-sm bg-slate-700/80" />
        <div className="absolute bottom-4 right-8 h-12 w-10 rounded-sm bg-slate-700/60" />
      </div>

      <div className="absolute inset-x-0 top-10 z-30 text-center">
        <p className="font-mono text-3xl tracking-[0.2em] text-amber-200/90">18:00</p>
        <p className="mt-1 text-xs uppercase tracking-[0.35em] text-slate-400">
          Office lights dimming
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-40 flex flex-col items-center gap-4 px-4 pb-8">
        {phase === 'amira' && (
          <InGameDialogue
            mode="flavour"
            speaker="Amira · Product Lead"
            body="Good work today. Get some rest — inbox will be waiting tomorrow."
            onConfirm={() => setPhase('results')}
            embedded={false}
          />
        )}

        {(phase === 'results' || phase === 'tomorrow' || phase === 'done') && (
          <div className="w-full max-w-lg space-y-4 rounded-lg border border-slate-600 bg-slate-950/90 p-5 text-slate-100 shadow-2xl">
            <h2 className="text-center text-xl font-semibold tracking-wide text-teal-200">
              {headlineVisible}
              {!headlineDone && <span className="animate-pulse">_</span>}
            </h2>

            <ul className="space-y-1 text-sm text-slate-300">
              {lines.map((line) => (
                <li key={line} className="border-l-2 border-teal-700/60 pl-3">
                  {line}
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {skillBits.map((s) => (
                <div
                  key={s.label}
                  className="rounded-sm border border-slate-700 bg-slate-900 px-2 py-2 text-center"
                >
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">{s.label}</p>
                  <p className="font-mono text-lg text-amber-200">
                    <CountUp to={s.value} />
                  </p>
                </div>
              ))}
            </div>

            <div className="relative h-3 overflow-hidden rounded-sm border border-slate-600 bg-slate-900">
              <div
                className="h-full bg-teal-500 transition-all duration-1000"
                style={{ width: `${Math.min(100, 20 + (state.xp % 100))}%` }}
              />
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute bottom-0 text-amber-300"
                  style={{
                    left: `${15 + i * 16}%`,
                    animation: `coinPop 0.9s ease-out ${0.2 + i * 0.12}s both`,
                  }}
                >
                  ●
                </span>
              ))}
            </div>
            <p className="text-center text-xs text-slate-400">
              XP <CountUp to={state.xp} /> · Career level {state.careerLevel}
            </p>

            {(phase === 'tomorrow' || phase === 'done') && (
              <div className="relative mx-auto w-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ui.toastNewTask}
                  alt=""
                  className="w-full opacity-90"
                  style={{ imageRendering: 'pixelated' }}
                />
                <p className="absolute inset-x-3 top-3 text-[11px] font-bold uppercase tracking-wide text-slate-900">
                  New email tomorrow
                </p>
              </div>
            )}

            {phase === 'results' && headlineDone && (
              <button
                type="button"
                onClick={() => setPhase('tomorrow')}
                className="w-full rounded-sm bg-teal-700 py-2 text-sm font-medium text-white"
              >
                Continue
              </button>
            )}

            {phase === 'tomorrow' && (
              <button
                type="button"
                onClick={() => {
                  sfxConfirm()
                  setPhase('done')
                  continueFromEod()
                }}
                className="w-full rounded-sm bg-teal-700 py-2 text-sm font-medium text-white"
              >
                Continue
              </button>
            )}
          </div>
        )}
      </div>
    </AliveStage>
  )
}
