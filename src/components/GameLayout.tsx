import type { ReactNode } from 'react'
import { levelMeta } from '../data/levels'
import { useFlare } from '../state/celebrate'
import { useProgress } from '../state/progress'
import { SoundButtons } from './AudioManager'
import { BellCounter } from './HiddenBell'
import { HintButton } from './HintButton'

// Testing aid: on while developing, or on the live site when the URL has ?test.
const TEST_MODE = import.meta.env.DEV || new URLSearchParams(window.location.search).has('test')

// The phase each level reaches once its puzzle is solved. Level 8's answer is the door PIN;
// the rescue and lockdown that follow still play out.
const SOLVED: Record<number, string> = { 1: 'done', 2: 'done', 3: 'done', 4: 'done', 5: 'done', 6: 'done', 7: 'done', 8: 'unlocked' }
const AFTER_SOLVED: Record<number, string[]> = { 8: ['unlocked', 'freeing', 'rescue', 'lockdown', 'caught'] }

/** Testing buttons: jump to the previous or next level (earlier levels count as solved). */
function LevelJump({ level }: { level: number }) {
  const { update } = useProgress()
  const go = (to: number) =>
    update((p) => ({
      ...p,
      currentLevel: to,
      completed: Array.from({ length: to - 1 }, (_, i) => i + 1),
      // Start the target level fresh, from its first step.
      levelPhase: Object.fromEntries(Object.entries(p.levelPhase).filter(([k]) => Number(k) !== to)),
    }))
  const cls = 'btn btn-sm !bg-white/15 !px-2.5 !py-1.5 !text-[0.7rem] !text-white disabled:opacity-40'
  return (
    <>
      <button type="button" className={cls} disabled={level <= 1} title="Testing: previous level" onClick={() => go(level - 1)}>
        ‹ Back
      </button>
      <button type="button" className={cls} disabled={level >= 8} title="Testing: next level" onClick={() => go(level + 1)}>
        Next ›
      </button>
    </>
  )
}

/** Testing button: marks the current level's puzzle as solved so every screen can be checked quickly. */
function SkipAnswer({ level }: { level: number }) {
  const { progress, setPhase } = useProgress()
  const phase = progress.levelPhase[level]
  // 3D Level 7 has two puzzles: the first press sorts the footage, the second finds the truck.
  const twoStep = level === 7
  const firstDone = twoStep && ['reveal', 'explore'].includes(phase ?? '')
  const target = twoStep && !firstDone ? 'reveal' : SOLVED[level]
  const solved = (AFTER_SOLVED[level] ?? [SOLVED[level]]).includes(phase ?? '')
  return (
    <button
      type="button"
      className="btn btn-sm !bg-white/15 !px-3 !py-1.5 !text-[0.7rem] !text-white disabled:opacity-40"
      disabled={solved}
      title="Testing: solve this level's puzzle"
      onClick={() => setPhase(level, target)}
    >
      Skip answer
    </button>
  )
}

const BULBS = ['#EA4335', '#F9C846', '#8BCDF2', '#18865B', '#EA4335', '#F9C846', '#8BCDF2', '#18865B']

/** Eight Christmas lights: one lights up for each solved level. */
export function ProgressLights({
  level,
  solved = false,
  flare = false,
  onPick,
}: {
  level: number
  solved?: boolean
  flare?: boolean
  /** When given, the lights of completed levels become buttons that revisit that room. */
  onPick?: (level: number) => void
}) {
  const { progress } = useProgress()
  return (
    <svg viewBox="0 0 184 30" className="h-6 w-auto sm:h-7" role="img" aria-label={`${progress.completed.length} of 8 clues solved`}>
      <path d="M2 6 Q46 18 92 6 Q138 18 182 6" fill="none" stroke="#2B3A2E" strokeWidth="2" />
      {BULBS.map((c, i) => {
        const x = 12 + i * 22.5
        const y = 9 + Math.sin(((i + 0.5) / 4) * Math.PI) * 2.5
        const isCurrent = i + 1 === level
        // the current level's bulb lights as soon as its puzzle is solved, and flares while celebrating
        const lit = progress.completed.includes(i + 1) || (isCurrent && solved)
        const flaring = isCurrent && flare
        const current = isCurrent && !lit
        const pickable = !!onPick && progress.completed.includes(i + 1) && !isCurrent
        return (
          <g
            key={i}
            className={pickable ? 'bulb-pick' : undefined}
            role={pickable ? 'button' : undefined}
            tabIndex={pickable ? 0 : undefined}
            aria-label={pickable ? `Revisit ${levelMeta(i + 1).title}` : undefined}
            onClick={pickable ? () => onPick(i + 1) : undefined}
            onKeyDown={
              pickable
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onPick(i + 1)
                    }
                  }
                : undefined
            }
          >
            {pickable && <title>{`Revisit: ${levelMeta(i + 1).title}`}</title>}
            {pickable && <rect x={x - 11} y={0} width={22} height={30} fill="transparent" />}
            <rect x={x - 2.5} y={y - 2} width={5} height={5} rx={1} fill="#3A4A3E" />
            <ellipse
              cx={x}
              cy={y + 10}
              rx={5.5}
              ry={8}
              fill={lit || flaring ? c : '#53627a'}
              opacity={lit || flaring ? 1 : current ? 0.9 : 0.55}
              stroke={current ? '#fff' : 'none'}
              strokeWidth={1.5}
            />
            {(lit || flaring) && <ellipse cx={x} cy={y + 10} rx={9} ry={11} fill={c} opacity={0.25} />}
            {flaring && <ellipse className="bulb-flare" cx={x} cy={y + 10} rx={9} ry={11} fill={c} />}
          </g>
        )
      })}
    </svg>
  )
}

export function GameLayout({
  level,
  onHome,
  onRevisit,
  children,
}: {
  level: number
  onHome: () => void
  onRevisit?: (level: number) => void
  children: ReactNode
}) {
  const meta = levelMeta(level)
  const { progress } = useProgress()
  const phase = progress.levelPhase[level]
  const solved = (AFTER_SOLVED[level] ?? [SOLVED[level]]).includes(phase ?? '')
  const flare = useFlare()
  // Once a level is solved and the game has moved on, a back button revisits the room before this one.
  const prevSolved = !!onRevisit && level > 1 && progress.completed.includes(level - 1)
  return (
    <div className="relative h-full bg-navy-deep">
      {/* No bar: only the controls float over the scene, each on frosted glass. Clicks between them reach the room. */}
      <header
        className={`game-header pointer-events-none absolute inset-x-0 top-0 ${flare ? 'z-[45]' : 'z-30'} flex items-center justify-between gap-2 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] text-white sm:px-5`}
      >
        <div className="frost-pill pointer-events-auto flex min-w-0 items-center gap-3 rounded-full py-1 pr-4 pl-1">
          <button type="button" className="icon-btn icon-btn-glass" aria-label="Main menu" onClick={onHome}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path
                d="M3 10 L10 3.5 L17 10 M5.5 8 V16.5 H14.5 V8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </button>
          {prevSolved && (
            <button
              type="button"
              className="icon-btn icon-btn-glass"
              aria-label={`Back to the previous room: ${levelMeta(level - 1).title}`}
              title={`Back to ${levelMeta(level - 1).title}`}
              onClick={() => onRevisit(level - 1)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                <path d="M12.5 4 L6.5 10 L12.5 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <div className="min-w-0 leading-tight">
            <div className="truncate font-display text-base font-semibold tracking-wide text-white [text-shadow:0_1px_6px_rgba(10,16,30,0.45)] sm:text-lg">
              {meta.title}
            </div>
          </div>
        </div>
        <div className="frost-pill pointer-events-auto hidden rounded-full px-3 py-1.5 sm:block">
          <ProgressLights level={level} solved={solved} flare={flare} onPick={onRevisit} />
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          {TEST_MODE && <LevelJump level={level} />}
          {TEST_MODE && <SkipAnswer level={level} />}
          <BellCounter />
          <SoundButtons dark />
        </div>
      </header>
      <main className="relative h-full">{children}</main>
      <HintButton level={level} />
    </div>
  )
}
