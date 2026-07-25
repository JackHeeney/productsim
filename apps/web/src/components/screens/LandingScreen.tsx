'use client'

import { SAVE_KEY, useGameStore } from '@/lib/game-store'
import { AliveStage } from '@/components/cinematics/AliveStage'
import { sfxConfirm } from '@/components/cinematics/sfx'

export function LandingScreen() {
  const startFresh = useGameStore((s) => s.startFresh)
  const resetSave = useGameStore((s) => s.resetSave)

  return (
    <AliveStage
      overlay={
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <p className="text-xs uppercase tracking-[0.45em] text-teal-300/90">ProductSim</p>
          <h1 className="mt-3 max-w-lg text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
            Learn product management by doing the job
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Create your character, land an interview, show up at HQ, and survive your first week —
            delayed consequences included.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfxConfirm()
                startFresh()
              }}
              className="rounded-sm bg-teal-700 px-6 py-3 text-sm font-medium text-white hover:bg-teal-600"
            >
              Begin
            </button>
            <button
              type="button"
              onClick={() => {
                resetSave()
                window.alert('Local save cleared.')
              }}
              className="rounded-sm border border-slate-500 bg-slate-900/80 px-5 py-3 text-sm text-slate-200"
            >
              Clear local save
            </button>
          </div>
          <p className="mt-6 text-[11px] text-slate-500">
            Saves locally (`{SAVE_KEY}`). ~8 real minutes per in-game day. UK English.
          </p>
        </div>
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/environment/exterior/productsim_glass_office_exterior.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-50"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-900/40" />
    </AliveStage>
  )
}
