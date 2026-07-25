'use client'

import type { ContentPack } from '@productsim/content'
import { useGameStore } from '@/lib/game-store'
import { InGameDialogue } from '@/components/InGameDialogue'
import { RecoveryScreen, Shell } from './Shell'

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
  const scene = pack.scenes.find((s) => s.id === sceneId)
  if (!scene) return <RecoveryScreen />

  return (
    <Shell title={scene.title}>
      <InGameDialogue
        decisionId={decisionId}
        speaker={speaker}
        body={scene.body}
        onConfirm={(optionId) => confirmDecision(decisionId, optionId)}
        embedded={false}
      />
    </Shell>
  )
}
