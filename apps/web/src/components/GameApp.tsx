'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  buildDebrief,
  eodSummary,
  expansionTeasers,
  industries,
  isDayComplete,
  morningBriefLines,
  SAVE_KEY,
  useGameStore,
} from '@/lib/game-store'
import dynamic from 'next/dynamic'
import { formatClockWithSeconds } from '@productsim/sim'
import { OfficeWorld } from '@/components/OfficeWorld'
import { InGameDialogue } from '@/components/InGameDialogue'
import { StatusSidebar } from '@/components/StatusSidebar'
import { DeskWorkspace } from '@/components/DeskWorkspace'
import { RewardToasts } from '@/components/RewardToasts'
import type { Interactable } from '@/game/office/floors'

// One-shot onboarding cinematics: loaded on demand so they stay out of the
// main bundle. In-gameplay overlays (desk, dialogue) stay static to avoid a
// chunk-load hitch mid-play.
const OpeningEmail = dynamic(() =>
  import('@/components/OpeningEmail').then((m) => m.OpeningEmail),
)
const OpeningArrival = dynamic(() =>
  import('@/components/OpeningArrival').then((m) => m.OpeningArrival),
)

function Shell({
  title,
  children,
  wide = false,
}: {
  title: string
  children: React.ReactNode
  wide?: boolean
}) {
  const resetSave = useGameStore((s) => s.resetSave)
  const step = useGameStore((s) => s.step)

  return (
    <main
      className={`mx-auto flex min-h-screen flex-col gap-6 px-4 py-10 ${wide ? 'max-w-4xl' : 'max-w-3xl'}`}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm uppercase tracking-[0.2em] text-teal-800/70">ProductSim</p>
          <h1 className="text-3xl font-semibold text-slate-900">{title}</h1>
        </div>
        {step !== 'landing' && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear your local save and return to the title screen?')) {
                resetSave()
              }
            }}
            className="shrink-0 rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 hover:border-slate-700"
          >
            Reset save
          </button>
        )}
      </header>
      {children}
    </main>
  )
}

export function GameApp() {
  const step = useGameStore((s) => s.step)
  const state = useGameStore((s) => s.state)
  const pack = useGameStore((s) => s.pack)
  const floorName = useGameStore((s) => s.floorName)
  const activeInteraction = useGameStore((s) => s.activeInteraction)
  const deskOpen = useGameStore((s) => s.deskOpen)
  const eodLines = useGameStore((s) => s.eodLines)
  const startFresh = useGameStore((s) => s.startFresh)
  const resetSave = useGameStore((s) => s.resetSave)
  const submitSetup = useGameStore((s) => s.submitSetup)
  const chooseIndustry = useGameStore((s) => s.chooseIndustry)
  const continueFromEmail = useGameStore((s) => s.continueFromEmail)
  const continueFromArrival = useGameStore((s) => s.continueFromArrival)
  const confirmDecision = useGameStore((s) => s.confirmDecision)
  const continueAfterOffer = useGameStore((s) => s.continueAfterOffer)
  const continueMorning = useGameStore((s) => s.continueMorning)
  const finishWorkDay = useGameStore((s) => s.finishWorkDay)
  const continueFromEod = useGameStore((s) => s.continueFromEod)
  const closeInteraction = useGameStore((s) => s.closeInteraction)
  const setFloorName = useGameStore((s) => s.setFloorName)
  const interactSpot = useGameStore((s) => s.interactSpot)
  const openDesk = useGameStore((s) => s.openDesk)
  const closeDesk = useGameStore((s) => s.closeDesk)
  const setDeskTab = useGameStore((s) => s.setDeskTab)
  const useInventory = useGameStore((s) => s.useInventory)
  const tick = useGameStore((s) => s.tick)
  const [nearby, setNearby] = useState<Interactable | null>(null)

  // Stable reference so the memoised sidebar is not re-rendered by hot
  // parent updates (clock ticks, proximity prompts).
  const openDeskRemote = useCallback(() => openDesk('tasks', { remote: true }), [openDesk])

  const handleOfficeInteract = (item: Interactable) => {
    interactSpot(item)
  }

  // Recovery screen for states that should not occur (missing pack/scene
  // after a bad save or content change) — restart rather than crash.
  const recoveryShell = (
    <Shell title="Loading">
      <button type="button" onClick={startFresh} className="rounded-lg bg-teal-800 px-4 py-2 text-white">
        Restart
      </button>
    </Shell>
  )

  const nearbyPrompt = (item: Interactable) => {
    if (item.kind === 'elevator') return 'E · Take elevator'
    if (item.id === 'kitchen') return 'E · Grab a snack (~15m)'
    if (item.id === 'npc_reception') return 'E · Ask reception (~10m)'
    if (item.id === 'desk_player' || item.kind === 'desk') return 'E · Open desk (Tasks / Email / Slack / Research)'
    if (item.kind === 'npc') return `E · Talk to ${item.label}`
    return `E · ${item.label}`
  }

  // Live hybrid clock (throttle store updates to ~10Hz)
  useEffect(() => {
    if (step !== 'work') return
    let last = performance.now()
    let acc = 0
    let raf = 0
    const loop = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      acc += dt
      if (acc >= 0.1) {
        tick(acc)
        acc = 0
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [step, tick])

  // Desk hotkeys + esc
  useEffect(() => {
    if (step !== 'work') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deskOpen) {
          closeDesk()
          return
        }
        if (activeInteraction) {
          closeInteraction()
          return
        }
      }
      if (activeInteraction) return
      if (e.key === 'f' || e.key === 'F') {
        const el = document.getElementById('game-stage')
        if (!el) return
        if (!document.fullscreenElement) void el.requestFullscreen()
        else void document.exitFullscreen()
        return
      }
      if (['1', '2', '3', '4'].includes(e.key)) {
        const map = { '1': 'tasks', '2': 'email', '3': 'slack', '4': 'research' } as const
        const tab = map[e.key as '1' | '2' | '3' | '4']
        if (deskOpen) setDeskTab(tab)
        else openDesk(tab, { remote: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [
    step,
    deskOpen,
    activeInteraction,
    openDesk,
    closeDesk,
    closeInteraction,
    setDeskTab,
  ])

  if (step === 'landing') {
    return (
      <Shell title="Learn product management by doing the job">
        <p className="text-slate-700">
          Explore a pixel office, work from your desk (email, Slack, research, tasks), and face
          delayed consequences across dense workdays. Not a framework quiz.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startFresh}
            className="w-fit rounded-lg bg-teal-800 px-5 py-3 text-white"
          >
            Begin
          </button>
          <button
            type="button"
            onClick={() => {
              resetSave()
              window.alert('Local save cleared.')
            }}
            className="w-fit rounded-lg border border-slate-400 bg-white px-5 py-3 text-slate-800"
          >
            Clear local save
          </button>
        </div>
        <p className="text-sm text-slate-600">
          Saves locally (`{SAVE_KEY}`). ~8 real minutes per in-game day. UK English.
        </p>
      </Shell>
    )
  }

  if (step === 'setup') {
    return (
      <Shell title="Character setup">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const name = String(data.get('name') ?? '')
            if (name.trim()) submitSetup(name)
          }}
        >
          <label className="block space-y-2">
            <span className="text-sm font-medium">Display name</span>
            <input
              name="name"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="e.g. Alex Heeney"
            />
          </label>
          <button type="submit" className="rounded-lg bg-teal-800 px-4 py-2 text-white">
            Continue
          </button>
        </form>
      </Shell>
    )
  }

  if (step === 'industry') {
    return (
      <Shell title="Choose your startup">
        <p className="text-slate-700">
          Each path has its own interview question pool. Questions are randomised each run.
        </p>
        <div className="grid gap-3">
          {industries.map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => chooseIndustry(ind.id)}
              className="rounded-xl border border-slate-300 bg-white p-4 text-left hover:border-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold">{ind.name}</h2>
                <span className="text-xs uppercase tracking-wide text-slate-500">{ind.depth}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {ind.company} · {ind.product}
              </p>
              <p className="mt-2 text-slate-700">{ind.blurb}</p>
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-600">Coming later: {expansionTeasers.join(' · ')}</p>
      </Shell>
    )
  }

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
    const scene = pack.scenes.find((s) => s.id === 'intro_amira')
    if (!scene) return recoveryShell
    return (
      <Shell title={scene.title}>
        <InGameDialogue
          decisionId="dec_pl_start"
          speaker="Amira · Product Lead"
          body={scene.body}
          onConfirm={(optionId) => confirmDecision('dec_pl_start', optionId)}
          embedded={false}
        />
      </Shell>
    )
  }

  if (step === 'interview_cpo' && pack) {
    const scene = pack.scenes.find((s) => s.id === 'intro_dylan')
    if (!scene) return recoveryShell
    return (
      <Shell title={scene.title}>
        <InGameDialogue
          decisionId="dec_cpo_integrity"
          speaker="Dylan · CPO"
          body={scene.body}
          onConfirm={(optionId) => confirmDecision('dec_cpo_integrity', optionId)}
          embedded={false}
        />
      </Shell>
    )
  }

  if (step === 'offer') {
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

  if (step === 'morning' && pack) {
    const lines = morningBriefLines(state)
    return (
      <Shell title={`Morning — Day ${state.dayIndex + 1}`}>
        <ul className="list-disc space-y-2 pl-5 text-slate-800">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {state.pendingReveals.length > 0 && (
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <h2 className="font-medium">Overnight updates</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
              {state.pendingReveals.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
        )}
        <button
          type="button"
          onClick={continueMorning}
          className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
        >
          Enter the office
        </button>
      </Shell>
    )
  }

  if (step === 'eod' && pack) {
    const dayJustEnded = Math.max(1, state.dayIndex)
    return (
      <Shell title={`End of day ${dayJustEnded}`}>
        <ul className="list-disc space-y-2 pl-5 text-slate-800">
          {(eodLines.length ? eodLines : eodSummary(state)).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <button
          type="button"
          onClick={continueFromEod}
          className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
        >
          Continue
        </button>
      </Shell>
    )
  }

  if (step === 'work' && pack) {
    const scene = activeInteraction?.sceneId
      ? pack.scenes.find((s) => s.id === activeInteraction.sceneId)
      : null

    return (
      <div id="game-stage" className="fixed inset-0 z-10 flex flex-col bg-slate-950 text-slate-100">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-700 bg-slate-900/95 px-3 py-2 text-sm">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-semibold tracking-wide text-teal-300">ProductSim</span>
            <span className="text-slate-400">·</span>
            <span className="truncate">{pack.companyName} HQ</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-xs">{floorName}</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-teal-200">
              {formatClockWithSeconds(state.clockMinutes)}
            </span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
              Day {state.dayIndex + 1}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openDeskRemote}
              className="rounded border border-teal-500/40 bg-teal-500/10 px-2 py-1 text-xs text-teal-100"
            >
              Desk
            </button>
            <button
              type="button"
              onClick={finishWorkDay}
              className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-1 text-xs text-amber-100"
            >
              End day
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear your local save and return to the title screen?')) {
                  resetSave()
                }
              }}
              className="rounded border border-slate-600 px-2 py-1 text-xs text-slate-300"
            >
              Reset
            </button>
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1">
          <div className="relative min-h-0 min-w-0 flex-1">
            <OfficeWorld
              paused={Boolean(activeInteraction) || deskOpen}
              onFloorChange={(_id, name) => setFloorName(name)}
              onPrompt={setNearby}
              onInteract={handleOfficeInteract}
            >
              {!activeInteraction && !deskOpen && nearby && (
                <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 border border-slate-500 bg-slate-900/90 px-4 py-2 text-sm text-slate-100 shadow-lg backdrop-blur">
                  {nearbyPrompt(nearby)}
                </div>
              )}

              {deskOpen && <DeskWorkspace />}

              {activeInteraction && (
                <InGameDialogue
                  mode={activeInteraction.mode}
                  decisionId={activeInteraction.decisionId}
                  speaker={activeInteraction.label}
                  body={activeInteraction.body ?? scene?.body}
                  onConfirm={(optionId) => {
                    if (activeInteraction.mode === 'flavour') {
                      closeInteraction()
                      return
                    }
                    if (activeInteraction.decisionId) {
                      confirmDecision(activeInteraction.decisionId, optionId)
                    }
                  }}
                  onClose={closeInteraction}
                  embedded
                />
              )}

              <RewardToasts />
            </OfficeWorld>
          </div>
          <StatusSidebar
            state={state}
            companyName={pack.companyName}
            pack={pack}
            onOpenDesk={openDeskRemote}
            onUseInventory={useInventory}
          />
        </div>

        <footer className="shrink-0 border-t border-slate-700 bg-slate-900/95 px-3 py-1.5 text-xs text-slate-400">
          WASD move · E interact · Inventory for kit · 1–4 desk tabs (after laptop/phone) · Clock ~8
          min/day · Esc closes
          {isDayComplete(state) ? ' · Day complete' : ''}
        </footer>
      </div>
    )
  }

  if (step === 'debrief') {
    const debrief = buildDebrief(state)
    return (
      <Shell title="Debrief">
        {state.pendingReveals.length > 0 && (
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <h2 className="font-medium">Delayed consequences</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
              {state.pendingReveals.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
        )}
        <section className="space-y-2 rounded-xl border bg-white p-4">
          <h2 className="font-medium">What you optimised for</h2>
          <p className="text-slate-700">
            {debrief.optimisedFor.length ? debrief.optimisedFor.join(', ') : 'No tagged patterns yet'}
          </p>
          <p className="text-sm text-slate-600">
            XP: {state.xp ?? 0} · Quest steps: {debrief.questStepsCompleted ?? 0} · Evidence:{' '}
            {debrief.evidenceCount}
          </p>
          <h2 className="font-medium pt-2">Learning stories</h2>
          <ul className="list-disc space-y-1 pl-5 text-slate-800">
            {debrief.stories.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        <button
          type="button"
          onClick={startFresh}
          className="w-fit rounded-lg bg-teal-800 px-4 py-2 text-white"
        >
          Play again
        </button>
      </Shell>
    )
  }

  return recoveryShell
}
