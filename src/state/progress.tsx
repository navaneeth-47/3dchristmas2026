import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

const STORAGE_KEY = 'last-light-of-christmas:v1'

export interface Progress {
  started: boolean
  /** 1–8 are levels; 9 means the rescue is done and the ending plays. */
  currentLevel: number
  completed: number[]
  /** Saved sub-phase of each level (dialogue progress, puzzle steps). */
  levelPhase: Record<number, string>
  /** Saved mid-puzzle state, keyed by puzzle name. */
  puzzleState: Record<string, unknown>
  dialogueSeen: string[]
  gameComplete: boolean
  storyUnlocked: boolean
  muted: boolean
  musicOn: boolean
  /** Hidden golden bells found in this playthrough (ids like 'l1'). */
  eggs: string[]
  /** True for a run started with a name, so its time can go on the leaderboard. Testing shortcuts turn it off. */
  timed: boolean
  /** The finishing time, set when the last level is solved. */
  finalMs: number | null
  /** The leaderboard has accepted this run's time, so it isn't sent again. */
  submitted: boolean
  /** Sending the time failed for good (or too many tries); the final screen offers a Retry. */
  submitFailed: boolean
  /** The server's id for this run, asked for when the game starts (the server times the run too). */
  runId: string | null
  /** Where the finishing time placed on the leaderboard. */
  result: { rank: number; best: number } | null
  /** Levels playing their alternate puzzle (Flow 2). Empty means the original puzzles. */
  alt: number[]
  /** Levels playing their third set of puzzles (Flow 3). Empty means flow 1 or 2. */
  alt3: number[]
  /** Hidden Catalyst logos found in this playthrough ('mug', 'shirt', 'slate'). */
  logos: string[]
}

const fresh = (): Progress => ({
  started: false,
  currentLevel: 1,
  completed: [],
  levelPhase: {},
  puzzleState: {},
  dialogueSeen: [],
  gameComplete: false,
  storyUnlocked: false,
  muted: false,
  musicOn: true,
  eggs: [],
  timed: false,
  finalMs: null,
  submitted: false,
  submitFailed: false,
  runId: null,
  result: null,
  alt: [],
  alt3: [],
  logos: [],
})

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fresh()
    return { ...fresh(), ...JSON.parse(raw) }
  } catch {
    return fresh()
  }
}

interface ProgressApi {
  progress: Progress
  update: (fn: (p: Progress) => Progress) => void
  setPhase: (level: number, phase: string) => void
  setPuzzleState: (key: string, value: unknown) => void
  markDialogue: (id: string) => void
  completeLevel: (level: number) => void
  resetGame: () => void
}

const ProgressContext = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      /* storage unavailable: play continues unsaved */
    }
  }, [progress])

  // Keep every open tab on the same game: when another tab saves (a new game, Play Again, a find),
  // take its save instead of later writing this tab's stale copy over it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      try {
        setProgress(e.newValue ? { ...fresh(), ...JSON.parse(e.newValue) } : fresh())
      } catch {
        /* ignore a bad value */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((fn: (p: Progress) => Progress) => setProgress(fn), [])

  const api = useMemo<ProgressApi>(
    () => ({
      progress,
      update,
      setPhase: (level, phase) => update((p) => ({ ...p, levelPhase: { ...p.levelPhase, [level]: phase } })),
      setPuzzleState: (key, value) => update((p) => ({ ...p, puzzleState: { ...p.puzzleState, [key]: value } })),
      markDialogue: (id) => update((p) => (p.dialogueSeen.includes(id) ? p : { ...p, dialogueSeen: [...p.dialogueSeen, id] })),
      completeLevel: (level) =>
        update((p) => ({
          ...p,
          completed: p.completed.includes(level) ? p.completed : [...p.completed, level],
          currentLevel: Math.max(p.currentLevel, level + 1),
        })),
      resetGame: () =>
        update((p) => ({
          ...fresh(),
          storyUnlocked: p.storyUnlocked,
          muted: p.muted,
          musicOn: p.musicOn,
        })),
    }),
    [progress, update],
  )

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}

/** True when this level plays its alternate puzzle. */
export function useAlt(level: number) {
  const { progress } = useProgress()
  return (progress.alt ?? []).includes(level)
}

/** True when this level plays its Flow 3 puzzle. */
export function useAlt3(level: number) {
  const { progress } = useProgress()
  return (progress.alt3 ?? []).includes(level)
}

/** Level sub-phase that survives refreshes. */
export function useLevelPhase<T extends string>(level: number, initial: T) {
  const { progress, setPhase } = useProgress()
  const phase = (progress.levelPhase[level] as T | undefined) ?? initial
  const set = useCallback((next: T) => setPhase(level, next), [level, setPhase])
  return [phase, set] as const
}

/** Mid-puzzle state that survives refreshes. */
export function usePuzzleState<T>(key: string, initial: T | (() => T)) {
  const { progress, setPuzzleState } = useProgress()
  const stored = progress.puzzleState[key] as T | undefined
  const [fallback] = useState(initial)
  const value = stored ?? fallback
  const set = useCallback((next: T) => setPuzzleState(key, next), [key, setPuzzleState])
  return [value, set] as const
}
