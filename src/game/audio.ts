/**
 * Tiny WebAudio synth — no audio assets, everything is generated oscillators.
 * The context is created on the first user gesture (intro "BEGIN" click) to
 * satisfy browser autoplay policies.
 */

let ctx: AudioContext | null = null

export function initAudio() {
  ctx ??= new AudioContext()
  void ctx.resume()
}

function tone(
  freq: number,
  duration: number,
  { type = 'sine' as OscillatorType, gain = 0.06, delay = 0, glideTo = 0 } = {},
) {
  if (!ctx) return
  const t0 = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration)
  amp.gain.setValueAtTime(gain, t0)
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(amp).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.05)
}

export const sfx = {
  /** Generic UI/object click. */
  click: () => tone(520, 0.07, { type: 'triangle', gain: 0.05 }),
  /** Keypad / button press; pitch varies slightly by index for feedback. */
  key: (index = 0) => tone(440 + index * 60, 0.09, { type: 'square', gain: 0.035 }),
  error: () => {
    tone(180, 0.18, { type: 'sawtooth', gain: 0.05 })
    tone(140, 0.22, { type: 'sawtooth', gain: 0.05, delay: 0.09 })
  },
  success: () => {
    tone(523, 0.12, { type: 'triangle' })
    tone(659, 0.12, { type: 'triangle', delay: 0.1 })
    tone(784, 0.22, { type: 'triangle', delay: 0.2 })
  },
  /** Deep power-up swell when the fuse seats. */
  power: () => {
    tone(60, 1.2, { type: 'sawtooth', gain: 0.07, glideTo: 120 })
    tone(240, 0.9, { type: 'sine', gain: 0.03, delay: 0.3, glideTo: 480 })
  },
  /** Airlock release: hiss approximated with detuned low saws. */
  door: () => {
    tone(80, 2.0, { type: 'sawtooth', gain: 0.05, glideTo: 40 })
    tone(83, 2.0, { type: 'sawtooth', gain: 0.05, glideTo: 42 })
    tone(880, 0.5, { type: 'sine', gain: 0.03, delay: 0.4, glideTo: 1760 })
  },
}
