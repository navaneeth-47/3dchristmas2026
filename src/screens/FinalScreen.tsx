import { motion } from 'framer-motion'
import { useState } from 'react'
import { playSfx } from '../audio/sound'
import { SoundButtons } from '../components/AudioManager'
import { ProgressLights } from '../components/GameLayout'
import { CatalystMarkColor, PoweredByCatalyst } from '../components/Catalyst'
import { LOGO_TOTAL } from '../components/CatalystEggs'
import { BELL_TOTAL, BellArt } from '../components/HiddenBell'
import { downloadPostcard, PostcardModal } from '../components/Postcard'
import { LeaderboardButton } from '../components/Leaderboard'
import { formatTime } from '../data/leaderboard'
import { useProgress } from '../state/progress'
import { clayAsset } from '../components/clayAsset'
import { Snow } from '../components/Snow'

// Testing aid: only while developing (on the live site ?test would spoil every answer).
const TEST_MODE = import.meta.env.DEV
const ALL_BELLS = ['l1', 'l3', 'l5', 'l6', 'l8']
const ALL_LOGOS = ['mug', 'shirt', 'slate']

/** Testing buttons: set what has been found, to check the final screen in each state. */
function FoundTestButtons() {
  const { update } = useProgress()
  const set = (eggs: string[], logos: string[]) => update((p) => ({ ...p, eggs, logos }))
  const cls = 'btn btn-sm !bg-white/15 !px-2.5 !py-1.5 !text-[0.68rem] !text-white'
  return (
    <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 z-20 flex flex-wrap gap-1.5">
      <button type="button" className={cls} title="Testing: everything found" onClick={() => set(ALL_BELLS, ALL_LOGOS)}>
        Test: all found
      </button>
      <button type="button" className={cls} title="Testing: bells only" onClick={() => set(ALL_BELLS, [])}>
        Test: bells only
      </button>
      <button type="button" className={cls} title="Testing: logos only" onClick={() => set([], ALL_LOGOS)}>
        Test: logos only
      </button>
      <button type="button" className={cls} title="Testing: nothing found" onClick={() => set([], [])}>
        Test: none found
      </button>
    </div>
  )
}

export default function FinalScreen({
  onStory,
  onPlayAgain,
  onRevisit,
}: {
  onStory: () => void
  onPlayAgain: () => void
  onRevisit?: (level: number) => void
}) {
  const { progress, update } = useProgress()
  const bells = (progress.eggs ?? []).length
  const allBells = bells >= BELL_TOTAL
  const logos = (progress.logos ?? []).length
  // Rooms stay open to revisit while anything is still hidden: a bell or a Catalyst logo.
  const allLogos = logos >= LOGO_TOTAL
  // Santa’s postcard unlocks only when every golden bell AND every Catalyst logo is found.
  const allFound = allBells && allLogos
  // The first room that still hides a bell or a logo (where "Find easter eggs" starts).
  const ROOM_EGGS: Record<number, { bell?: string; logo?: string }> = {
    1: { bell: 'l1' },
    3: { bell: 'l3', logo: 'mug' },
    5: { bell: 'l5', logo: 'shirt' },
    6: { bell: 'l6' },
    7: { logo: 'slate' },
    8: { bell: 'l8' },
  }
  const firstRoomWithEggs =
    Number(
      Object.entries(ROOM_EGGS).find(
        ([, e]) => (e.bell && !(progress.eggs ?? []).includes(e.bell)) || (e.logo && !(progress.logos ?? []).includes(e.logo)),
      )?.[0],
    ) || 1
  const unlocked = allFound
  const [postcard, setPostcard] = useState(false)
  const [nudge, setNudge] = useState(0) // a tap on a locked pill shakes the unlock message
  const [saving, setSaving] = useState(false)
  const [cardFailed, setCardFailed] = useState(false)
  return (
    <div className="relative h-full overflow-hidden bg-navy-deep">
      {/* Christmas saved: Santa and Pip celebrate in the twinkling village. */}
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <image href={clayAsset('pano-dusk')} width={1600} height={900} preserveAspectRatio="xMidYMid slice" />
        <image href={clayAsset('pip-happy')} x={430 - 175} y={900 - 640} width={350} height={612} />
        <image href={clayAsset('santa-cheer')} x={1170 - 230} y={900 - 610} width={460} height={588} />
      </svg>
      <Snow count={60} seed={8} />
      {TEST_MODE && <FoundTestButtons />}
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-20 flex items-center gap-2">
        <LeaderboardButton labelled />
        <SoundButtons dark />
      </div>
      <div className="relative z-10 flex h-full flex-col items-center px-5 pt-[10vh] text-center text-white">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ProgressLights level={9} />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 180, damping: 12 }}
          className="mt-5 font-display text-5xl leading-none font-bold tracking-wide drop-shadow-[0_5px_0_#C5321F] sm:text-7xl md:text-8xl"
        >
          CHRISTMAS SAVED!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-5 max-w-xl font-display text-xl sm:text-2xl"
        >
          You found Santa, caught the thieves, and saved Christmas.
        </motion.p>
        {progress.timed && progress.finalMs != null && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="frost-solid mt-4 rounded-full px-5 py-2 font-display text-lg font-semibold"
          >
            {/* once saved, the time the leaderboard counted (closing the tab doesn't stop that clock) */}
            Your time: <span className="tabular-nums">{formatTime(progress.result?.timeMs ?? progress.finalMs)}</span>
            {progress.result && (
              <>
                {' · '}#{progress.result.rank} on the leaderboard
                {progress.result.best < (progress.result.timeMs ?? progress.finalMs) - 999 && (
                  <span className="font-normal text-white/75"> (your best: {formatTime(progress.result.best)})</span>
                )}
              </>
            )}
            {!progress.submitted && !progress.submitFailed && <span className="font-normal text-white/75"> · saving…</span>}
          </motion.p>
        )}
        {progress.timed && progress.finalMs != null && progress.submitFailed && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="frost-solid mt-2 flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-4 text-sm font-semibold"
          >
            Couldn’t save your time to the leaderboard.
            <button
              type="button"
              className="rounded-full bg-gold px-3 py-1 font-display text-xs font-bold tracking-wide text-[#3a2a10] uppercase shadow-[inset_0_-2px_0_rgba(0,0,0,0.15)] transition hover:brightness-110"
              onClick={() => {
                playSfx('click')
                update((p) => ({ ...p, submitFailed: false }))
              }}
            >
              Retry
            </button>
          </motion.div>
        )}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <button
            type="button"
            className="btn btn-red px-8 py-4 text-lg"
            onClick={() => {
              playSfx('paper')
              onStory()
            }}
          >
            📖 Read the Full Story
          </button>
          <button
            type="button"
            className="btn btn-light px-8 py-4 text-lg"
            onClick={() => {
              playSfx('bells')
              onPlayAgain()
            }}
          >
            Play Again
          </button>
        </motion.div>
        {/* Two matching pills: the secret gift (Santa’s postcard, unlocked by every bell and logo) and the Catalyst logos. */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.55 }}
          className="mt-5 flex flex-col items-center gap-2"
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              aria-disabled={!unlocked}
              className={`btn btn-sm gap-2 ${unlocked ? 'btn-green' : 'btn-light !text-navy/75'}`}
              onClick={() => {
                if (unlocked) {
                  playSfx('pop')
                  setPostcard(true)
                } else {
                  playSfx('error')
                  setNudge((n) => n + 1)
                }
              }}
            >
              {unlocked ? '🎁 See Santa’s card' : '🔒 Secret gift'}
              <span className="flex items-center gap-1 rounded-full bg-black/10 py-0.5 pr-2 pl-1 text-xs">
                <BellArt size={16} />
                {bells}/{BELL_TOTAL}
              </span>
            </button>
            <button
              type="button"
              aria-disabled={allLogos}
              className={`btn btn-sm btn-glass gap-2 ${allLogos ? 'cursor-default' : ''}`}
              onClick={() => {
                if (allLogos) return
                playSfx('click')
                setNudge((n) => n + 1)
              }}
            >
              <CatalystMarkColor width={14} height={16} />
              {allLogos ? 'All Catalyst logos found' : 'Catalyst logos'}
              <span className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-xs">
                {logos}/{LOGO_TOTAL}
              </span>
            </button>
          </div>
          {allFound ? (
            /* everything found: Santa’s card, one click to save it */
            <>
              <button
                type="button"
                className="btn btn-green mt-3 gap-2 px-7 py-3 text-base"
                disabled={saving}
                onClick={async () => {
                  playSfx('pop')
                  setSaving(true)
                  setCardFailed(false)
                  try {
                    await downloadPostcard()
                  } catch {
                    setCardFailed(true)
                  } finally {
                    setSaving(false)
                  }
                }}
              >
                {saving ? 'Preparing your card…' : cardFailed ? '↻ Try again' : '⬇ Download Santa’s card'}
              </button>
              {cardFailed && (
                <p role="alert" className="mt-2 text-sm font-semibold text-xred">
                  Couldn’t make the card. Please check your connection and try again.
                </p>
              )}
            </>
          ) : (
            /* something is still hidden: how to unlock the gift */
            <motion.p
              key={nudge}
              initial={nudge ? { x: 0 } : false}
              animate={nudge ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
              transition={{ duration: 0.4 }}
              className="frost-solid mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full py-1.5 pr-1.5 pl-4 text-sm font-semibold text-white"
            >
              Find all the golden bells and Catalyst logos to unlock a gift.
              {onRevisit && (
                <button
                  type="button"
                  className="pointer-events-auto rounded-full bg-gold px-3 py-1 font-display text-xs font-bold tracking-wide text-[#3a2a10] uppercase shadow-[inset_0_-2px_0_rgba(0,0,0,0.15)] transition hover:brightness-110"
                  onClick={() => {
                    playSfx('click')
                    onRevisit(firstRoomWithEggs)
                  }}
                >
                  Find easter eggs →
                </button>
              )}
            </motion.p>
          )}
        </motion.div>
        <PostcardModal open={postcard} onClose={() => setPostcard(false)} />
      </div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.9 }}
        className="pointer-events-none absolute bottom-[max(1.4rem,env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2 text-center text-sm font-semibold text-white/85 [text-shadow:0_1px_8px_rgba(10,16,30,0.7)]"
      >
        ✦ Play again to solve new puzzles ✦
      </motion.p>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7 }}
        className="absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-10"
      >
        <PoweredByCatalyst size="lg" />
      </motion.div>
    </div>
  )
}
