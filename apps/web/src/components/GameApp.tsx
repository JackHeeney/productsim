'use client'

import dynamic from 'next/dynamic'
import { useGameStore } from '@/lib/game-store'
import { RecoveryScreen } from '@/components/screens/Shell'
import { LandingScreen } from '@/components/screens/LandingScreen'
import { SetupScreen } from '@/components/screens/SetupScreen'
import { IndustryScreen } from '@/components/screens/IndustryScreen'
import { InterviewScreen } from '@/components/screens/InterviewScreen'
import { OfferScreen } from '@/components/screens/OfferScreen'
import { MorningScreen } from '@/components/screens/MorningScreen'
import { WorkScreen } from '@/components/screens/WorkScreen'
import { EodScreen } from '@/components/screens/EodScreen'
import { DebriefScreen } from '@/components/screens/DebriefScreen'

// One-shot onboarding cinematics: loaded on demand so they stay out of the
// main bundle. In-gameplay overlays (desk, dialogue) stay static to avoid a
// chunk-load hitch mid-play.
const OpeningEmail = dynamic(() =>
  import('@/components/OpeningEmail').then((m) => m.OpeningEmail),
)
const OpeningArrival = dynamic(() =>
  import('@/components/OpeningArrival').then((m) => m.OpeningArrival),
)

export function GameApp() {
  const step = useGameStore((s) => s.step)
  const state = useGameStore((s) => s.state)
  const pack = useGameStore((s) => s.pack)
  const continueFromEmail = useGameStore((s) => s.continueFromEmail)
  const continueFromArrival = useGameStore((s) => s.continueFromArrival)

  if (step === 'landing') return <LandingScreen />
  if (step === 'setup') return <SetupScreen />
  if (step === 'industry') return <IndustryScreen />

  if (step === 'email' && pack) {
    return (
      <OpeningEmail
        playerName={state.player.name}
        companyName={pack.companyName}
        productName={pack.productName}
        onContinue={continueFromEmail}
      />
    )
  }

  if (step === 'arrival' && pack) {
    return <OpeningArrival companyName={pack.companyName} onEnter={continueFromArrival} />
  }

  if (step === 'interview_pl' && pack) {
    return (
      <InterviewScreen
        pack={pack}
        sceneId="intro_amira"
        decisionId="dec_pl_start"
        speaker="Amira · Product Lead"
      />
    )
  }

  if (step === 'interview_cpo' && pack) {
    return (
      <InterviewScreen
        pack={pack}
        sceneId="intro_dylan"
        decisionId="dec_cpo_integrity"
        speaker="Dylan · CPO"
      />
    )
  }

  if (step === 'offer') return <OfferScreen />
  if (step === 'morning' && pack) return <MorningScreen />
  if (step === 'eod' && pack) return <EodScreen />
  if (step === 'work' && pack) return <WorkScreen pack={pack} />
  if (step === 'debrief') return <DebriefScreen />

  return <RecoveryScreen />
}
