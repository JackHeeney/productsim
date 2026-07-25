'use client'

import { useEffect, useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { AliveStage } from '@/components/cinematics/AliveStage'
import { InGameDialogue } from '@/components/InGameDialogue'

type Phase = 'enter' | 'welcome' | 'wait'

/**
 * Arrival cutscene at reception — name already known from setup.
 * Sam seats you for the interviewer.
 */
export function ReceptionScreen() {
  const pack = useGameStore((s) => s.pack)
  const playerName = useGameStore((s) => s.state.player.name)
  const continueFromReception = useGameStore((s) => s.continueFromReception)
  const company = pack?.companyName ?? 'the company'
  const [phase, setPhase] = useState<Phase>('enter')

  useEffect(() => {
    if (phase !== 'enter') return
    const id = window.setTimeout(() => setPhase('welcome'), 1600)
    return () => window.clearTimeout(id)
  }, [phase])

  return (
    <AliveStage
      overlay={
        <div className="flex min-h-screen flex-col">
          <div className="pt-8 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-teal-300/90">
              {company} Reception
            </p>
          </div>

          <div className="mt-auto flex flex-col items-center gap-4 px-4 pb-6 pt-4">
            {phase === 'welcome' && (
              <InGameDialogue
                mode="flavour"
                speaker="Sam · Reception"
                body={`Welcome to ${company}${playerName ? `, ${playerName}` : ''}. Take a seat — the interviewer will be with you shortly.`}
                onConfirm={() => setPhase('wait')}
                embedded={false}
              />
            )}

            {phase === 'wait' && (
              <InGameDialogue
                mode="flavour"
                speaker="Sam · Reception"
                body="Amira from Product will meet you first. Good luck."
                onConfirm={() => continueFromReception()}
                embedded={false}
              />
            )}
          </div>
        </div>
      }
    >
      <style>{`
        @keyframes lobbyPan {
          from { transform: scale(1.08) translateX(-2%); }
          to { transform: scale(1) translateX(0); }
        }
        @keyframes steamPuff {
          0% { transform: translateY(0) scale(1); opacity: 0.4; }
          100% { transform: translateY(-20px) scale(1.5); opacity: 0; }
        }
      `}</style>

      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #334155 0%, #1e293b 55%, #0f172a 100%)',
          animation: phase === 'enter' ? 'lobbyPan 2s ease-out both' : undefined,
        }}
      />

      {/* Glass / windows */}
      <div className="absolute inset-x-[10%] top-[8%] h-[28%] border-2 border-slate-700/80 bg-sky-900/40">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
      </div>

      {/* Floor */}
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[#9aa3ad]">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(#7d8792 1px, transparent 1px), linear-gradient(90deg, #7d8792 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/props/reception_desk.png"
        alt=""
        className="absolute bottom-[28%] left-1/2 w-40 -translate-x-1/2 sm:w-52"
        style={{ imageRendering: 'pixelated' }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/props/potted_plant.png"
        alt=""
        className="absolute bottom-[30%] left-[18%] w-10 sm:left-[22%]"
        style={{ imageRendering: 'pixelated' }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/props/coffee_machine.png"
        alt=""
        className="absolute bottom-[32%] right-[20%] w-8"
        style={{ imageRendering: 'pixelated' }}
      />
      <span
        className="absolute bottom-[40%] right-[21%] h-2 w-2 rounded-full bg-slate-200/50"
        style={{ animation: 'steamPuff 1.8s ease-out infinite' }}
      />

      <div
        className="absolute bottom-[38%] left-1/2 z-10 -translate-x-[10%]"
        style={{ imageRendering: 'pixelated' }}
      >
        <div className="mx-auto h-[5px] w-[10px] bg-[#3b2f2f]" />
        <div className="mx-auto h-[7px] w-[8px] bg-[#e8b898]" />
        <div className="mx-auto h-[12px] w-[14px] bg-[#db7c8e]" />
        <div className="mx-auto flex w-[14px] justify-between">
          <div className="h-[6px] w-[5px] bg-[#334155]" />
          <div className="h-[6px] w-[5px] bg-[#334155]" />
        </div>
      </div>
    </AliveStage>
  )
}
