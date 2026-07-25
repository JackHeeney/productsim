'use client'

import { useState } from 'react'
import type { IndustryId } from '@productsim/sim'
import { industries, useGameStore } from '@/lib/game-store'
import { AliveStage } from '@/components/cinematics/AliveStage'
import { sfxClick, sfxConfirm } from '@/components/cinematics/sfx'

const CAMPUS_ART: Record<IndustryId, string> = {
  'IND-B2B': '/img/environment/campuses/campus_harborline.png',
  'IND-CON': '/img/environment/campuses/campus_brightloop.png',
  'IND-MKT': '/img/environment/campuses/campus_stallion_gate.png',
}

const CAMPUS_LABEL: Record<IndustryId, string> = {
  'IND-B2B': 'Harborline HQ',
  'IND-CON': 'Brightloop Campus',
  'IND-MKT': 'Stallion Gate',
}

export function IndustryScreen() {
  const chooseIndustry = useGameStore((s) => s.chooseIndustry)
  const playerName = useGameStore((s) => s.state.player.name)
  const [picking, setPicking] = useState<IndustryId | null>(null)

  const pick = (id: IndustryId) => {
    if (picking) return
    sfxClick()
    setPicking(id)
    window.setTimeout(() => {
      sfxConfirm()
      chooseIndustry(id)
    }, 450)
  }

  return (
    <AliveStage
      overlay={
        <div className="flex min-h-screen flex-col items-center px-4 py-10">
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-teal-300/90">Job search</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-50 sm:text-3xl">
              Where are you interviewing?
            </h1>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              {playerName ? `${playerName}, pick` : 'Pick'} a company. You&apos;ll get an interview
              email — then head to their office.
            </p>
          </div>

          <div className="grid w-full max-w-4xl gap-4 sm:grid-cols-3">
            {industries.map((ind) => {
              const id = ind.id as IndustryId
              const selected = picking === id
              const dimmed = picking != null && !selected
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => pick(id)}
                  disabled={picking != null}
                  className={`group overflow-hidden rounded-lg border-2 bg-slate-950/80 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400 ${
                    selected
                      ? 'border-teal-400 scale-[1.02]'
                      : dimmed
                        ? 'border-slate-700 opacity-40'
                        : 'border-slate-600 hover:border-teal-500/80'
                  }`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={CAMPUS_ART[id]}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      style={{ imageRendering: 'auto' }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  </div>
                  <div className="space-y-1 px-3 py-3">
                    <p className="text-sm font-semibold text-slate-50">{CAMPUS_LABEL[id]}</p>
                    <p className="text-xs text-teal-300/90">
                      {ind.company} · {ind.product}
                    </p>
                    <p className="text-xs leading-snug text-slate-400">{ind.blurb}</p>
                  </div>
                </button>
              )
            })}
          </div>

          <p className="mt-auto pt-8 text-center text-[11px] text-slate-500">
            Later: Fintech · Healthtech · Gaming tools
          </p>
        </div>
      }
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f2744] to-[#0a1628]" />
    </AliveStage>
  )
}
