import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Portrait } from '../art/characters'
import { playSfx } from '../audio/sound'
import { SoundButtons } from '../components/AudioManager'
import { Snow } from '../components/Snow'
import { CatalystMarkColor, PoweredByCatalyst } from '../components/Catalyst'
import { LeaderboardButton } from '../components/Leaderboard'
import { BELL_TOTAL, BellArt } from '../components/HiddenBell'
import { LOGO_TOTAL } from '../components/CatalystEggs'
import { clayAsset } from '../components/clayAsset'
import { D } from '../data/dialogues'
import { cleanName, getPlayer } from '../state/player'

export function StartScreen({
  hasSave,
  storyUnlocked,
  onStart,
  onContinue,
  onStory,
  onCredits,
}: {
  hasSave: boolean
  storyUnlocked: boolean
  /** Starts a new game for the named player. */
  onStart: (name: string) => void
  onContinue: () => void
  onStory: () => void
  onCredits: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  // Asking for the player’s name before a new game starts (prefilled from last time).
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState(() => getPlayer().name)
  const go = (fn: () => void) => () => {
    playSfx('click')
    fn()
  }
  const askName = () => {
    playSfx('click')
    setConfirming(false)
    setNaming(true)
  }
  const begin = (e: FormEvent) => {
    e.preventDefault()
    const clean = cleanName(name)
    if (!clean) return
    playSfx('click')
    onStart(clean)
  }
  return (
    <div className="relative h-full overflow-hidden bg-navy-deep">
      <img src={clayAsset('start-bg')} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-bottom" />
      <Snow count={60} />
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-20 flex items-center gap-2">
        <LeaderboardButton labelled />
        <SoundButtons dark />
      </div>
      <div className="relative z-10 flex h-full flex-col items-center px-5 pt-[9vh] text-center text-white">
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-xs font-semibold tracking-[0.35em] text-gold uppercase sm:text-sm"
        >
          The Last Light of Christmas
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 180, damping: 14 }}
          className="mt-3 font-display text-5xl leading-none font-bold tracking-wide text-white [text-shadow:0_4px_0_#C5321F,0_14px_40px_rgba(234,67,53,0.35)] sm:text-7xl md:text-8xl"
        >
          SANTA IS MISSING!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-4 font-display text-xl font-medium text-white/90 sm:text-3xl"
        >
          Find him before Christmas!
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-8 flex flex-col items-center gap-3"
        >
          {naming ? (
            <form onSubmit={begin} className="w-[min(22rem,90vw)] rounded-3xl bg-white/95 p-5 text-navy shadow-xl">
              <label htmlFor="player-name" className="block font-display text-lg font-semibold">
                What’s your name?
              </label>
              <p className="mt-1 text-sm text-navy/70">Solve it fast to get on the leaderboard.</p>
              <input
                id="player-name"
                autoFocus
                autoComplete="nickname"
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                aria-describedby={name.trim() && !cleanName(name) ? 'player-name-hint' : undefined}
                className="mt-3 w-full rounded-2xl border-2 border-navy/15 bg-white px-4 py-2.5 text-center font-display text-lg font-semibold text-navy outline-none placeholder:font-normal placeholder:text-navy/35 focus:border-xred/60"
              />
              {/* typed something, but nothing in it can go on the leaderboard (emoji, symbols) */}
              {name.trim() && !cleanName(name) && (
                <p id="player-name-hint" className="mt-2 text-sm font-semibold text-xred">
                  Please use letters or numbers. Emoji and symbols can’t go on the leaderboard.
                </p>
              )}
              <div className="mt-4 flex justify-center gap-2">
                <button type="button" className="btn btn-light btn-sm !border-2 !border-navy/10" onClick={() => setNaming(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-red btn-sm" disabled={!cleanName(name)}>
                  Let’s go!
                </button>
              </div>
            </form>
          ) : confirming ? (
            <div className="rounded-3xl bg-white/95 p-5 text-navy shadow-xl">
              <p className="font-display text-lg font-semibold">Start a new investigation?</p>
              <p className="mt-1 text-sm text-navy/70">Your saved progress will be cleared.</p>
              <div className="mt-4 flex justify-center gap-2">
                <button type="button" className="btn btn-light btn-sm !border-2 !border-navy/10" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-red btn-sm" onClick={askName}>
                  Start over
                </button>
              </div>
            </div>
          ) : (
            <>
              {hasSave && (
                <button type="button" className="btn btn-green min-w-[15rem] text-lg" onClick={go(onContinue)}>
                  Continue Game
                </button>
              )}
              <button
                type="button"
                className={`btn min-w-[15rem] ${hasSave ? 'btn-light' : 'btn-red px-8 py-4 text-lg'}`}
                onClick={hasSave ? () => setConfirming(true) : askName}
              >
                Start Investigation
              </button>
              <p className="frost-pill mt-1 flex items-center gap-2 rounded-full py-1.5 pr-4 pl-2.5 font-display text-sm font-semibold text-white/95">
                <BellArt size={22} />
                <CatalystMarkColor width={15} height={17} />
                Psst! Find all {BELL_TOTAL} hidden golden bells and {LOGO_TOTAL} hidden Catalyst logos to unlock a secret gift!
              </p>
              {storyUnlocked && (
                <button type="button" className="btn btn-light btn-sm" onClick={go(onStory)}>
                  📖 Read the Full Story
                </button>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* Pip’s opening line */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3 }}
        className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-10 flex justify-center px-3"
      >
        <div className="speech-panel flex max-w-xl items-center gap-3 rounded-[1.6rem] p-3 pr-5 text-left">
          <div className="shrink-0 rounded-full bg-gradient-to-b from-gold/70 to-gold/20 p-[3px]">
            <Portrait who="pip" size={52} />
          </div>
          <div>
            <span className="speaker-tag">Pip</span>
            <p className="mt-1 font-display text-lg leading-snug text-navy">{D.title[0].text}</p>
          </div>
        </div>
      </motion.div>
      <button
        type="button"
        onClick={onCredits}
        className="absolute top-[max(1.1rem,env(safe-area-inset-top))] left-4 z-10 rounded-full px-3 py-1 font-display text-sm tracking-wide text-white/65 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
      >
        Credits
      </button>
      <PoweredByCatalyst className="absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-10" />
    </div>
  )
}
