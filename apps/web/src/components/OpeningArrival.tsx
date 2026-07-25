'use client'

import { useEffect, useState, type CSSProperties } from 'react'

type Props = {
  companyName: string
  onEnter: () => void
}

type Phase = 'settle' | 'doors' | 'walk' | 'inside'

type BgTower = {
  left: string
  height: number
  width: number
  delay: number
  lit: readonly number[]
}

const BG_TOWERS: readonly BgTower[] = [
  { left: '2%', height: 220, width: 44, delay: 0, lit: [1, 4, 7, 11, 14] },
  { left: '9%', height: 280, width: 52, delay: 0.4, lit: [0, 3, 5, 9, 12, 16] },
  { left: '18%', height: 190, width: 40, delay: 0.8, lit: [2, 6, 8, 13] },
  { left: '78%', height: 240, width: 48, delay: 0.2, lit: [1, 5, 8, 12, 15] },
  { left: '86%', height: 300, width: 56, delay: 0.6, lit: [0, 2, 7, 10, 14, 18] },
  { left: '94%', height: 200, width: 38, delay: 1.0, lit: [3, 6, 9, 11] },
]

type Pedestrian = {
  top: number
  color: string
  duration: number
  delay: number
  scale: number
  reverse?: boolean
}

const PEDESTRIANS: readonly Pedestrian[] = [
  { top: 18, color: '#db7c8e', duration: 14, delay: 0, scale: 1 },
  { top: 34, color: '#e9a319', duration: 11, delay: 2.5, scale: 0.9, reverse: true },
  { top: 10, color: '#5eb89a', duration: 16, delay: 5, scale: 0.85 },
  { top: 42, color: '#8a9a5b', duration: 13, delay: 7.5, scale: 0.95, reverse: true },
  { top: 26, color: '#6366f1', duration: 12, delay: 1.2, scale: 0.88 },
]

function WindowGrid({
  cols,
  rows,
  litEvery,
  seed = 0,
}: {
  cols: number
  rows: number
  litEvery?: number
  seed?: number
}) {
  return (
    <div
      className="absolute inset-x-[10%] top-[8%] grid gap-[3px]"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: cols * rows }).map((_, i) => {
        const lit =
          litEvery != null
            ? i % litEvery === seed % Math.max(litEvery, 1)
            : (i * 7 + seed) % 5 !== 0 && (i * 3 + seed) % 4 !== 0
        return (
          <div
            key={i}
            className={`aspect-square border border-slate-950/80 ${
              lit ? 'bg-amber-200/75' : 'bg-sky-950/90'
            }`}
          />
        )
      })}
    </div>
  )
}

function PixelPerson({
  shirt,
  className = '',
  style,
}: {
  shirt: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={`relative ${className}`} style={{ imageRendering: 'pixelated', ...style }}>
      <div className="mx-auto h-[5px] w-[10px] rounded-sm bg-[#3b2f2f]" />
      <div className="mx-auto h-[7px] w-[8px] bg-[#e8b898]" />
      <div className="mx-auto h-[12px] w-[14px]" style={{ backgroundColor: shirt }} />
      <div className="mx-auto flex w-[14px] justify-between">
        <div className="h-[10px] w-[5px] bg-[#334155]" />
        <div className="h-[10px] w-[5px] bg-[#334155]" />
      </div>
    </div>
  )
}

function Tree({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center ${className}`} style={{ imageRendering: 'pixelated' }}>
      <div className="relative h-10 w-12">
        <div className="absolute bottom-2 left-1/2 h-8 w-8 -translate-x-1/2 rounded-full bg-[#2d6b42]" />
        <div className="absolute bottom-4 left-0 h-6 w-6 rounded-full bg-[#3f8f5a]" />
        <div className="absolute bottom-4 right-0 h-6 w-6 rounded-full bg-[#3f8f5a]" />
        <div className="absolute bottom-6 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-[#4f9a55]" />
      </div>
      <div className="h-6 w-2 bg-[#5b3a29]" />
      <div className="h-1 w-5 bg-[#4a2f22]" />
    </div>
  )
}

export function OpeningArrival({ companyName, onEnter }: Props) {
  const [phase, setPhase] = useState<Phase>('settle')

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('doors'), 1400)
    const t2 = window.setTimeout(() => setPhase('walk'), 2600)
    const t3 = window.setTimeout(() => setPhase('inside'), 5200)
    const t4 = window.setTimeout(() => onEnter(), 6100)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(t4)
    }
  }, [onEnter])

  const floors = 18
  const hqWindows = floors * 5

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-end overflow-hidden bg-[#0a1628] text-slate-100">
      <style>{`
        @keyframes cityBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes walkAcross {
          0% { transform: translateX(-12vw) scaleX(1); }
          49% { transform: translateX(112vw) scaleX(1); }
          50% { transform: translateX(112vw) scaleX(-1); }
          100% { transform: translateX(-12vw) scaleX(-1); }
        }
        @keyframes walkAcrossRev {
          0% { transform: translateX(112vw) scaleX(-1); }
          49% { transform: translateX(-12vw) scaleX(-1); }
          50% { transform: translateX(-12vw) scaleX(1); }
          100% { transform: translateX(112vw) scaleX(1); }
        }
        @keyframes treeSway {
          0%, 100% { transform: rotate(-1.5deg); }
          50% { transform: rotate(1.5deg); }
        }
        @keyframes windowFlicker {
          0%, 100% { opacity: 1; }
          92% { opacity: 1; }
          93% { opacity: 0.45; }
          94% { opacity: 1; }
        }
        @keyframes heroWalk {
          0% { transform: translate(-140px, 8px) scale(1); opacity: 1; }
          55% { transform: translate(-8px, 0) scale(1); opacity: 1; }
          85% { transform: translate(0, -6px) scale(0.85); opacity: 0.85; }
          100% { transform: translate(0, -18px) scale(0.55); opacity: 0; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Sky */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #152a4a 0%, #0d2137 48%, #0a1628 72%, #08101c 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[55%] opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, #fff6 0 1px, transparent 1px), radial-gradient(circle at 70% 20%, #fff4 0 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Distant skyline */}
      <div className="absolute inset-x-0 bottom-[28%] h-[52%] overflow-hidden">
        {BG_TOWERS.map((tower, ti) => {
          const rows = Math.floor(tower.height / 14)
          return (
            <div
              key={ti}
              className="absolute bottom-0 border border-slate-950/60 bg-slate-800/90 shadow-2xl"
              style={{
                left: tower.left,
                width: tower.width,
                height: tower.height,
                animation: `cityBob 6s ease-in-out ${tower.delay}s infinite`,
                imageRendering: 'pixelated',
              }}
            >
              <div
                className="absolute inset-x-1 top-2 grid gap-[2px]"
                style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
              >
                {Array.from({ length: rows * 3 }).map((_, i) => {
                  const lit = tower.lit.includes(i % Math.max(rows, 1)) || (i + ti) % 7 === 0
                  return (
                    <div
                      key={i}
                      className={`h-[8px] ${lit ? 'bg-amber-200/60' : 'bg-slate-950/70'}`}
                      style={lit ? { animation: `windowFlicker ${3 + (i % 4)}s ease-in-out ${i * 0.2}s infinite` } : undefined}
                    />
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Mid haze */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[26%] h-24 bg-gradient-to-t from-[#0a1628] to-transparent" />

      {/* Scene stage */}
      <div
        className={`relative z-[1] mb-0 flex w-full flex-col items-center transition-all duration-[1400ms] ease-out ${
          phase === 'settle' ? 'scale-[0.88] translate-y-10 opacity-90' : 'scale-100 translate-y-0 opacity-100'
        }`}
      >
        <p
          className="mb-3 text-xs uppercase tracking-[0.3em] text-teal-300/80"
          style={{ animation: 'fadeUp 0.8s ease-out both' }}
        >
          {companyName} HQ
        </p>

        <div className="relative flex items-end justify-center" style={{ imageRendering: 'pixelated' }}>
          {/* Flanking towers near HQ */}
          <div className="absolute bottom-16 left-[calc(50%-210px)] hidden h-64 w-16 border-2 border-slate-900 bg-slate-700 sm:block">
            <WindowGrid cols={2} rows={12} seed={2} />
          </div>
          <div className="absolute bottom-16 right-[calc(50%-210px)] hidden h-72 w-[70px] border-2 border-slate-900 bg-slate-700 sm:block">
            <WindowGrid cols={3} rows={14} seed={5} />
          </div>

          {/* Main skyscraper */}
          <div className="relative z-10">
            <div className="mx-auto h-6 w-10 bg-slate-600" />
            <div className="mx-auto h-3 w-16 bg-slate-500" />
            <div className="relative h-[420px] w-[148px] border-4 border-slate-900 bg-slate-700 shadow-[0_0_60px_#0008]">
              <div
                className="absolute inset-x-3 top-3 grid gap-1"
                style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}
              >
                {Array.from({ length: hqWindows }).map((_, i) => {
                  const lit = i % 3 !== 1 && (i * 5) % 7 !== 0
                  return (
                    <div
                      key={i}
                      className={`h-4 border border-slate-950 ${
                        lit ? 'bg-amber-200/80' : 'bg-sky-950/85'
                      }`}
                      style={
                        lit && i % 11 === 0
                          ? { animation: `windowFlicker ${4 + (i % 3)}s ease-in-out ${i * 0.05}s infinite` }
                          : undefined
                      }
                    />
                  )
                })}
              </div>

              {/* Sign */}
              <div className="absolute left-1/2 top-10 z-10 h-5 w-[92px] -translate-x-1/2 bg-teal-800 text-center text-[9px] font-semibold leading-5 tracking-widest text-teal-50">
                {companyName.slice(0, 12).toUpperCase()}
              </div>

              {/* Entrance */}
              <div className="absolute bottom-0 left-1/2 z-20 flex h-[72px] w-[56px] -translate-x-1/2 overflow-hidden border-x-4 border-t-4 border-slate-950 bg-slate-950">
                <div
                  className={`h-full w-1/2 origin-left border-r border-black bg-gradient-to-b from-slate-500 to-slate-800 transition-transform duration-1000 ${
                    phase === 'settle' ? 'translate-x-0' : '-translate-x-[96%]'
                  }`}
                />
                <div
                  className={`h-full w-1/2 origin-right bg-gradient-to-b from-slate-500 to-slate-800 transition-transform duration-1000 ${
                    phase === 'settle' ? 'translate-x-0' : 'translate-x-[96%]'
                  }`}
                />
                <div
                  className={`pointer-events-none absolute inset-0 bg-teal-200/25 transition-opacity duration-700 ${
                    phase === 'settle' ? 'opacity-0' : 'opacity-100'
                  }`}
                />
              </div>
            </div>

            {/* Plinth */}
            <div className="mx-auto h-3 w-[168px] bg-slate-800" />
            <div className="mx-auto h-2 w-[188px] bg-slate-900" />
          </div>
        </div>

        {/* Street / sidewalk layer */}
        <div className="relative z-20 -mt-1 w-full">
          {/* Trees */}
          <div
            className="absolute bottom-[52px] left-[max(8%,calc(50%-200px))] origin-bottom"
            style={{ animation: 'treeSway 5s ease-in-out infinite' }}
          >
            <Tree />
          </div>
          <div
            className="absolute bottom-[52px] right-[max(8%,calc(50%-200px))] origin-bottom"
            style={{ animation: 'treeSway 5.5s ease-in-out 0.8s infinite' }}
          >
            <Tree />
          </div>
          <div
            className="absolute bottom-[48px] left-[max(18%,calc(50%-120px))] origin-bottom scale-90"
            style={{ animation: 'treeSway 6s ease-in-out 1.2s infinite' }}
          >
            <Tree />
          </div>
          <div
            className="absolute bottom-[48px] right-[max(18%,calc(50%-120px))] origin-bottom scale-90"
            style={{ animation: 'treeSway 4.8s ease-in-out 0.4s infinite' }}
          >
            <Tree />
          </div>

          {/* Pedestrians on sidewalk */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[28px] h-12 overflow-hidden">
            {PEDESTRIANS.map((p, i) => (
              <div
                key={i}
                className="absolute"
                style={{
                  top: p.top,
                  animation: `${p.reverse ? 'walkAcrossRev' : 'walkAcross'} ${p.duration}s linear ${p.delay}s infinite`,
                  transform: `scale(${p.scale})`,
                }}
              >
                <PixelPerson shirt={p.color} />
              </div>
            ))}
          </div>

          {/* Hero walking into the building */}
          {(phase === 'walk' || phase === 'inside') && (
            <div
              className="absolute bottom-[36px] left-1/2 z-30"
              style={{
                animation: 'heroWalk 2.4s ease-in-out forwards',
                imageRendering: 'pixelated',
              }}
            >
              <PixelPerson shirt="#3b82f6" className="scale-[1.35]" />
            </div>
          )}

          {/* Sidewalk */}
          <div className="relative h-[56px] w-full border-t-2 border-slate-500/40 bg-[#8a93a0]">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent 0 46px, #6b728080 46px 48px), repeating-linear-gradient(0deg, transparent 0 18px, #747c8880 18px 19px)',
              }}
            />
            <div className="absolute inset-x-0 top-0 h-[3px] bg-[#a8b0ba]" />
          </div>

          {/* Road */}
          <div className="relative h-[44px] w-full bg-[#1e2430]">
            <div
              className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 opacity-70"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #c9a227 0 28px, transparent 28px 52px)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Caption — automated, no CTA */}
      <div className="relative z-10 mb-8 mt-4 flex w-full max-w-md flex-col items-center px-4 text-center">
        <p
          key={phase}
          className="text-sm text-slate-300"
          style={{ animation: 'fadeUp 0.45s ease-out both' }}
        >
          {phase === 'settle' && `Approaching ${companyName}…`}
          {phase === 'doors' && 'The lobby doors open.'}
          {phase === 'walk' && 'Walking in for your interviews…'}
          {phase === 'inside' && 'Entering the building…'}
        </p>
        <div className="mt-3 h-1 w-28 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-[1400ms] ease-out"
            style={{
              width:
                phase === 'settle'
                  ? '25%'
                  : phase === 'doors'
                    ? '50%'
                    : phase === 'walk'
                      ? '80%'
                      : '100%',
            }}
          />
        </div>
      </div>
    </main>
  )
}
