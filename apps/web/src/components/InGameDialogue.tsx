'use client'

import { useCallback, useEffect, useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { portraitUrl } from '@/lib/portraits'
import {
  DialogueChrome,
  DialogueNameplate,
  DialoguePortrait,
  PixelBtn,
} from '@/components/ui/PixelChrome'

type Props = {
  decisionId?: string
  speaker: string
  body?: string
  mode?: 'decision' | 'flavour'
  onConfirm: (optionId?: string) => void
  onClose?: () => void
  embedded?: boolean
  /** Flavour-mode primary button label (default: Continue). */
  continueLabel?: string
}

const TYPE_MS = 22

function roleFromSpeaker(speaker: string) {
  const s = speaker.toLowerCase()
  if (s === 'you' || s.startsWith('you ·') || s.startsWith('player')) return 'YOU'
  if (s.includes('priya') || s.includes('eng lead') || s.includes('engineering')) {
    return 'ENGINEERING LEAD'
  }
  if (s.includes('dylan') || s.includes('cpo')) return 'CPO'
  if (s.includes('amira') || s.includes('product lead')) return 'PRODUCT LEAD'
  if (s.includes('jordan') || s.includes('support')) return 'SUPPORT'
  if (s.includes('sam') || s.includes('reception')) return 'RECEPTION'
  if (
    s.includes('kitchen') ||
    s.includes('plaza') ||
    s.includes('desk') ||
    s.includes('war') ||
    s.includes('board')
  ) {
    return 'OFFICE'
  }
  return 'COLLEAGUE'
}

export function InGameDialogue({
  decisionId,
  speaker,
  body,
  mode = 'decision',
  onConfirm,
  onClose,
  embedded = true,
  continueLabel = 'Continue',
}: Props) {
  const pack = useGameStore((s) => s.pack)
  const selectedOptionId = useGameStore((s) => s.selectedOptionId)
  const selectOption = useGameStore((s) => s.selectOption)
  const decision =
    mode === 'decision' && decisionId
      ? pack?.decisions.find((d) => d.id === decisionId)
      : undefined
  const isFlavour = mode === 'flavour' || !decision
  const role = roleFromSpeaker(speaker)
  const speakerName = speaker.split('·')[0]?.trim() || speaker
  const accent = role.includes('YOU')
    ? '#b45309'
    : role.includes('ENG')
      ? '#b45309'
      : role.includes('CPO')
        ? '#475569'
        : role.includes('SUPPORT')
          ? '#be185d'
          : role.includes('RECEPTION')
            ? '#be123c'
            : role.includes('OFFICE')
              ? '#0369a1'
              : '#0f766e'

  const fullBody = body ?? ''
  const [typedLen, setTypedLen] = useState(0)
  const typing = fullBody.length > 0 && typedLen < fullBody.length
  const visibleBody = fullBody.slice(0, typedLen)
  const portrait =
    role === 'YOU'
      ? portraitUrl('player', 'neutral')
      : portraitUrl(speaker, 'neutral')

  useEffect(() => {
    setTypedLen(0)
  }, [fullBody, speaker, decisionId, mode])

  useEffect(() => {
    if (!fullBody || typedLen >= fullBody.length) return
    const id = window.setTimeout(() => setTypedLen((n) => n + 1), TYPE_MS)
    return () => window.clearTimeout(id)
  }, [fullBody, typedLen])

  const skipTyping = useCallback(() => {
    if (typing) setTypedLen(fullBody.length)
  }, [typing, fullBody.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if (e.key === 'Escape') {
        e.preventDefault()
        onClose?.()
        return
      }

      if (typing) {
        // Space / Enter skip typewriter and show the full line instantly.
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          skipTyping()
        }
        return
      }

      if (isFlavour) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onConfirm()
        }
        return
      }

      if (!decision) return

      const num = Number(e.key)
      if (num >= 1 && num <= decision.options.length) {
        e.preventDefault()
        selectOption(decision.options[num - 1].id)
        return
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const idx = decision.options.findIndex((o) => o.id === selectedOptionId)
        let next = 0
        if (idx < 0) next = e.key === 'ArrowDown' ? 0 : decision.options.length - 1
        else
          next =
            e.key === 'ArrowDown'
              ? (idx + 1) % decision.options.length
              : (idx - 1 + decision.options.length) % decision.options.length
        selectOption(decision.options[next].id)
        return
      }

      if (e.key === 'Enter') {
        e.preventDefault()
        const id = selectedOptionId ?? decision.options[0]?.id
        if (id) onConfirm(id)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [
    decision,
    isFlavour,
    selectedOptionId,
    selectOption,
    onConfirm,
    onClose,
    typing,
    skipTyping,
  ])

  if (!isFlavour && !decision) return null

  const panel = (
    <DialogueChrome
      className={embedded ? '' : ''}
      aria-label={isFlavour ? `Looking at ${speaker}` : `Conversation with ${speaker}`}
    >
      {/* Speech row — same composition as panel_dialogue.png */}
      <div className="flex items-start gap-3">
        <DialoguePortrait src={portrait} fallbackAccent={accent} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <DialogueNameplate role={role} name={speakerName} accent={accent} />
            {onClose && (
              <PixelBtn
                variant="secondary"
                onClick={onClose}
                className="!min-h-7 !min-w-0 px-2 text-[10px] uppercase tracking-wide"
              >
                Esc
              </PixelBtn>
            )}
          </div>
          {fullBody && (
            <button
              type="button"
              onClick={skipTyping}
              className="relative w-full px-1 py-1 text-left text-sm leading-relaxed text-slate-800"
              aria-live="polite"
              style={{ imageRendering: 'auto' }}
            >
              <span>
                {visibleBody}
                {typing && (
                  <span
                    className="ml-0.5 inline-block h-[1em] w-[0.45em] translate-y-[0.1em] animate-pulse align-baseline"
                    style={{ background: accent }}
                    aria-hidden
                  />
                )}
              </span>
              {!typing && isFlavour && (
                <span
                  className="absolute bottom-0 right-1 text-xs font-bold text-slate-500"
                  aria-hidden
                >
                  ▾
                </span>
              )}
              <span className="sr-only">{fullBody}</span>
            </button>
          )}
        </div>
      </div>

      {typing ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-800/80 pt-2 text-[11px] text-slate-600">
          <span>Enter · Skip</span>
          <PixelBtn variant="primary" onClick={skipTyping}>
            Skip
          </PixelBtn>
        </div>
      ) : isFlavour ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-800/80 pt-2 text-[11px] text-slate-600">
          <span>Enter · {continueLabel} · Esc</span>
          <PixelBtn variant="success" onClick={() => onConfirm()}>
            {continueLabel}
          </PixelBtn>
        </div>
      ) : decision ? (
        <>
          <p className="border-t-2 border-slate-800/80 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
            Your reply
          </p>

          <ul className="min-h-0 space-y-1.5 overflow-y-auto">
            {decision.options.map((opt, i) => {
              const selected = selectedOptionId === opt.id
              return (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => selectOption(opt.id)}
                    className="flex w-full items-start gap-3 px-2.5 py-2 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    style={{
                      imageRendering: 'pixelated',
                      backgroundColor: selected ? '#dbeafe' : '#f8fafc',
                      border: selected ? '3px solid #1d4ed8' : '2px solid #1e293b',
                      boxShadow: selected
                        ? 'inset 0 -2px 0 #93c5fd'
                        : 'inset 0 -2px 0 #cbd5e1',
                    }}
                  >
                    <span
                      className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-bold text-white"
                      style={{
                        background: selected ? '#1d4ed8' : '#1e293b',
                        border: '1px solid #0f172a',
                      }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-slate-800">{opt.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-800/80 pt-2 text-[11px] text-slate-600">
            <span>
              1–{decision.options.length} · ↑↓ · Enter · Esc
            </span>
            <PixelBtn
              variant="primary"
              disabled={!selectedOptionId}
              onClick={() => onConfirm(selectedOptionId ?? undefined)}
            >
              Reply
            </PixelBtn>
          </div>
        </>
      ) : null}
    </DialogueChrome>
  )

  if (!embedded) return panel
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 sm:p-4">
      {panel}
    </div>
  )
}
