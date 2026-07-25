/** Tiny procedural UI sounds — no asset pack. Mute-safe if AudioContext blocked. */

let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function beep(freq: number, dur = 0.04, type: OscillatorType = 'square', gain = 0.03) {
  const ac = audio()
  if (!ac) return
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.value = gain
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur)
  osc.connect(g)
  g.connect(ac.destination)
  osc.start()
  osc.stop(ac.currentTime + dur)
}

export function sfxType() {
  beep(420 + Math.random() * 80, 0.03, 'square', 0.02)
}

export function sfxConfirm() {
  beep(520, 0.06, 'triangle', 0.04)
  window.setTimeout(() => beep(720, 0.08, 'triangle', 0.03), 50)
}

export function sfxClick() {
  beep(280, 0.035, 'square', 0.025)
}
