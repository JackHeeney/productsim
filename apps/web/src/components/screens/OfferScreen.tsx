'use client'

import { useGameStore } from '@/lib/game-store'
import { Shell } from './Shell'

export function OfferScreen() {
  const state = useGameStore((s) => s.state)
  const pack = useGameStore((s) => s.pack)
  const continueAfterOffer = useGameStore((s) => s.continueAfterOffer)

  const offered = state.hireResult === 'offer'
  const company = pack?.companyName ?? 'the company'

  return (
    <Shell title={offered ? `Offer from ${company}` : 'Not this time'}>
      <p className="text-slate-800">
        {offered
          ? `Congratulations, ${state.player.name}. You are joining as Associate Product Manager on ${pack?.productName ?? 'the product'}. Three dense workdays await — desk tools, chain quests, and a live office clock.`
          : 'Constructive rejection: strengthen evidence-led judgement and try again.'}
      </p>
      <button
        type="button"
        onClick={continueAfterOffer}
        className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
      >
        {offered ? 'Start Day 1 briefing' : 'Restart'}
      </button>
    </Shell>
  )
}
