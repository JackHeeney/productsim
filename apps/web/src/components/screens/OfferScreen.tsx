'use client'

import { useMemo, useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { portraitUrl, type PortraitEmotion } from '@/lib/portraits'
import { InGameDialogue } from '@/components/InGameDialogue'
import { sfxConfirm, sfxClick } from '@/components/cinematics/sfx'

type Phase = 'ringing' | 'talk' | 'done'
type SpeakerId = 'caller' | 'player'

type Beat = {
  speaker: SpeakerId
  text: string
  emotion?: PortraitEmotion
}

export function OfferScreen() {
  const state = useGameStore((s) => s.state)
  const pack = useGameStore((s) => s.pack)
  const continueAfterOffer = useGameStore((s) => s.continueAfterOffer)
  const resetSave = useGameStore((s) => s.resetSave)

  const offered = state.hireResult === 'offer'
  const company = pack?.companyName ?? 'the company'
  const product = pack?.productName ?? 'the product'
  const name = state.player.name || 'there'

  const callerShort = offered ? 'Amira' : 'Dylan'
  const callerLabel = offered ? 'Amira · Product Lead' : 'Dylan · CPO'

  const beats: Beat[] = useMemo(
    () =>
      offered
        ? [
            {
              speaker: 'caller',
              emotion: 'pleased',
              text: `Hey ${name} — it's ${callerShort}. Got a minute?`,
            },
            {
              speaker: 'player',
              emotion: 'pleased',
              text: 'Yeah — how did the interviews go?',
            },
            {
              speaker: 'caller',
              emotion: 'pleased',
              text: `Great news. We'd like to offer you Associate Product Manager on ${product}.`,
            },
            {
              speaker: 'player',
              emotion: 'pleased',
              text: "That's amazing. When would you need me?",
            },
            {
              speaker: 'caller',
              emotion: 'pleased',
              text: `Can you start next week? We'll ease you in across three dense days — desk, quests, the full office.`,
            },
            {
              speaker: 'player',
              emotion: 'pleased',
              text: "I can do next week. Thanks — I won't let you down.",
            },
            {
              speaker: 'caller',
              emotion: 'pleased',
              text: `Congratulations, ${name}. Welcome to ${company}.`,
            },
          ]
        : [
            {
              speaker: 'caller',
              emotion: 'concerned',
              text: `Hi ${name}, it's ${callerShort}. Thanks for making time.`,
            },
            {
              speaker: 'player',
              emotion: 'concerned',
              text: 'Of course. How are you thinking about the role?',
            },
            {
              speaker: 'caller',
              emotion: 'firm',
              text: "We're not moving forward this time — but it was a strong showing.",
            },
            {
              speaker: 'player',
              emotion: 'tired',
              text: 'Appreciate the honesty. Anything I should work on?',
            },
            {
              speaker: 'caller',
              emotion: 'neutral',
              text: 'Lean harder into evidence-led judgement. Come try again when you are ready.',
            },
          ],
    [offered, name, callerShort, product, company],
  )

  const [phase, setPhase] = useState<Phase>('ringing')
  const [lineIndex, setLineIndex] = useState(0)
  const beat = beats[lineIndex] ?? beats[0]
  const dialogueSpeaker =
    beat.speaker === 'caller' ? callerLabel : `You · ${name}`

  const advance = () => {
    if (lineIndex < beats.length - 1) {
      sfxClick()
      setLineIndex((i) => i + 1)
    } else {
      setPhase('done')
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden text-slate-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/img/environment/interiors/apartment_evening.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-slate-950/40" />

      <header className="relative z-20 flex justify-end px-4 pt-4">
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Clear your local save and return to the title screen?')) {
              resetSave()
            }
          }}
          className="rounded-sm border border-slate-500/70 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-200"
        >
          Reset save
        </button>
      </header>

      <div className="relative z-20 flex flex-1 flex-col items-center justify-end gap-5 px-4 pb-6 pt-4 sm:justify-center">
        {/* Clean CSS phone — no cutout plate */}
        <div
          className="relative w-[190px] shrink-0 sm:w-[220px]"
          style={{ aspectRatio: '9 / 16' }}
        >
          <div className="absolute inset-0 rounded-[1.75rem] border-[3px] border-slate-950 bg-slate-800 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            <div className="absolute left-1/2 top-2 h-1.5 w-14 -translate-x-1/2 rounded-full bg-slate-950" />
            <div className="absolute inset-[7px] flex flex-col items-center justify-between overflow-hidden rounded-[1.35rem] bg-[#0b1220] px-3 py-4">
              <div className="w-full text-center">
                <p className="text-[9px] uppercase tracking-[0.28em] text-teal-300/90">
                  {phase === 'ringing' ? 'Incoming call' : 'On a call'}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-50">
                  {phase === 'ringing'
                    ? callerShort
                    : beat.speaker === 'caller'
                      ? callerShort
                      : name}
                </p>
                <p className="text-[10px] text-slate-500">
                  {phase === 'ringing' || beat.speaker === 'caller'
                    ? offered
                      ? `${company} · Product`
                      : `${company} · Leadership`
                    : 'You'}
                </p>
              </div>

              <div className="flex items-end justify-center gap-2 py-3">
                {phase === 'ringing' ? (
                  <Avatar
                    src={portraitUrl(callerLabel, offered ? 'pleased' : 'concerned')}
                    active
                    size={92}
                  />
                ) : (
                  <>
                    <Avatar
                      src={portraitUrl(
                        callerLabel,
                        beat.speaker === 'caller'
                          ? (beat.emotion ?? 'pleased')
                          : offered
                            ? 'pleased'
                            : 'concerned',
                      )}
                      active={beat.speaker === 'caller'}
                      size={beat.speaker === 'caller' ? 88 : 64}
                    />
                    <Avatar
                      src={portraitUrl(
                        'player',
                        beat.speaker === 'player' ? (beat.emotion ?? 'neutral') : 'neutral',
                      )}
                      active={beat.speaker === 'player'}
                      size={beat.speaker === 'player' ? 88 : 64}
                    />
                  </>
                )}
              </div>

              {phase === 'ringing' ? (
                <button
                  type="button"
                  onClick={() => {
                    sfxClick()
                    setPhase('talk')
                  }}
                  className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white"
                >
                  Answer
                </button>
              ) : (
                <div className="flex gap-3 pb-1 opacity-70">
                  <span className="h-8 w-8 rounded-full bg-rose-700/80" />
                  <span className="h-8 w-8 rounded-full bg-emerald-600/80" />
                  <span className="h-8 w-8 rounded-full bg-slate-700" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Real in-game dialogue chrome */}
        <div className="w-full max-w-2xl [&_section]:max-h-[min(40vh,20rem)] [&_section]:w-full">
          {phase === 'ringing' && (
            <InGameDialogue
              mode="flavour"
              speaker={callerLabel}
              body={`${callerShort} is calling…`}
              onConfirm={() => setPhase('talk')}
              embedded={false}
            />
          )}

          {phase === 'talk' && (
            <InGameDialogue
              key={`${lineIndex}-${beat.speaker}`}
              mode="flavour"
              speaker={dialogueSpeaker}
              body={beat.text}
              onConfirm={advance}
              embedded={false}
            />
          )}

          {phase === 'done' && (
            <InGameDialogue
              mode="flavour"
              speaker={offered ? callerLabel : `You · ${name}`}
              body={
                offered
                  ? `You're in. Start next week at ${company} — APM on ${product}.`
                  : 'Not this round — try again when you are ready.'
              }
              onConfirm={() => {
                sfxConfirm()
                continueAfterOffer()
              }}
              embedded={false}
            />
          )}
        </div>
      </div>
    </main>
  )
}

function Avatar({
  src,
  active,
  size,
}: {
  src: string | null
  active: boolean
  size: number
}) {
  return (
    <div
      className={`overflow-hidden rounded-full border-2 bg-slate-800 transition-all duration-300 ${
        active ? 'border-teal-400 opacity-100' : 'border-slate-600 opacity-45'
      }`}
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover object-top"
          style={{ imageRendering: 'pixelated' }}
        />
      ) : null}
    </div>
  )
}
