'use client'

import { useEffect, useState, type CSSProperties } from 'react'

/** Character sheet: 4×4 of 32×32, margin 2, spacing 2 (matches Phaser load). */
const FRAME = 32
const MARGIN = 2
const SPACING = 2
const CELL = FRAME + SPACING

export type WalkFacing = 'right' | 'left' | 'up' | 'down'

const WALK_FRAMES: Record<WalkFacing, number[]> = {
  down: [2, 3],
  left: [4, 5],
  right: [6, 7],
  up: [8, 9],
}

type Props = {
  /** Path under /img/characters/sprites/ */
  sheetSrc?: string
  facing?: WalkFacing
  /** Scale of the 32px frame on screen */
  scale?: number
  /** Frames per second while walking */
  fps?: number
  walking?: boolean
  className?: string
  style?: CSSProperties
}

function frameOffset(index: number) {
  const col = index % 4
  const row = Math.floor(index / 4)
  return {
    x: MARGIN + col * CELL,
    y: MARGIN + row * CELL,
  }
}

/** Displays a walking cycle from the ProductSim character sprite sheet. */
export function PixelWalker({
  sheetSrc = '/img/characters/sprites/char_player_01_32.png',
  facing = 'right',
  scale = 3,
  fps = 8,
  walking = true,
  className = '',
  style,
}: Props) {
  const frames = WALK_FRAMES[facing]
  const [fi, setFi] = useState(0)

  useEffect(() => {
    if (!walking) {
      setFi(0)
      return
    }
    const id = window.setInterval(() => {
      setFi((n) => (n + 1) % frames.length)
    }, 1000 / fps)
    return () => window.clearInterval(id)
  }, [walking, fps, frames.length])

  const frame = frames[walking ? fi : 0]
  const { x, y } = frameOffset(frame)
  const size = FRAME * scale
  const sheet = 138 * scale // authored sheet size

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        imageRendering: 'pixelated',
        backgroundImage: `url(${sheetSrc})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${sheet}px ${sheet}px`,
        backgroundPosition: `-${x * scale}px -${y * scale}px`,
        ...style,
      }}
      aria-hidden
    />
  )
}
