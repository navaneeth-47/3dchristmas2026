import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { playRadio, playSfx, stopRadio } from '../../audio/sound'
import { clayAsset } from '../../components/clayAsset'
import { AnswerForm } from '../../components/PuzzleContainer'
import { isMeetByLake } from '../answers'
import { usePuzzleState, useProgress } from '../../state/progress'
import byUrl from '../../assets/audio/radio-by.mp3'
import lakeUrl from '../../assets/audio/radio-lake.mp3'
import meetUrl from '../../assets/audio/radio-meet.mp3'

// Alternate Level 3: the lab radio picks up Professor Nicholas’s message to Santa in three crackly fragments.
// Put them in the right order and play the message: MEET BY LAKE.
const FRAGMENTS = [
  { id: 'lake', url: lakeUrl, color: '#5BB6E8' },
  { id: 'meet', url: meetUrl, color: '#F2B630' },
  { id: 'by', url: byUrl, color: '#7FD08A' },
]
const ANSWER = ['meet', 'by', 'lake']

type Slots = (string | null)[]

export function RadioPuzzle({ onSolved }: { onSolved: () => void }) {
  // saved, so going back to hunt for eggs (or a refresh) keeps the arrangement
  const [slots, setSlots] = usePuzzleState<Slots>('alt-radio-slots', [null, null, null])
  const [playing, setPlaying] = useState<string | null>(null) // fragment id, or 'message'
  const [heard, setHeard] = useState<'clear' | 'scrambled' | null>(null)
  const [solved, setSolved] = useState(false)
  const [dragOver, setDragOver] = useState<number | null>(null)
  const { progress } = useProgress()

  useEffect(() => stopRadio, [])

  // Each playback gets a number, so the end of an older one (stopped or replaced) never resets a newer one.
  const run = useRef(0)
  const play = async (key: string, urls: string[], clean = false) => {
    const mine = ++run.current
    setPlaying(key)
    const secs = await playRadio(urls, { clean }).catch(() => 0)
    await new Promise((r) => setTimeout(r, secs * 1000))
    if (run.current !== mine) return null
    setPlaying(null)
    return secs
  }
  const stop = () => {
    run.current++
    stopRadio()
    setPlaying(null)
  }

  const change = (next: Slots) => {
    playSfx('key')
    setSlots(next)
    setHeard(null)
  }
  const add = (id: string) => {
    const at = slots.indexOf(null)
    if (slots.includes(id) || at < 0 || solved) return
    const next = [...slots]
    next[at] = id
    change(next)
  }
  const remove = (i: number) => {
    if (solved) return
    const next = [...slots]
    next[i] = null
    change(next)
  }
  /** Dropping on a slot: a slot’s piece swaps places; a fragment card is placed there (moving it if already used). */
  const drop = (to: number, data: string) => {
    if (solved) return
    const next = [...slots]
    if (data.startsWith('slot:')) {
      const from = Number(data.slice(5))
      if (from === to) return
      ;[next[from], next[to]] = [next[to], next[from]]
    } else if (data.startsWith('frag:')) {
      const id = data.slice(5)
      const from = next.indexOf(id)
      if (from >= 0) next[from] = next[to]
      next[to] = id
    } else return
    change(next)
  }

  const full = slots.every(Boolean)
  const playMessage = async () => {
    const urls = (slots as string[]).map((id) => FRAGMENTS.find((f) => f.id === id)!.url)
    const right = slots.join() === ANSWER.join()
    // null: stopped before the end, so there is nothing to judge
    if ((await play('message', urls, right)) === null) return
    setHeard(right ? 'clear' : 'scrambled')
    if (!right) playSfx('error')
  }

  const number = (id: string) => FRAGMENTS.findIndex((f) => f.id === id) + 1

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-3 text-white">
      <div className="relative">
        <motion.img
          src={clayAsset('l3-radio')}
          alt="The lab radio"
          className="w-24 drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)] sm:w-28"
          animate={playing ? { rotate: [0, -1.5, 1.5, -1, 0] } : { rotate: 0 }}
          transition={playing ? { duration: 0.35, repeat: Infinity } : {}}
        />
        {playing && <span className="pointer-events-none absolute top-[36%] right-[14%] h-5 w-12 rounded-full bg-[#FFC75A]/50 blur-md" />}
      </div>
      {progress.muted && (
        <p className="rounded-full bg-xred/90 px-4 py-1.5 text-center text-sm font-semibold">Your sound is off. Turn it on (top right) to hear the radio.</p>
      )}

      <div className="w-full">
        <p className="mb-1.5 text-center font-display text-sm font-semibold tracking-wide text-winter uppercase">Signal fragments · tap ▶ to listen</p>
        <div className="grid grid-cols-3 gap-2">
          {FRAGMENTS.map((f, i) => {
            const used = slots.includes(f.id)
            return (
              <div
                key={f.id}
                draggable={!solved}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', `frag:${f.id}`)}
                className="flex cursor-grab items-center gap-2 rounded-2xl bg-white/[0.07] p-2 ring-1 ring-white/10 active:cursor-grabbing"
              >
                <button
                  type="button"
                  aria-label={playing === f.id ? `Stop fragment ${i + 1}` : `Listen to fragment ${i + 1}`}
                  // while the whole message plays, the fragments wait
                  disabled={playing === 'message'}
                  onClick={() => (playing === f.id ? stop() : play(f.id, [f.url]))}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-base text-[#1b2238] shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)] transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                  style={{ background: f.color }}
                >
                  {playing === f.id ? '◼' : '▶'}
                </button>
                <span className="flex min-w-0 flex-col items-start gap-1">
                  <span className="font-display text-sm leading-none font-semibold">Fragment {i + 1}</span>
                  <button type="button" className="btn btn-sm !px-2.5 !py-0.5 !text-[0.68rem]" disabled={used || !slots.includes(null) || solved} onClick={() => add(f.id)}>
                    {used ? 'Added' : 'Add ↓'}
                  </button>
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="w-full">
        <p className="mb-1.5 text-center font-display text-sm font-semibold tracking-wide text-winter uppercase">Message order · drag to swap, ✕ to remove</p>
        <div className="grid grid-cols-3 gap-2">
          {slots.map((id, i) => {
            const f = id ? FRAGMENTS.find((x) => x.id === id) : null
            return (
              <div
                key={i}
                draggable={!!f && !solved}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', `slot:${i}`)}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(i)
                }}
                onDragLeave={() => setDragOver((d) => (d === i ? null : d))}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(null)
                  drop(i, e.dataTransfer.getData('text/plain'))
                }}
                aria-label={f ? `Slot ${i + 1}: fragment ${number(f.id)}` : `Slot ${i + 1}: empty`}
                className={`relative grid h-12 place-items-center rounded-2xl border-2 font-display text-base font-semibold transition ${
                  f ? 'cursor-grab border-transparent text-[#1b2238] active:cursor-grabbing' : 'border-dashed border-white/20 text-white/35'
                } ${dragOver === i ? 'scale-105 ring-4 ring-gold/60' : ''}`}
                style={f ? { background: f.color } : undefined}
              >
                <AnimatePresence mode="wait">
                  <motion.span key={id ?? 'empty'} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    {f ? `Fragment ${number(f.id)}` : `${i + 1}`}
                  </motion.span>
                </AnimatePresence>
                {f && !solved && (
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    aria-label={`Remove fragment ${number(f.id)} from slot ${i + 1}`}
                    className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-bold text-navy shadow"
                  >
                    ✕
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {!solved && (
        <button type="button" className="btn btn-red px-8" disabled={!full || playing !== null} onClick={playMessage}>
          {playing === 'message' ? 'Playing…' : '▶ Play message'}
        </button>
      )}
      {!solved && heard && (
        <p className={`text-center font-display text-base font-semibold ${heard === 'clear' ? 'text-[#9be3a8]' : 'text-[#ff9a8a]'}`} aria-live="polite">
          {heard === 'clear' ? 'The signal came through clearly! What is the voice saying?' : 'Still scrambled. Try another order.'}
        </p>
      )}

      {solved ? (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full rounded-2xl bg-evergreen p-4 text-center shadow-lg">
          <div className="text-xs font-bold tracking-[0.25em] text-white/80 uppercase">Signal clear</div>
          <div className="font-display text-3xl font-bold tracking-[0.12em]">MEET BY LAKE</div>
        </motion.div>
      ) : heard !== 'clear' ? (
        // The answer box opens only once the fragments are in order and the message has played clearly,
        // so the ordering is the puzzle (typing a guess straight away no longer skips it).
        <p className="text-center font-display text-sm text-white/70">Put the fragments in order and play the message to hear what it says.</p>
      ) : (
        <AnswerForm
          tone="dark"
          label="What’s the message?"
          placeholder="Type what you heard"
          check={isMeetByLake}
          onCorrect={() => {
            setSolved(true)
            setTimeout(onSolved, 2200)
          }}
          wrongText="That’s not what the radio said."
          successText="Message received!"
        />
      )}
    </div>
  )
}
