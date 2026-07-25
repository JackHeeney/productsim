'use client'

import { useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { AliveStage } from '@/components/cinematics/AliveStage'
import { RpgNameField } from '@/components/cinematics/RpgNameField'
import { sfxConfirm } from '@/components/cinematics/sfx'

export function SetupScreen() {
  const submitSetup = useGameStore((s) => s.submitSetup)
  const [name, setName] = useState('')

  const go = () => {
    if (!name.trim()) return
    sfxConfirm()
    submitSetup(name)
  }

  return (
    <AliveStage
      overlay={
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10">
          <div className="w-full max-w-md space-y-2 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-teal-300/90">Character setup</p>
            <h1 className="text-2xl font-semibold text-slate-50">What should we call you?</h1>
            <p className="text-sm text-slate-400">
              Your name shows on emails, badges, and dialogue. Full character creator coming later.
            </p>
          </div>

          <div className="w-full max-w-md space-y-4 rounded-lg border border-slate-600/80 bg-slate-950/85 p-5 backdrop-blur-sm">
            <RpgNameField value={name} onChange={setName} onSubmit={go} />

            {/* Character builder placeholder */}
            <div className="rounded-sm border border-dashed border-slate-600 bg-slate-900/60 px-4 py-6 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Character look</p>
              <p className="mt-2 text-sm text-slate-400">Avatar builder — coming soon</p>
              <div
                className="mx-auto mt-4 opacity-80"
                style={{ imageRendering: 'pixelated', width: 32, height: 32 }}
              >
                <div className="mx-auto h-[5px] w-[10px] bg-[#3b2f2f]" />
                <div className="mx-auto h-[7px] w-[8px] bg-[#e8b898]" />
                <div className="mx-auto h-[12px] w-[14px] bg-[#3b82f6]" />
                <div className="mx-auto flex w-[14px] justify-between">
                  <div className="h-[8px] w-[5px] bg-[#334155]" />
                  <div className="h-[8px] w-[5px] bg-[#334155]" />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!name.trim()}
              onClick={go}
              className="w-full rounded-sm bg-teal-700 py-3 text-sm font-medium text-white disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        </div>
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/environment/exterior/productsim_glass_office_exterior.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-35"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="absolute inset-0 bg-slate-950/55" />
    </AliveStage>
  )
}
