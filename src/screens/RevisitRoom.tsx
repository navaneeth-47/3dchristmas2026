import { motion } from 'framer-motion'
import { SoundButtons } from '../components/AudioManager'
import { ClayFigure, ClayRoom } from '../components/ClayScene'
import { BellCounter, HiddenBell } from '../components/HiddenBell'
import { levelMeta } from '../data/levels'
import { ROOMS } from '../data/rooms'
import { useProgress } from '../state/progress'

/**
 * Revisiting a solved level: the empty room only, with no dialogue, puzzle or hint, so the player
 * can look around for its hidden golden bell. Reached from the progress lights or a level's back
 * button; the arrows step between solved rooms.
 */
export default function RevisitRoom({
  level,
  last,
  backLabel,
  onGo,
  onBack,
}: {
  level: number
  /** The latest room that can be revisited. */
  last: number
  backLabel: string
  onGo: (level: number) => void
  onBack: () => void
}) {
  const { progress } = useProgress()
  const cfg = ROOMS[level]
  const meta = levelMeta(level)
  const bellFound = cfg.bell ? (progress.eggs ?? []).includes(cfg.bell.id) : false
  const note = !cfg.bell
    ? 'This room has no hidden bell. Try another one!'
    : bellFound
      ? 'You found this room’s golden bell already.'
      : 'Free roam: the puzzle here is solved. Can you spot the hidden golden bell?'
  return (
    <div className="relative h-full bg-navy-deep">
      <header className="game-header pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] text-white sm:px-5">
        <div className="frost-pill pointer-events-auto flex min-w-0 items-center gap-1.5 rounded-full p-1">
          <button
            type="button"
            className="icon-btn icon-btn-glass disabled:opacity-35"
            aria-label="Previous room"
            title="Previous room"
            disabled={level <= 1}
            onClick={() => onGo(level - 1)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d="M12.5 4 L6.5 10 L12.5 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="min-w-0 truncate px-1.5 font-display text-base font-semibold tracking-wide text-white [text-shadow:0_1px_6px_rgba(10,16,30,0.45)] sm:text-lg">
            <span className="font-normal text-white/70">Revisiting · </span>
            {meta.title}
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-glass disabled:opacity-35"
            aria-label="Next room"
            title="Next room"
            disabled={level >= last}
            onClick={() => onGo(level + 1)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d="M7.5 4 L13.5 10 L7.5 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button type="button" className="btn btn-sm frost-pill !rounded-full !px-4 !py-2 !text-white" onClick={onBack}>
            {backLabel}
          </button>
          <BellCounter />
          <SoundButtons dark />
        </div>
      </header>
      <main key={level} className="relative h-full">
        <ClayRoom room={cfg.room} label={cfg.label} bg={cfg.bg}>
          {cfg.bell && <HiddenBell {...cfg.bell} />}
          {cfg.decor?.map((d) => (
            <ClayFigure key={d.name} name={d.name} x={d.x} y={d.y} h={d.h} aspect={d.aspect} />
          ))}
        </ClayRoom>
        <motion.p
          key={note}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="frost-pill pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 rounded-full px-5 py-2 text-center font-display text-sm font-semibold whitespace-nowrap text-white"
        >
          {note}
        </motion.p>
      </main>
    </div>
  )
}
