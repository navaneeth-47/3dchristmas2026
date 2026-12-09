// All game audio is synthesised with the Web Audio API: no audio files to load,
// and nothing plays until the player has interacted with the page.

export type Sfx = 'click' | 'success' | 'pop' | 'error' | 'paper' | 'beep' | 'snap' | 'unlock' | 'bells' | 'shutter' | 'whoosh' | 'key'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let musicGain: GainNode | null = null
let muted = false
let musicWanted = false // music is off until the player turns it on
let musicTimer: number | null = null

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 0.8
    master.connect(ctx.destination)
    musicGain = ctx.createGain()
    musicGain.gain.value = 0.13
    musicGain.connect(master)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(
  freq: number,
  start: number,
  dur: number,
  { type = 'sine', vol = 0.3, dest, attack = 0.005 }: { type?: OscillatorType; vol?: number; dest?: AudioNode; attack?: number } = {},
) {
  const ac = audio()
  if (!ac || !master) return
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0, start)
  g.gain.linearRampToValueAtTime(vol, start + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g)
  g.connect(dest ?? master)
  osc.start(start)
  osc.stop(start + dur + 0.05)
  return osc
}

function noise(start: number, dur: number, { vol = 0.2, freq = 2000, q = 1, type = 'bandpass' as BiquadFilterType, sweepTo = 0 } = {}) {
  const ac = audio()
  if (!ac || !master) return
  const len = Math.ceil(ac.sampleRate * dur)
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  const src = ac.createBufferSource()
  src.buffer = buf
  const filter = ac.createBiquadFilter()
  filter.type = type
  filter.frequency.setValueAtTime(freq, start)
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, start + dur)
  filter.Q.value = q
  const g = ac.createGain()
  g.gain.setValueAtTime(vol, start)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  src.connect(filter)
  filter.connect(g)
  g.connect(master)
  src.start(start)
}

function jingle(start: number, count = 10) {
  for (let i = 0; i < count; i++) {
    const t = start + i * 0.09 + Math.random() * 0.03
    tone(2600 + Math.random() * 900, t, 0.25, { type: 'triangle', vol: 0.05 })
    tone(4100 + Math.random() * 900, t, 0.18, { type: 'sine', vol: 0.04 })
    noise(t, 0.08, { vol: 0.05, freq: 7000, q: 3 })
  }
}

export function playSfx(name: Sfx) {
  if (muted) return
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime + 0.01
  switch (name) {
    case 'click':
      tone(660, t, 0.08, { type: 'triangle', vol: 0.14 })
      break
    case 'key':
      tone(1046, t, 0.06, { type: 'square', vol: 0.05 })
      break
    case 'snap':
      tone(523, t, 0.08, { type: 'triangle', vol: 0.2 })
      tone(784, t + 0.05, 0.12, { type: 'triangle', vol: 0.18 })
      break
    case 'success':
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, t + i * 0.09, 0.6, { type: 'triangle', vol: 0.18 })
        tone(f * 2, t + i * 0.09, 0.35, { type: 'sine', vol: 0.05 })
      })
      jingle(t + 0.3, 5)
      break
    case 'pop':
      // a short confetti-popper burst: a bright pop, then a brief papery fizz (about a third of a second)
      noise(t, 0.09, { vol: 0.4, freq: 1400, q: 0.8, sweepTo: 4200 })
      tone(520, t, 0.07, { type: 'triangle', vol: 0.12 })
      noise(t + 0.04, 0.28, { vol: 0.1, freq: 6500, q: 1.5, type: 'highpass' })
      ;[2400, 3100, 2750].forEach((f, i) => tone(f, t + 0.06 + i * 0.05, 0.12, { type: 'sine', vol: 0.03 }))
      break
    case 'error':
      tone(330, t, 0.16, { type: 'triangle', vol: 0.16 })
      tone(262, t + 0.13, 0.22, { type: 'triangle', vol: 0.16 })
      break
    case 'paper':
      noise(t, 0.22, { vol: 0.16, freq: 3200, q: 0.7, sweepTo: 1400 })
      noise(t + 0.12, 0.18, { vol: 0.1, freq: 4200, q: 0.8 })
      break
    case 'beep':
      tone(880, t, 0.09, { type: 'square', vol: 0.06 })
      break
    case 'unlock':
      noise(t, 0.05, { vol: 0.3, freq: 1800, q: 2 })
      tone(440, t + 0.06, 0.14, { type: 'square', vol: 0.06 })
      tone(880, t + 0.16, 0.3, { type: 'square', vol: 0.06 })
      noise(t + 0.32, 0.08, { vol: 0.3, freq: 900, q: 2 })
      break
    case 'bells':
      jingle(t, 16)
      break
    case 'shutter':
      noise(t, 1.1, { vol: 0.3, freq: 600, q: 0.8, type: 'lowpass', sweepTo: 150 })
      noise(t + 1.05, 0.25, { vol: 0.45, freq: 220, q: 1, type: 'lowpass' })
      break
    case 'whoosh':
      noise(t, 0.6, { vol: 0.12, freq: 400, q: 0.8, sweepTo: 2400 })
      break
  }
}

/** Plays a Morse message (".-.. / .-") as audio. Returns its total length in ms. */
let morseTones: OscillatorNode[] = []

/** Silences any Morse beeps still scheduled (used before a replay so two runs never overlap). */
export function stopMorse() {
  for (const o of morseTones) {
    try {
      o.stop()
    } catch {
      // already finished
    }
  }
  morseTones = []
}

export function playMorse(code: string, unitMs = 95) {
  stopMorse()
  const ac = audio()
  if (!ac || muted) return 0
  let t = ac.currentTime + 0.05
  const u = unitMs / 1000
  for (const ch of code) {
    if (ch === '.') {
      const o = tone(620, t, u, { type: 'sine', vol: 0.22, attack: 0.004 })
      if (o) morseTones.push(o)
      t += u * 2
    } else if (ch === '-') {
      const o = tone(620, t, u * 3, { type: 'sine', vol: 0.22, attack: 0.004 })
      if (o) morseTones.push(o)
      t += u * 4
    } else if (ch === ' ') {
      t += u * 2
    } else if (ch === '/') {
      // " / " = 2 + 2 + 2, plus the symbol gap: 7 units between words, matching the lamp
      t += u * 2
    }
  }
  return (t - ac.currentTime) * 1000
}

// Music-box theme: bell arpeggios over soft pad chords (D – Bm – G – A), looped.
const NOTE_INDEX: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }
function freq(note: string) {
  const [, name, octave] = note.match(/^([A-G]#?)(\d)$/)!
  return 440 * 2 ** ((NOTE_INDEX[name] + (Number(octave) + 1) * 12 - 69) / 12)
}

const CHORDS = [
  ['D3', 'F#3', 'A3', 'D4'],
  ['B2', 'D3', 'F#3', 'B3'],
  ['G2', 'B2', 'D3', 'G3'],
  ['A2', 'C#3', 'E3', 'A3'],
]
const BELLS = ['F#5', 'A5', 'D6', 'A5', 'D5', 'F#5', 'B5', 'F#5', 'B4', 'D5', 'G5', 'D5', 'C#5', 'E5', 'A5', 'E5']
const BEAT = 0.62

function bell(f: number, start: number, dur: number, vol: number) {
  ;[
    [1, 1],
    [2, 0.5],
    [2.76, 0.32],
    [5.4, 0.12],
    [8.9, 0.05],
  ].forEach(([ratio, level], i) => tone(f * ratio, start, dur / (1 + i * 0.6), { vol: vol * level, dest: musicGain!, attack: 0.015 }))
}

function pad(notes: string[], start: number, dur: number, vol: number) {
  const ac = audio()
  if (!ac || !musicGain) return
  const filter = ac.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1100
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.linearRampToValueAtTime(vol, start + dur * 0.3)
  g.gain.linearRampToValueAtTime(0.0001, start + dur * 1.05)
  filter.connect(g)
  g.connect(musicGain)
  notes.forEach((note, i) => {
    const osc = ac.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = freq(note)
    osc.detune.value = i % 2 ? 6 : -6
    osc.connect(filter)
    osc.start(start)
    osc.stop(start + dur * 1.1)
  })
}

function scheduleMusic(start?: number) {
  const ac = audio()
  if (!ac || !musicGain) return
  let t = start ?? ac.currentTime + 0.1
  CHORDS.forEach((chord, i) => {
    pad(chord, t, BEAT * 4, 0.12)
    for (let b = 0; b < 4; b++) bell(freq(BELLS[i * 4 + b]), t + b * BEAT, BEAT * 2.5, 0.16)
    t += BEAT * 4
  })
  // Queue the next pass slightly early so the loop joins seamlessly.
  musicTimer = window.setTimeout(() => scheduleMusic(t), Math.max(50, (t - ac.currentTime - 0.3) * 1000))
}

export function startMusic() {
  if (musicTimer !== null || muted || !musicWanted) return
  if (!audio()) return
  scheduleMusic()
}

export function stopMusic() {
  if (musicTimer !== null) {
    clearTimeout(musicTimer)
    musicTimer = null
  }
  if (musicGain && ctx) {
    // Fade out anything already scheduled, then restore for the next start.
    const g = musicGain
    g.gain.cancelScheduledValues(ctx.currentTime)
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime)
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3)
    musicGain = ctx.createGain()
    musicGain.gain.value = 0.13
    musicGain.connect(master!)
    setTimeout(() => g.disconnect(), 400)
  }
}

export function setMuted(value: boolean) {
  muted = value
  if (master && ctx) master.gain.setTargetAtTime(value ? 0 : 0.8, ctx.currentTime, 0.05)
  if (value) stopMusic()
}

export function setMusicWanted(value: boolean) {
  musicWanted = value
  if (!value) stopMusic()
}

// ---------------------------------------------------------------------------------------------
// Old-radio playback for the lab radio (alternate Level 3): short recorded words played through a
// tinny speaker filter, with hiss, crackle and signal dropouts, or nearly clean once tuned in.

const radioBuffers = new Map<string, Promise<AudioBuffer>>()
let radioNodes: AudioScheduledSourceNode[] = []

function loadRadio(url: string) {
  const ac = audio()
  if (!ac) return Promise.reject(new Error('no audio'))
  let p = radioBuffers.get(url)
  if (!p) {
    p = fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => ac.decodeAudioData(b))
    radioBuffers.set(url, p)
  }
  return p
}

export function stopRadio() {
  for (const n of radioNodes) {
    try {
      n.stop()
    } catch {
      /* already stopped */
    }
  }
  radioNodes = []
}

/** Plays the clips one after another. Returns the total length in seconds. */
export async function playRadio(urls: string[], { clean = false, gap = 0.35 } = {}): Promise<number> {
  const ac = audio()
  if (!ac || !master) return 0
  stopRadio()
  const buffers = await Promise.all(urls.map(loadRadio))
  const t0 = ac.currentTime + 0.08
  const total = buffers.reduce((s, b) => s + b.duration, 0) + gap * (buffers.length - 1) + 0.5

  // speaker: band-limited and a little overdriven
  const hp = ac.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = clean ? 280 : 520
  const lp = ac.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = clean ? 3800 : 2600
  const drive = ac.createWaveShaper()
  const k = clean ? 2 : 14
  const curve = new Float32Array(1024)
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x))
  }
  drive.curve = curve
  const voice = ac.createGain()
  voice.gain.value = clean ? 1.1 : 0.95
  hp.connect(lp).connect(drive).connect(voice).connect(master)

  // signal fading in and out (only while garbled)
  if (!clean) {
    for (let t = t0; t < t0 + total; t += 0.07) {
      const dip = Math.random() < 0.12 ? 0.15 : 0.75 + Math.random() * 0.35
      voice.gain.setValueAtTime(dip, t)
    }
  }

  let t = t0
  for (const b of buffers) {
    const src = ac.createBufferSource()
    src.buffer = b
    src.connect(hp)
    src.start(t)
    radioNodes.push(src)
    t += b.duration + gap
  }

  // hiss bed plus random crackles
  const len = Math.ceil(ac.sampleRate * total)
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const d = buf.getChannelData(0)
  const hiss = clean ? 0.025 : 0.09
  for (let i = 0; i < len; i++) {
    d[i] = (Math.random() * 2 - 1) * hiss
    if (!clean && Math.random() < 0.0009) {
      const pop = 0.5 + Math.random() * 0.5
      for (let j = 0; j < 90 && i + j < len; j++) d[i + j] += (Math.random() * 2 - 1) * pop * (1 - j / 90)
    }
  }
  const ns = ac.createBufferSource()
  ns.buffer = buf
  const nf = ac.createBiquadFilter()
  nf.type = 'bandpass'
  nf.frequency.value = 2400
  nf.Q.value = 0.6
  const ng = ac.createGain()
  ng.gain.setValueAtTime(0, t0 - 0.05)
  ng.gain.linearRampToValueAtTime(1, t0 + 0.05)
  ng.gain.setValueAtTime(1, t0 + total - 0.25)
  ng.gain.linearRampToValueAtTime(0, t0 + total)
  ns.connect(nf).connect(ng).connect(master)
  ns.start(t0 - 0.05)
  ns.stop(t0 + total + 0.05)
  radioNodes.push(ns)
  return total
}
