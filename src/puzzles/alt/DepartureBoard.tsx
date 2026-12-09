import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { playSfx } from '../../audio/sound'
import { clayAsset } from '../../components/clayAsset'
import { AnswerForm, normalize } from '../../components/PuzzleContainer'

// Alternate Level 1: a half-smudged luggage tag gives part of the train code and the time;
// the departure board on the wall gives the destination. Two trains fit the code, only one the time,
// and another train leaves at the same time, so both clues are needed.
export const TAG_TIME = '09:45'

const TRAINS: [time: string, code: string, dest: string, platform: string][] = [
  ['08:50', 'IC27', 'HELSINKI', '3'],
  ['09:05', 'S 12', 'KUOPIO', '1'],
  ['09:30', 'RV72', 'OULU', '4'],
  ['09:45', 'IC45', 'TAMPERE', '2'],
  ['09:45', 'RA74', 'ROVANIEMI', '5'],
  ['10:10', 'PY18', 'JOENSUU', '6'],
  ['10:25', 'H 63', 'KEMI', '3'],
  ['10:40', 'IC77', 'VAASA', '1'],
]

export function isRovaniemi(v: string) {
  const n = normalize(v)
  return ['rovaniemi', 'rovanemi', 'rovaniemie', 'rovaneimi'].some((a) => n.includes(a))
}

const FLAP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const randomChar = () => FLAP[Math.floor(Math.random() * FLAP.length)]

/** One row of split-flap cells. While `settleAt` hasn’t passed, cells flick through random letters. */
function FlapText({ text, width, tick, settleAt }: { text: string; width: number; tick: number; settleAt: number }) {
  const chars = text.padEnd(width, ' ').split('')
  return (
    <span className="inline-flex gap-[2px]">
      {chars.map((c, i) => {
        const shown = tick < settleAt + i ? (c === ' ' ? ' ' : randomChar()) : c
        return (
          <span
            key={i}
            className="relative inline-grid h-[1.55em] w-[1.05em] place-items-center rounded-[3px] bg-[#1d2333] text-[#FFC75A] shadow-[inset_0_-1px_0_rgba(0,0,0,0.6)]"
          >
            {shown}
            <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/50" />
          </span>
        )
      })}
    </span>
  )
}

/** The departure board close-up: it flaps into place when opened, and a row re-flickers now and then. */
export function DepartureBoard() {
  const [tick, setTick] = useState(0)
  const [flicker, setFlicker] = useState<{ row: number; at: number } | null>(null)
  useEffect(() => {
    playSfx('shutter')
    const id = setInterval(() => setTick((t) => t + 1), 55)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    if (tick > 0 && tick % 70 === 0) setFlicker({ row: Math.floor(Math.random() * TRAINS.length), at: tick })
  }, [tick])
  return (
    <div className="mx-auto max-w-2xl rounded-[1.6rem] bg-gradient-to-b from-[#b8713c] to-[#8f5428] p-3 shadow-[inset_0_3px_0_rgba(255,255,255,0.25),inset_0_-6px_0_rgba(0,0,0,0.25),0_18px_40px_-16px_rgba(0,0,0,0.6)] sm:p-4">
      <div className="rounded-2xl bg-[#121828] p-3 sm:p-4" style={{ fontFamily: 'VT323, ui-monospace, monospace' }}>
        <div className="mb-2 flex items-baseline justify-between px-1 text-[#FFC75A]/80">
          <span className="text-xl tracking-[0.2em] sm:text-2xl">DEPARTURES · LÄHTEVÄT</span>
          <span className="text-lg">PLATFORM</span>
        </div>
        <div className="flex flex-col gap-1.5 text-lg sm:text-[1.35rem]" role="table" aria-label="Train departures">
          {TRAINS.map(([time, code, dest, platform], r) => {
            const settle = flicker?.row === r ? flicker.at + 4 : 4 + r * 3
            return (
              <div key={r} role="row" className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 sm:gap-3">
                  <FlapText text={time} width={5} tick={tick} settleAt={settle} />
                  <FlapText text={code} width={4} tick={tick} settleAt={settle + 2} />
                  <FlapText text={dest} width={9} tick={tick} settleAt={settle + 4} />
                </span>
                <FlapText text={platform} width={1} tick={tick} settleAt={settle + 6} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** Santa’s luggage tag, smudged: part of the train code and the time survive. */
export function LuggageTag({ destination }: { destination?: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[460px]">
      <img src={clayAsset('l1-tag')} alt="" className="block w-full drop-shadow-xl" />
      {/* the writing sits on the cream label, turned with the tag */}
      <div
        className="absolute top-[55%] left-[63%] w-[50%] -translate-x-1/2 -translate-y-1/2 rotate-[19deg] text-[#4a2e1c]"
        style={{ fontFamily: 'Caveat, cursive' }}
      >
        <div className="text-[clamp(0.85rem,3.2vw,1.3rem)] leading-tight font-bold">Passenger: S. Claus</div>
        <div className="mt-0.5 flex items-baseline gap-2 text-[clamp(0.85rem,3.2vw,1.3rem)] leading-tight">
          <span className="font-bold">Train:</span>
          <span className="tracking-wider" style={{ fontFamily: 'VT323, monospace' }}>
            R<span className="inline-block blur-[3px]">A</span>7<span className="inline-block blur-[3px]">4</span>
          </span>
        </div>
        <div className="flex items-baseline gap-2 text-[clamp(0.85rem,3.2vw,1.3rem)] leading-tight">
          <span className="font-bold">Departs:</span>
          <span style={{ fontFamily: 'VT323, monospace' }}>{TAG_TIME}</span>
        </div>
        <div className="flex items-baseline gap-2 text-[clamp(0.85rem,3.2vw,1.3rem)] leading-tight">
          <span className="font-bold">To:</span>
          {destination ? (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-evergreen">
              {destination}
            </motion.span>
          ) : (
            <span className="inline-block blur-[4px] select-none" aria-label="smudged">
              Xxxxxxxxx
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/** The tag popup: read what survived, check the board, then name the destination. */
export function TagPuzzle({ onSolved }: { onSolved: () => void }) {
  const [found, setFound] = useState(false)
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
      <LuggageTag destination={found ? 'ROVANIEMI' : undefined} />
      {!found && (
        <p className="text-center text-sm text-navy/65">The ink has run. Maybe something in the room can fill in the gaps.</p>
      )}
      <AnswerForm
        label="Where is Santa going?"
        placeholder="Name the destination"
        check={isRovaniemi}
        onCorrect={() => {
          setFound(true)
          setTimeout(onSolved, 1800)
        }}
        wrongText="That destination doesn’t match the tag."
        successText="That’s the one!"
      />
    </div>
  )
}
