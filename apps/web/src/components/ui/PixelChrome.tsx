'use client'

import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from 'react'
import { ui, uiBtn, type UiBtnVariant } from '@/lib/uiAssets'

const PIXEL: CSSProperties = { imageRendering: 'pixelated' }

export function PixelIcon({
  src,
  alt = '',
  size = 16,
  className = '',
}: {
  src: string
  alt?: string
  size?: number
  className?: string
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`inline-block shrink-0 ${className}`}
      style={PIXEL}
      draggable={false}
    />
  )
}

export function PixelBtn({
  variant = 'primary',
  children,
  className = '',
  style,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: UiBtnVariant
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-8 min-w-[4.5rem] items-center justify-center px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      style={{
        ...PIXEL,
        backgroundImage: `url(${uiBtn(variant)})`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  )
}

export function PixelTab({
  active,
  children,
  onClick,
  className = '',
}: {
  active: boolean
  children: ReactNode
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-2 font-mono text-xs ${
        active ? 'text-teal-200' : 'text-slate-400 hover:text-slate-200'
      } ${className}`}
      style={{
        ...PIXEL,
        backgroundImage: `url(${active ? ui.tabActive : ui.tabInactive})`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {children}
    </button>
  )
}

/** Tiled fill panel with soft frame — for desk / dialogue shells */
export function PixelPanel({
  children,
  className = '',
  style,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`relative border-2 border-slate-600/90 text-slate-100 shadow-2xl ${className}`}
      style={{
        ...PIXEL,
        backgroundColor: '#0f172ae6',
        backgroundImage: `url(${ui.panelFill})`,
        backgroundRepeat: 'repeat',
        backgroundSize: '8px 8px',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/**
 * Dialogue shell matching panel_dialogue.png language (cream card, charcoal
 * bevel) — coded so portrait / text / options can scale. The PNG itself is a
 * fixed 192×72 mock with a baked-in face and must not be stretched as a BG.
 */
export function DialogueChrome({
  children,
  className = '',
  ...rest
}: {
  children: ReactNode
  className?: string
} & HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={`pointer-events-auto relative flex max-h-[56%] flex-col gap-3 p-3 text-slate-900 sm:p-4 ${className}`}
      role="dialog"
      style={{
        ...PIXEL,
        backgroundColor: '#e8edf2',
        border: '4px solid #1e293b',
        boxShadow:
          'inset 2px 2px 0 #94a3b8, inset -2px -2px 0 #0f172a, 6px 6px 0 rgba(15,23,42,.35)',
      }}
      {...rest}
    >
      {children}
    </section>
  )
}

/** Framed portrait slot — matches the left box on panel_dialogue.png */
export function DialoguePortrait({
  src,
  fallbackAccent,
}: {
  src: string | null
  fallbackAccent: string
}) {
  return (
    <div
      className="h-[72px] w-[72px] shrink-0 overflow-hidden sm:h-20 sm:w-20"
      style={{
        ...PIXEL,
        backgroundColor: '#c5d0db',
        border: '3px solid #1e293b',
        boxShadow: 'inset 2px 2px 0 #e2e8f0, inset -2px -2px 0 #64748b',
      }}
      aria-hidden
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={80}
          height={80}
          className="h-full w-full object-cover"
          style={PIXEL}
          draggable={false}
        />
      ) : (
        <div
          className="h-full w-full"
          style={{
            background: `linear-gradient(180deg, ${fallbackAccent} 0 28%, #e8b898 28% 55%, ${fallbackAccent} 55% 100%)`,
          }}
        />
      )}
    </div>
  )
}

/** Nameplate pill — matches the header bar on panel_dialogue.png */
export function DialogueNameplate({
  role,
  name,
  accent,
}: {
  role: string
  name: string
  accent: string
}) {
  return (
    <div
      className="inline-flex max-w-full flex-col gap-0.5 px-3 py-1"
      style={{
        ...PIXEL,
        backgroundColor: '#f8fafc',
        border: '2px solid #1e293b',
        borderRadius: 999,
        boxShadow: 'inset 0 -2px 0 #cbd5e1',
      }}
    >
      <p
        className="truncate text-[9px] font-bold uppercase tracking-[0.18em]"
        style={{ color: accent }}
      >
        {role}
      </p>
      <p className="truncate text-sm font-semibold leading-none text-slate-900">{name}</p>
    </div>
  )
}

/**
 * Reward toast matching toast_new_task.png language — coded so text can wrap.
 * The PNG is a fixed mock with baked bars/buttons; do not stretch it as a BG.
 */
export function ToastChrome({
  children,
  title = 'Reward',
}: {
  children: ReactNode
  title?: string
}) {
  return (
    <div
      className="animate-[emailIn_0.25s_ease-out] w-[min(22rem,calc(100vw-2rem))] overflow-hidden font-mono text-sm text-slate-900"
      style={{
        ...PIXEL,
        backgroundColor: '#e8edf2',
        border: '3px solid #1e293b',
        boxShadow:
          'inset 2px 2px 0 #f8fafc, inset -2px -2px 0 #94a3b8, 4px 4px 0 rgba(15,23,42,.4)',
      }}
      role="status"
    >
      <div
        className="flex items-center justify-between gap-2 border-b-2 border-slate-800 px-3 py-1.5"
        style={{ backgroundColor: '#f1f5f9' }}
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
          {title}
        </p>
        <span
          className="inline-flex h-4 w-4 items-center justify-center text-[10px] font-bold text-slate-500"
          style={{ border: '1px solid #64748b', backgroundColor: '#e2e8f0' }}
          aria-hidden
        >
          ×
        </span>
      </div>
      <div className="px-3 py-2.5">{children}</div>
    </div>
  )
}
