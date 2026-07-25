'use client'

import type { ContentPack } from '@productsim/content'
import { useGameStore } from '@/lib/game-store'
import { InGameDialogue } from '@/components/InGameDialogue'
import { RecoveryScreen } from './Shell'

export function InterviewScreen({
  pack,
  sceneId,
  decisionId,
  speaker,
}: {
  pack: ContentPack
  sceneId: string
  decisionId: string
  speaker: string
}) {
  const confirmDecision = useGameStore((s) => s.confirmDecision)
  const resetSave = useGameStore((s) => s.resetSave)
  const scene = pack.scenes.find((s) => s.id === sceneId)
  if (!scene) return <RecoveryScreen />

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Meeting room plate */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/environment/interiors/meeting_room.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ imageRendering: 'auto' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-slate-950/45" />

      <header className="relative z-20 flex items-start justify-between gap-4 px-4 pt-6 sm:px-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-teal-300/90">ProductSim</p>
          <h1 className="mt-1 text-xl font-semibold text-slate-50 sm:text-2xl">{scene.title}</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Clear your local save and return to the title screen?')) {
              resetSave()
            }
          }}
          className="shrink-0 rounded-sm border border-slate-500/80 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 backdrop-blur-sm hover:border-slate-300"
        >
          Reset save
        </button>
      </header>

      {/* Centred dialogue / reply panel */}
      <div className="relative z-20 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-2xl [&_section]:max-h-[min(70vh,36rem)] [&_section]:w-full">
          <InGameDialogue
            decisionId={decisionId}
            speaker={speaker}
            body={scene.body}
            onConfirm={(optionId) => confirmDecision(decisionId, optionId)}
            embedded={false}
          />
        </div>
      </div>
    </main>
  )
}
