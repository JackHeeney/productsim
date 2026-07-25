'use client'

import { useEffect, useState } from 'react'
import { AliveStage } from '@/components/cinematics/AliveStage'
import { useTypewriter } from '@/components/cinematics/useTypewriter'
import { sfxClick, sfxConfirm, sfxType } from '@/components/cinematics/sfx'

type Props = {
  playerName: string
  companyName: string
  productName: string
  onContinue: () => void
}

/** Personal inbox — arrives before you travel to the office. */
export function OpeningEmail({ playerName, companyName, productName, onContinue }: Props) {
  const domain = companyName.toLowerCase().replace(/\s+/g, '')
  const body = [
    `Hi ${playerName || 'there'},`,
    '',
    `Good news — we'd like you to interview for Associate Product Manager on ${productName} at ${companyName}.`,
    '',
    'Please come to our office for conversations with the Product Lead and CPO. Come ready to reason about trade-offs, not recite frameworks.',
    '',
    '— Talent Ops',
  ].join('\n')

  const [started, setStarted] = useState(false)
  const [cursorDone, setCursorDone] = useState(false)
  const { visible, done, skip } = useTypewriter(body, 16, started)

  useEffect(() => {
    const t = window.setTimeout(() => setStarted(true), 500)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!started || !done) return
    const t = window.setTimeout(() => setCursorDone(true), 600)
    return () => window.clearTimeout(t)
  }, [started, done])

  useEffect(() => {
    if (!started || done) return
    if (visible.length % 4 === 0) sfxType()
  }, [visible, started, done])

  const ready = done && cursorDone

  return (
    <AliveStage
      overlay={
        <div className="flex min-h-screen items-center justify-center px-4 py-10">
          <div className="relative w-full max-w-xl">
            <p className="mb-2 text-center text-[11px] uppercase tracking-[0.3em] text-teal-300/80">
              Inbox · New message
            </p>

            <div className="ps-crt-bezel relative overflow-hidden animate-[emailIn_0.7s_ease-out]">
              <div className="ps-crt-scanlines" />
              <div className="ps-crt-vignette" />
              <div className="ps-crt-glass" />

              <article className="relative z-10 bg-[#0b1220] text-slate-100">
                <header className="flex items-center gap-2 border-b border-slate-700 bg-slate-900/90 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs text-slate-400">
                    mail · recruiting@{domain}.example
                  </span>
                </header>

                <div className="space-y-4 px-5 py-6">
                  <div className="space-y-1 text-sm text-slate-400">
                    <p>
                      <span className="text-slate-500">From:</span> Talent · {companyName}
                    </p>
                    <p>
                      <span className="text-slate-500">To:</span> {playerName || 'You'}
                    </p>
                    <p>
                      <span className="text-slate-500">Subject:</span>{' '}
                      <span className="text-slate-100">
                        Interview invitation — {productName}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!done) skip()
                    }}
                    className="w-full border-t border-slate-800 pt-4 text-left text-[15px] leading-relaxed text-slate-200"
                  >
                    <pre className="whitespace-pre-wrap font-sans">
                      {visible}
                      {!done && (
                        <span
                          className="ml-0.5 inline-block h-4 w-[2px] bg-teal-300 align-middle"
                          style={{ animation: 'caretBlink 0.9s step-end infinite' }}
                        />
                      )}
                    </pre>
                  </button>

                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => {
                      sfxConfirm()
                      onContinue()
                    }}
                    className="w-full rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white transition enabled:hover:bg-teal-600 disabled:opacity-40"
                  >
                    Head to {companyName}
                  </button>
                </div>
              </article>
            </div>

            <button
              type="button"
              onClick={() => {
                sfxClick()
                skip()
                setCursorDone(true)
              }}
              className="mt-3 w-full text-center text-[11px] uppercase tracking-widest text-slate-500"
            >
              Skip typing
            </button>
          </div>
        </div>
      }
    >
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-950" />
      {/* Soft “home desk” hint — no reception props */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-800/80 to-transparent" />
    </AliveStage>
  )
}
