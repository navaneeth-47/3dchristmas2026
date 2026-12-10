import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react'
import { AudioManager } from './components/AudioManager'
import { Celebration } from './components/Celebration'
import { ClickSparkles } from './components/ClickSparkles'
import { PipQuip } from './components/PipQuip'
import { BellToast } from './components/HiddenBell'
import { LogoToast } from './components/CatalystEggs'
import { CollectFly } from './components/CollectFly'
import { DesktopOnly } from './components/DesktopOnly'
import { GameLayout } from './components/GameLayout'
import { preloadJourney } from './components/journeyAssets'
import { preloadClayFX } from './components/LazyClayFX'
import { ALT_LEVELS, levelMeta } from './data/levels'
import type { LevelProps } from './levels/types'
import { StartScreen } from './screens/StartScreen'
import { RejectedError, retryDelay, startRun, submitTime } from './data/leaderboard'
import { clockMs, resetClock, startClock, stopClock } from './state/clock'
import { getPlayer, pickFlow, savePlayerName } from './state/player'
import { ProgressProvider, useProgress } from './state/progress'
import { playHere, useActiveTab } from './state/tabs'
import { Portrait } from './art/characters'

/** Tries before a finishing time is given up and the final screen offers a Retry. */
const SUBMIT_TRIES = 8

// Each soft clay 3D level is its own chunk, fetched only when needed (and prefetched one level ahead).
const LEVEL_LOADERS: Record<number, () => Promise<{ default: ComponentType<LevelProps> }>> = {
  1: () => import('./levels/clay/Level1Clay'),
  2: () => import('./levels/clay/Level2Clay'),
  3: () => import('./levels/clay/Level3Clay'),
  4: () => import('./levels/clay/Level4Clay'),
  5: () => import('./levels/clay/Level5Clay'),
  6: () => import('./levels/clay/Level6Clay'),
  7: () => import('./levels/clay/Level7Clay'),
  8: () => import('./levels/clay/Level8Clay'),
}
const LEVELS = Object.fromEntries(Object.entries(LEVEL_LOADERS).map(([k, load]) => [k, lazy(load)])) as Record<number, ComponentType<LevelProps>>

const Ending = lazy(() => import('./screens/clay/ClayEnding'))
const ClayTransition = lazy(() => import('./components/ClayTransition'))
const FinalScreen = lazy(() => import('./screens/FinalScreen'))
const Storybook = lazy(() => import('./components/Storybook'))
const Credits = lazy(() => import('./screens/Credits'))
const RevisitRoom = lazy(() => import('./screens/RevisitRoom'))

type Screen =
  | { name: 'menu' }
  | { name: 'level' }
  | { name: 'transition'; level: number }
  | { name: 'ending' }
  | { name: 'final' }
  | { name: 'story'; back: 'menu' | 'final' }
  | { name: 'credits' }
  | { name: 'revisit'; level: number; back: 'level' | 'final' }

function Loading() {
  return (
    <div className="grid h-full place-items-center bg-navy-deep">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-gold" />
    </div>
  )
}

function Game() {
  const { progress, update, completeLevel, resetGame } = useProgress()
  const [screen, setScreen] = useState<Screen>({ name: 'menu' })
  const level = Math.min(progress.currentLevel, 8)
  // If the game was reset (Play Again here or in another tab), never stay inside the old game.
  useEffect(() => {
    if (!progress.started && screen.name !== 'menu' && screen.name !== 'credits' && !(screen.name === 'story' && screen.back === 'menu'))
      setScreen({ name: 'menu' })
  }, [progress.started, screen])
  useEffect(() => {
    // On the title screen, quietly fetch the level the player will start in (code and pictures)
    // and the three.js effects, once the title picture has had its head start.
    if (screen.name !== 'menu') return
    const t = setTimeout(() => {
      void LEVEL_LOADERS[level]()
      preloadClayFX()
    }, 800)
    return () => clearTimeout(t)
  }, [screen.name, level])

  useEffect(() => {
    // Warm up the next chunk so the journey doesn’t wait on the network.
    if (screen.name === 'level' && level < 8) {
      void LEVEL_LOADERS[level + 1]()
      // The journey screen and its pictures too, so it appears complete the moment the level ends.
      void import('./components/ClayTransition')
      const next = levelMeta(level + 1).arrival
      if (next) void preloadJourney(next)
    }
    if (screen.name === 'level' && level === 8) void import('./screens/clay/ClayEnding')
  }, [screen.name, level])

  // The leaderboard clock: runs from Start Investigation until Santa is safe, on every screen
  // including the main menu (a pause there would let a puzzle be worked out off the clock). It keeps
  // running in a background tab, since some clues are looked up in other tabs.
  const clockOn = progress.timed && progress.started && progress.finalMs == null
  useEffect(() => {
    if (!clockOn) return
    startClock()
    return stopClock
  }, [clockOn])

  // A timed game asks the server for a run as soon as it starts: the server keeps the start time, so
  // it can tell a real finishing time from a made-up one. Retried quietly while the player plays.
  const { timed, started, finalMs, submitted, submitFailed, runId } = progress
  useEffect(() => {
    if (!timed || !started || finalMs != null || runId) return
    const playerId = getPlayer().id
    let live = true
    let tries = 0
    let again: ReturnType<typeof setTimeout> | undefined
    const attempt = () =>
      startRun(playerId)
        .then((id) => live && update((p) => (p.timed && !p.runId && p.finalMs == null ? { ...p, runId: id } : p)))
        .catch((e) => {
          if (live && !(e instanceof RejectedError) && ++tries < SUBMIT_TRIES) again = setTimeout(attempt, retryDelay(tries - 1))
        })
    attempt()
    return () => {
      live = false
      clearTimeout(again)
    }
  }, [timed, started, finalMs, runId, update])

  // Send the finishing time once. Network trouble, timeouts and throttling (408/429/5xx) are retried
  // with growing, jittered waits; after SUBMIT_TRIES, or a refusal, the final screen shows a Retry.
  // The run id lets the server ignore a repeat, so a retry after a lost answer is never counted twice.
  useEffect(() => {
    if (!timed || finalMs == null || submitted || submitFailed) return
    const player = getPlayer()
    let live = true
    let tries = 0
    let again: ReturnType<typeof setTimeout> | undefined
    let run = runId
    const fail = () => update((p) => ({ ...p, submitFailed: true }))
    if (!player.name) {
      fail()
      return
    }
    const attempt = async () => {
      try {
        // no run yet (its request failed while playing): ask now
        run ??= await startRun(player.id)
        const r = await submitTime(run, player.id, player.name, finalMs)
        if (live) update((p) => ({ ...p, submitted: true, submitFailed: false, result: { rank: r.rank, best: r.best, timeMs: r.timeMs } }))
      } catch (e) {
        if (!live) return
        if (e instanceof RejectedError || ++tries >= SUBMIT_TRIES) fail()
        else again = setTimeout(attempt, retryDelay(tries - 1))
      }
    }
    void attempt()
    return () => {
      live = false
      clearTimeout(again)
    }
  }, [timed, finalMs, submitted, submitFailed, runId, update])

  const finishLevel = useCallback(() => {
    const done = level
    completeLevel(done)
    if (done === 8) {
      update((p) => ({ ...p, storyUnlocked: true, finalMs: p.timed && p.finalMs == null ? clockMs() : p.finalMs }))
      setScreen({ name: 'ending' })
    } else if (done === 6) {
      // The security room is just across the factory floor, so no journey screen.
      setScreen({ name: 'level' })
    } else {
      setScreen({ name: 'transition', level: done + 1 })
    }
  }, [level, completeLevel, update])

  const continueGame = () => {
    if (progress.gameComplete) setScreen({ name: 'final' })
    else if (progress.currentLevel > 8) setScreen({ name: 'ending' })
    else setScreen({ name: 'level' })
  }

  const startNew = (name: string) => {
    savePlayerName(name)
    resetGame()
    resetClock()
    const flow = pickFlow()
    update((p) => ({ ...p, started: true, timed: true, alt: flow === 2 ? [...ALT_LEVELS] : [], alt3: flow === 3 ? [...ALT_LEVELS] : [] }))
    setScreen({ name: 'level' })
  }

  const CurrentLevel = LEVELS[level]

  return (
    <div className="h-full">
      <AudioManager />
      <Suspense fallback={<Loading />}>
        {screen.name === 'menu' && (
          <StartScreen
            hasSave={progress.started}
            storyUnlocked={progress.storyUnlocked /* kept across replays once the game has been finished */}
            onStart={startNew}
            onContinue={continueGame}
            onStory={() => setScreen({ name: 'story', back: 'menu' })}
            onCredits={() => setScreen({ name: 'credits' })}
          />
        )}
        {(screen.name === 'level' || screen.name === 'transition') && (
          <GameLayout
            level={level}
            onHome={() => setScreen({ name: 'menu' })}
            onRevisit={(l) => setScreen({ name: 'revisit', level: l, back: 'level' })}
          >
            <Suspense fallback={<Loading />}>
              {/* key: a fresh component per level so no state leaks between levels */}
              <CurrentLevel key={`${level}${(progress.alt ?? []).includes(level) ? 'b' : (progress.alt3 ?? []).includes(level) ? 'c' : 'a'}`} onComplete={finishLevel} />
            </Suspense>
          </GameLayout>
        )}
        <AnimatePresence>
          {screen.name === 'transition' && (
            <Suspense key={screen.level} fallback={null}>
              <ClayTransition arrival={levelMeta(screen.level).arrival!} onDone={() => setScreen({ name: 'level' })} />
            </Suspense>
          )}
        </AnimatePresence>
        {screen.name === 'ending' && (
          <Ending
            onDone={() => {
              update((p) => ({ ...p, gameComplete: true, storyUnlocked: true }))
              setScreen({ name: 'final' })
            }}
          />
        )}
        {screen.name === 'final' && (
          <FinalScreen
            onRevisit={(l) => setScreen({ name: 'revisit', level: l, back: 'final' })}
            onStory={() => setScreen({ name: 'story', back: 'final' })}
            onPlayAgain={() => {
              resetGame()
              setScreen({ name: 'menu' })
            }}
          />
        )}
        {screen.name === 'story' && (
          <Storybook onBack={() => setScreen(screen.back === 'final' ? { name: 'final' } : { name: 'menu' })} backLabel={screen.back === 'final' ? 'Back to the ending' : 'Back to the menu'} />
        )}
        {screen.name === 'credits' && <Credits onBack={() => setScreen({ name: 'menu' })} />}
        {screen.name === 'revisit' && (
          <RevisitRoom
            level={screen.level}
            // the latest room that can be revisited: every room after the game, otherwise the one before the current level
            last={screen.back === 'final' ? 8 : level - 1}
            backLabel={screen.back === 'final' ? 'Back to the ending' : 'Back to the game'}
            onGo={(l) => setScreen({ ...screen, level: l })}
            onBack={() => setScreen(screen.back === 'final' ? { name: 'final' } : { name: 'level' })}
            // during the game, the next arrow on the last solved room returns to the current puzzle
            onPastLast={screen.back === 'level' ? () => setScreen({ name: 'level' }) : undefined}
          />
        )}
      </Suspense>
    </div>
  )
}

/** Shown in a tab whose game was opened in another tab (only one tab keeps the clock). */
function OtherTabNotice() {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-[#1c2a45] to-navy-deep px-6 text-center text-white">
      <div className="rounded-full bg-gradient-to-b from-gold/70 to-gold/20 p-1">
        <Portrait who="pip" size={96} mood="thinking" />
      </div>
      <h1 className="mt-6 font-display text-3xl leading-tight font-bold">The game is open in another tab</h1>
      <p className="mt-3 max-w-sm font-display text-lg text-white/85">Your clock and progress carry on there. Play in one tab at a time.</p>
      <button type="button" className="btn btn-red mt-6 px-7" onClick={playHere}>
        Play in this tab
      </button>
    </div>
  )
}

export default function App() {
  const activeTab = useActiveTab()
  return (
    <DesktopOnly>
      <ClickSparkles />
      <Celebration />
      <PipQuip />
      <CollectFly />
      <ProgressProvider>
        {activeTab ? (
          <>
            {/* the toasts read progress (their "all found" message depends on bells and logos together) */}
            <BellToast />
            <LogoToast />
            <Game />
          </>
        ) : (
          <OtherTabNotice />
        )}
      </ProgressProvider>
    </DesktopOnly>
  )
}
