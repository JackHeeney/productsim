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
    const started = Date.now()
    const ro = new ResizeObserver(() => {
      const next = measure()
      if (next.w > 32 && next.h > 32) {
        ro.disconnect()
        resolve(next)
      } else if (Date.now() - started > timeoutMs) {
        ro.disconnect()
        resolve({ w: Math.max(next.w, 640), h: Math.max(next.h, 360) })
      }
    })
    ro.observe(el)
    requestAnimationFrame(() => {
      const next = measure()
      if (next.w > 32 && next.h > 32) {
        ro.disconnect()
        resolve(next)
      }
    })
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
