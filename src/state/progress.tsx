import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

// The key keeps its old name so existing games carry on; the save’s own `version` says its layout.
export const STORAGE_KEY = 'last-light-of-christmas:v1'
/**
 * 2: Level 6 ends with the footage puzzle (it used to be the first half of Level 7).
 * 3: music starts off (sound effects stay on); older saves had it on by default.
 */
const SAVE_VERSION = 3

export interface Progress {
  /** Layout of this save (see SAVE_VERSION). Saves from before versions count as 1. */
  version: number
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
  /** Hidden golden bells found so far (ids like 'l1'). Kept when the game is played again. */
  eggs: string[]
  /** True for a run started with a name, so its time can go on the leaderboard. Testing shortcuts turn it off. */
  timed: boolean
  /** The finishing time, set when the last level is solved. */
  finalMs: number | null
  /** The leaderboard has accepted this run’s time, so it isn’t sent again. */
  submitted: boolean
  /** Sending the time failed for good (or too many tries); the final screen offers a Retry. */
  submitFailed: boolean
  /** The server’s id for this run, asked for when the game starts (the server times the run too). */
  runId: string | null
  /** Where the finishing time placed on the leaderboard. */
  /** The leaderboard's answer; timeMs is the time the server counted (it can be longer than the game's clock). */
  result: { rank: number; best: number; timeMs?: number } | null
  /** Levels playing their alternate puzzle (Flow 2). Empty means the original puzzles. */
  alt: number[]
  /** Levels playing their third set of puzzles (Flow 3). Empty means flow 1 or 2. */
  alt3: number[]
  /** Hidden Catalyst logos found so far ('mug', 'shirt', 'slate'). Kept when the game is played again. */
  logos: string[]
}

const fresh = (): Progress => ({
  version: SAVE_VERSION,
  started: false,
  currentLevel: 1,
  completed: [],
  levelPhase: {},
  puzzleState: {},
  dialogueSeen: [],
  gameComplete: false,
  storyUnlocked: false,
  muted: false,
  musicOn: false,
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

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
const level = (v: unknown) => (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 9 ? (v as number) : null)
const levels = (v: unknown) => (Array.isArray(v) ? [...new Set(v.map(level).filter((n): n is number => n !== null && n <= 8))] : [])
const strings = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === 'string'))] : [])
const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null)

/**
 * A save read from storage, field by field: anything missing or of the wrong type falls back to a
 * new game’s value, so a damaged or older save can never break the game on load.
 */
export function readSave(raw: unknown): Progress {
  const d = fresh()
  if (!isObj(raw)) return d
  const phases: Record<number, string> = {}
  if (isObj(raw.levelPhase)) for (const [k, v] of Object.entries(raw.levelPhase)) if (level(Number(k)) && typeof v === 'string') phases[Number(k)] = v
  const r = raw.result
  const p: Progress = {
    version: typeof raw.version === 'number' ? raw.version : 1,
    started: bool(raw.started, d.started),
    currentLevel: level(raw.currentLevel) ?? d.currentLevel,
    completed: levels(raw.completed),
    levelPhase: phases,
    puzzleState: isObj(raw.puzzleState) ? raw.puzzleState : {},
    dialogueSeen: strings(raw.dialogueSeen),
    gameComplete: bool(raw.gameComplete, d.gameComplete),
    storyUnlocked: bool(raw.storyUnlocked, d.storyUnlocked),
    muted: bool(raw.muted, d.muted),
    musicOn: bool(raw.musicOn, d.musicOn),
    eggs: strings(raw.eggs),
    timed: bool(raw.timed, d.timed),
    finalMs: time(raw.finalMs),
    submitted: bool(raw.submitted, d.submitted),
    submitFailed: bool(raw.submitFailed, d.submitFailed),
    runId: typeof raw.runId === 'string' ? raw.runId : null,
    result:
      isObj(r) && time(r.rank) != null && time(r.best) != null
        ? { rank: r.rank as number, best: r.best as number, timeMs: time(r.timeMs) ?? undefined }
        : null,
    alt: levels(raw.alt),
    alt3: levels(raw.alt3),
    logos: strings(raw.logos),
  }
  return migrate(p)
}

/** Brings an older save up to SAVE_VERSION. */
function migrate(p: Progress): Progress {
  if (p.version < 2) {
    // Level 6 used to stop at the factory computer ('done') and Level 7 began with the footage
    // ('intro', 'footage', 'reveal'). Now Level 6 ends once the footage is sorted, so a game in
    // between goes back into Level 6 at the same spot.
    const phases = { ...p.levelPhase }
    const seven = phases[7]
    if (p.currentLevel === 6) {
      if (phases[6] === 'done') phases[6] = 'found'
    } else if (p.currentLevel === 7 && seven !== 'explore' && seven !== 'done') {
      phases[6] = seven === 'reveal' ? 'done' : seven === 'footage' ? 'footage' : 'room'
      delete phases[7]
      p = { ...p, currentLevel: 6, completed: p.completed.filter((l) => l !== 6) }
    } else if (p.currentLevel > 6) {
      phases[6] = 'done'
    }
    p = { ...p, levelPhase: phases }
  }
  if (p.version < 3) p = { ...p, musicOn: false }
  return { ...p, version: SAVE_VERSION }
}

function parse(raw: string | null): Progress {
  if (!raw) return fresh()
  try {
    return readSave(JSON.parse(raw))
  } catch {
    return fresh()
  }
}

function load(): Progress {
  try {
    return parse(localStorage.getItem(STORAGE_KEY))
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
  // take its save instead of later writing this tab’s stale copy over it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      setProgress(parse(e.newValue))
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
          // a replay keeps what was earned: the story, and the bells and logos (so the gift stays unlocked)
          storyUnlocked: p.storyUnlocked,
          eggs: p.eggs,
          logos: p.logos,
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
