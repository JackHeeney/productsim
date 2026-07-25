'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import type { Game } from 'phaser'
import type { FloorId, Interactable } from '@/game/office/floors'

type Props = {
  onPrompt: (item: Interactable | null) => void
  onFloorChange: (floorId: FloorId, floorName: string) => void
  onInteract: (item: Interactable) => void
  paused?: boolean
  children?: ReactNode
}

function waitForSize(el: HTMLElement, timeoutMs = 4000): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const measure = () => ({
      w: Math.floor(el.clientWidth),
      h: Math.floor(el.clientHeight),
    })
    const first = measure()
    if (first.w > 32 && first.h > 32) {
      resolve(first)
      return
    }

    let settled = false
    let ro: ResizeObserver | null = null
    let timer = 0

    const settle = (size: { w: number; h: number }) => {
      if (settled) return
      settled = true
      ro?.disconnect()
      window.clearTimeout(timer)
      resolve(size)
    }

    const attempt = () => {
      const next = measure()
      if (next.w > 32 && next.h > 32) settle(next)
    }

    ro = new ResizeObserver(attempt)
    ro.observe(el)
    requestAnimationFrame(attempt)

    // Hard timeout: if the host never reports a usable size (no resize
    // events fire), fall back to a sane default instead of hanging and
    // leaking the observer.
    timer = window.setTimeout(() => {
      const next = measure()
      settle({ w: Math.max(next.w, 640), h: Math.max(next.h, 360) })
    }, timeoutMs)
  })
}

export function OfficeWorld({
  onPrompt,
  onFloorChange,
  onInteract,
  paused,
  children,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Game | null>(null)
  const bridgeRef = useRef({ onPrompt, onFloorChange, onInteract })
  bridgeRef.current = { onPrompt, onFloorChange, onInteract }
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    let cancelled = false
    let ro: ResizeObserver | null = null
    const host = hostRef.current
    if (!host) return

    ;(async () => {
      const size = await waitForSize(host)
      if (cancelled || !hostRef.current) return
      const { createOfficeGame } = await import('@/game/office/OfficeScene')
      if (cancelled || !hostRef.current) return

      const game = createOfficeGame(
        hostRef.current,
        {
          onPrompt: (item) => bridgeRef.current.onPrompt(item),
          onFloorChange: (id, name) => bridgeRef.current.onFloorChange(id, name),
          onInteract: (item) => bridgeRef.current.onInteract(item),
        },
        'lobby',
        size,
      )
      gameRef.current = game

      // Apply any pause requested while Phaser was still booting (e.g. the
      // player opened the desk or a dialogue during the async init).
      if (pausedRef.current) game.scene.pause('OfficeScene')

      ro = new ResizeObserver((entries) => {
        const entry = entries[0]
        if (!entry || !gameRef.current) return
        const { width, height } = entry.contentRect
        if (width < 32 || height < 32) return
        gameRef.current.scale.resize(Math.floor(width), Math.floor(height))
      })
      ro.observe(hostRef.current)
    })()

    return () => {
      cancelled = true
      ro?.disconnect()
      gameRef.current?.destroy(true)
      gameRef.current = null
      if (host) host.innerHTML = ''
    }
  }, [])

  useEffect(() => {
    const game = gameRef.current
    if (!game) return
    if (paused) game.scene.pause('OfficeScene')
    else game.scene.resume('OfficeScene')
  }, [paused])

  return (
    <div className="relative h-full w-full min-h-0 overflow-hidden bg-slate-950">
      <div
        ref={hostRef}
        className="absolute inset-0 h-full w-full [&_canvas]:!block [&_canvas]:!h-full [&_canvas]:!w-full"
      />
      {children}
    </div>
  )
}
