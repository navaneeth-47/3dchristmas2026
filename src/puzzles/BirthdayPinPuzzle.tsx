import { motion } from 'framer-motion'
import { clayAsset } from '../components/clayAsset'
import { useEffect, useState } from 'react'
import { C } from '../art/props'
import { playSfx } from '../audio/sound'
import { celebrate, fumble } from '../state/celebrate'
import { dialogueLayer } from '../state/dialogueLayer'

export const PIN = '812'

/* ---------- The wall calendar ---------- */

const MARKS: Record<number, { icon: string; note: string; color: string; shape: 'circle' | 'cross' | 'box' }> = {
  8: { icon: '🎂', note: "Boss’s Birthday", color: C.red, shape: 'circle' },
  18: { icon: '📦', note: 'Delivery Due', color: '#2F6F9E', shape: 'box' },
  25: { icon: '❌', note: 'Christmas Delivery Cancelled', color: C.redDark, shape: 'cross' },
}

/** December laid out Monday-first, starting on a Tuesday. */
const FIRST_WEEKDAY = 1

export function WallCalendar() {
  const cells: (number | null)[] = [...Array(FIRST_WEEKDAY).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)
  return (
    <div className="mx-auto max-w-xl overflow-hidden rounded-lg bg-white shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
      {/* spiral binding */}
      <div className="flex justify-around bg-[#E9EDF2] py-1.5">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="h-3 w-1.5 rounded-full bg-[#8A96A6]" />
        ))}
      </div>
      <div className="relative h-14 overflow-hidden bg-[#2C3E63] sm:h-16">
        {/* The clay night road with the delivery van. */}
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${clayAsset('pano-night')})` }}>
          <img src={clayAsset('v-van')} alt="" className="absolute bottom-[6%] left-[30%] h-[58%] drop-shadow-lg" />
        </div>
        <div className="absolute right-3 bottom-2 font-display text-xs font-semibold tracking-[0.2em] text-white/80 uppercase">
          North Star Logistics
        </div>
      </div>
      <div className="p-3">
        <div className="mb-1.5 font-display text-2xl font-bold tracking-[0.15em] text-navy">DECEMBER</div>
        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-md bg-[#D6DEE8] text-navy">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="bg-[#F1F4F8] py-1 text-center text-[0.65rem] font-extrabold tracking-wider uppercase opacity-70 sm:text-xs">
              {d}
            </div>
          ))}
          {cells.map((day, i) => {
            const mark = day ? MARKS[day] : undefined
            return (
              <div key={i} className="relative min-h-11 bg-white p-1 sm:min-h-[3rem] sm:p-1">
                {day && <span className={`text-sm font-extrabold sm:text-base ${i % 7 >= 5 ? 'text-xred/80' : ''}`}>{day}</span>}
                {mark && (
                  <>
                    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                      {mark.shape === 'circle' && (
                        <path
                          d="M8 26 C4 6 40 2 58 10 C80 18 70 44 38 44 C12 44 4 30 14 14"
                          fill="none"
                          stroke={mark.color}
                          strokeWidth={4}
                          strokeLinecap="round"
                        />
                      )}
                      {mark.shape === 'box' && (
                        <path d="M6 8 L54 6 L56 40 L8 42 Z" fill="none" stroke={mark.color} strokeWidth={3.5} strokeLinejoin="round" />
                      )}
                      {mark.shape === 'cross' && (
                        <path d="M10 10 L88 90 M88 12 L12 88" stroke={mark.color} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
                      )}
                    </svg>
                    <div
                      className="relative mt-0.5 font-hand text-[0.68rem] leading-[0.95] font-bold [overflow-wrap:anywhere] sm:text-[1rem]"
                      style={{ color: mark.color }}
                    >
                      <span className="text-[0.75rem] sm:text-sm">{mark.icon}</span> {mark.note}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ---------- The three-digit keypad ---------- */

export function Keypad({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'ok'>('idle')
  const [shake, setShake] = useState(0)
  // A wrong PIN stays on screen in red until the next press, which starts a new one straight away.
  const [wrong, setWrong] = useState(false)

  const press = (k: string) => {
    if (state === 'ok') return
    playSfx('key')
    if (state === 'error') setState('idle')
    setWrong(false)
    if (k === 'DEL') setCode((c) => (wrong ? '' : c.slice(0, -1)))
    else if (k === 'OK') {
      if (!wrong) submit()
    } else setCode((c) => (wrong ? k : c.length < 3 ? c + k : c))
  }

  const submit = () => {
    if (code.length !== 3) {
      setState('error')
      setShake((s) => s + 1)
      playSfx('error')
      return
    }
    if (code === PIN) {
      setState('ok')
      playSfx('unlock')
      celebrate()
      setTimeout(onUnlock, 1300)
    } else {
      setState('error')
      setShake((s) => s + 1)
      playSfx('error')
      fumble()
      setWrong(true)
    }
  }

  // Physical keyboard support.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // the hint dialogue, when open over the keypad, takes the keys
      if (dialogueLayer.get().hint) return
      if ((e.target as HTMLElement | null)?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return
      if (/^[0-9]$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace' || e.key === 'Delete') press('DEL')
      else if (e.key === 'Enter') press('OK')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'DEL', '0', 'OK']
  return (
    <div className="mx-auto w-full max-w-[19rem]">
      <div
        key={shake}
        className={`rounded-[1.6rem] bg-[#2B3442] p-4 shadow-[inset_0_2px_0_rgba(255,255,255,0.08),0_12px_30px_rgba(0,0,0,0.4)] ${state === 'error' ? 'shake' : ''}`}
      >
        <div
          className={`mb-4 flex h-16 items-center justify-center gap-3 rounded-xl font-term text-5xl tracking-[0.3em] transition-colors ${
            state === 'ok' ? 'bg-[#16A34A] text-white' : state === 'error' ? 'bg-[#3B1D1D] text-[#FF8A80]' : 'bg-[#0B1A14] text-[#3DDC97]'
          }`}
          aria-live="polite"
          aria-label={state === 'ok' ? 'Unlocked' : `${code.length} of 3 digits entered`}
        >
          {state === 'ok' ? 'OPEN' : [0, 1, 2].map((i) => <span key={i}>{code[i] ?? '–'}</span>)}
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {keys.map((k) => (
            <motion.button
              key={k}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => press(k)}
              className={`h-14 cursor-pointer rounded-xl font-display text-2xl font-bold shadow-[0_3px_0_rgba(0,0,0,0.35)] ${
                k === 'OK' ? 'bg-evergreen text-white' : k === 'DEL' ? 'bg-[#6B7A8F] text-white' : 'bg-[#E9EDF2] text-navy'
              }`}
              aria-label={k === 'DEL' ? 'Delete the last digit' : k === 'OK' ? 'Enter' : k}
            >
              {k === 'OK' ? '✓' : k === 'DEL' ? '⌫' : k}
            </motion.button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${state === 'ok' ? 'bg-[#22C55E] shadow-[0_0_10px_#22C55E]' : 'bg-[#3A4556]'}`} />
          <span className={`h-2.5 w-2.5 rounded-full ${state === 'error' ? 'bg-[#EF4444] shadow-[0_0_10px_#EF4444]' : 'bg-[#3A4556]'}`} />
        </div>
      </div>
      <p className="mt-3 h-6 text-center font-display text-lg font-semibold text-xred" aria-live="assertive">
        {state === 'error' ? 'Incorrect PIN.' : ''}
      </p>
    </div>
  )
}
