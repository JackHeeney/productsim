'use client'

import { useCallback, useEffect, useState } from 'react'
import { useGameStore } from '@/lib/game-store'
import { portraitUrl } from '@/lib/portraits'

type Props = {
  decisionId?: string
  speaker: string
  body?: string
  mode?: 'decision' | 'flavour'
  onConfirm: (optionId?: string) => void
  onClose?: () => void
  embedded?: boolean
}

const TYPE_MS = 22

function roleFromSpeaker(speaker: string) {
  const s = speaker.toLowerCase()
  if (s.includes('priya') || s.includes('eng')) return 'ENGINEERING LEAD'
  if (s.includes('dylan') || s.includes('cpo')) return 'CPO'
  if (s.includes('amira') || s.includes('product')) return 'PRODUCT LEAD'
  if (s.includes('sam') || s.includes('reception')) return 'RECEPTION'
  if (s.includes('kitchen') || s.includes('plaza') || s.includes('desk') || s.includes('war') || s.includes('board')) {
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
}: Props) {
  const pack = useGameStore((s) => s.pack)
  const selectedOptionId = useGameStore((s) => s.selectedOptionId)
  const selectOption = useGameStore((s) => s.selectOption)
  const decision = mode === 'decision' && decisionId
    ? pack?.decisions.find((d) => d.id === decisionId)
    : undefined
  const isFlavour = mode === 'flavour' || !decision
  const role = roleFromSpeaker(speaker)
  const accent = role.includes('ENG')
    ? '#e9a319'
    : role.includes('CPO')
      ? '#94a3b8'
      : role.includes('RECEPTION')
        ? '#db7c8e'
        : role.includes('OFFICE')
          ? '#7dd3fc'
          : '#2a9d8f'

  const fullBody = body ?? ''
  const [typedLen, setTypedLen] = useState(0)
  const typing = fullBody.length > 0 && typedLen < fullBody.length
  const visibleBody = fullBody.slice(0, typedLen)
  const portrait = portraitUrl(speaker, 'neutral')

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
    <section
      className={`pointer-events-auto flex max-h-[52%] flex-col gap-3 border border-slate-500/80 bg-slate-900/92 p-3 text-slate-100 shadow-2xl backdrop-blur-md sm:p-4 ${
        embedded ? '' : 'rounded-lg'
      }`}
      role="dialog"
      aria-label={isFlavour ? `Looking at ${speaker}` : `Conversation with ${speaker}`}
      style={{ imageRendering: 'auto' }}
    >
      <div className="flex gap-3">
        <div
          className="h-16 w-16 shrink-0 overflow-hidden border-2 border-slate-600 bg-slate-800 sm:h-20 sm:w-20"
          style={{
            imageRendering: 'pixelated',
            boxShadow: 'inset -4px -4px 0 rgba(0,0,0,.35)',
            background: portrait
              ? undefined
              : `linear-gradient(180deg, ${accent} 0 28%, #e8b898 28% 55%, ${accent} 55% 100%)`,
          }}
          aria-hidden
        >
          {portrait && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portrait}
              alt=""
              width={80}
              height={80}
              className="h-full w-full object-cover"
              style={{ imageRendering: 'pixelated' }}
              draggable={false}
            />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p
                className="text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{ color: accent }}
              >
                {role}
              </p>
              <h2 className="truncate text-base font-semibold text-white sm:text-lg">
                {speaker.split('·')[0].trim()}
              </h2>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-slate-500 px-2 py-1 text-[10px] uppercase tracking-wide text-slate-300"
              >
                Esc
              </button>
            )}
          </div>
          {fullBody && (
            <button
              type="button"
              onClick={skipTyping}
              className="w-full rounded border border-slate-600/80 bg-slate-950/50 px-3 py-2 text-left text-sm leading-relaxed text-slate-100"
              aria-live="polite"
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
              <span className="sr-only">{fullBody}</span>
            </button>
          )}
        </div>
      </div>

      {typing ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-600/80 pt-2 text-[11px] text-slate-400">
          <span>Enter · Skip</span>
          <button
            type="button"
            onClick={skipTyping}
            className="rounded px-3 py-1.5 text-xs font-semibold text-slate-950"
            style={{ background: accent }}
          >
            Skip
          </button>
        </div>
      ) : isFlavour ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-600/80 pt-2 text-[11px] text-slate-400">
          <span>Enter · Continue · Esc</span>
          <button
            type="button"
            onClick={() => onConfirm()}
            className="rounded px-3 py-1.5 text-xs font-semibold text-slate-950"
            style={{ background: accent }}
          >
            Continue
          </button>
        </div>
      ) : decision ? (
        <>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Your reply · {decision.prompt}
          </p>

          <ul className="min-h-0 space-y-1.5 overflow-y-auto">
            {decision.options.map((opt, i) => {
              const selected = selectedOptionId === opt.id
              return (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => selectOption(opt.id)}
                    className={`flex w-full items-start gap-3 rounded border px-3 py-2 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
                      selected
                        ? 'border-teal-400 bg-teal-500/20'
                        : 'border-slate-600 bg-slate-800/70 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-xs font-bold text-slate-950"
                      style={{ background: accent }}
                    >
                      {i + 1}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-600/80 pt-2 text-[11px] text-slate-400">
            <span>1–{decision.options.length} · ↑↓ · Enter · Esc</span>
            <button
              type="button"
              disabled={!selectedOptionId}
              onClick={() => onConfirm(selectedOptionId ?? undefined)}
              className="rounded px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
              style={{ background: selectedOptionId ? accent : undefined }}
            >
              Reply
            </button>
          </div>
        </>
      ) : null}
    </section>
  )

  if (!embedded) return panel
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3 sm:p-4">{panel}</div>
  )
}
