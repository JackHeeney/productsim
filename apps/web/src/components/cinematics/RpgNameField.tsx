'use client'

import { useEffect, useRef, useState } from 'react'
import { sfxConfirm, sfxType } from './sfx'

type Props = {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  maxLength?: number
  placeholder?: string
  autoFocus?: boolean
}

/** Pixel RPG-style name entry with blinking caret and typing ticks. */
export function RpgNameField({
  value,
  onChange,
  onSubmit,
  maxLength = 20,
  placeholder = 'Type your name…',
  autoFocus = true,
}: Props) {
  const ref = useRef<HTMLInputElement>(null)
  const [blink, setBlink] = useState(true)

  useEffect(() => {
    if (autoFocus) ref.current?.focus()
  }, [autoFocus])

  useEffect(() => {
    const id = window.setInterval(() => setBlink((b) => !b), 480)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="w-full max-w-md">
      <label className="sr-only" htmlFor="rpg-name">
        Display name
      </label>
      <div
        className="relative rounded-sm border-2 border-slate-800 bg-[#f2f1ec] px-3 py-3 shadow-[inset_0_0_0_1px_#94a3b8]"
        style={{ imageRendering: 'pixelated' }}
        onClick={() => ref.current?.focus()}
      >
        <div className="flex min-h-[1.5rem] items-center font-mono text-lg tracking-wide text-slate-900">
          <span className={value ? '' : 'text-slate-400'}>{value || placeholder}</span>
          <span
            className="ml-0.5 inline-block h-5 w-[2px] bg-slate-800"
            style={{ opacity: blink ? 1 : 0 }}
            aria-hidden
          />
        </div>
        <input
          id="rpg-name"
          ref={ref}
          value={value}
          maxLength={maxLength}
          autoComplete="nickname"
          className="absolute inset-0 cursor-text opacity-0"
          onChange={(e) => {
            const next = e.target.value.replace(/[^\w\s'-]/g, '').slice(0, maxLength)
            if (next.length > value.length) sfxType()
            onChange(next)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim()) {
              e.preventDefault()
              sfxConfirm()
              onSubmit()
            }
          }}
        />
      </div>
      <p className="mt-2 text-center text-[11px] uppercase tracking-[0.2em] text-slate-400">
        Enter to confirm
      </p>
    </div>
  )
}
