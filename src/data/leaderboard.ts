// The leaderboard lives in Catalyst Data Store behind the `leaderboard` function (functions/leaderboard).
const API =
  import.meta.env.VITE_LEADERBOARD_URL ?? 'https://lastlightofchristmas-60047186764.development.catalystserverless.in/server/leaderboard/execute'

/** A request that hasn’t answered in this long is given up (and retried later). */
const TIMEOUT_MS = 12000

export interface BoardEntry {
  name: string
  timeMs: number
  /** The asking player’s own row (sent by the server; ids themselves are never sent). */
  you?: boolean
}
export interface Board {
  top: BoardEntry[]
  you: (BoardEntry & { rank: number }) | null
}

/** The server refused the request for good: sending it again won’t help. */
export class RejectedError extends Error {}

async function call(init?: RequestInit, query = '') {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${API}${query}`, { cache: 'no-store', ...init, signal: ctrl.signal })
    // 408 (timeout) and 429 (throttled under load) are worth retrying; any other 4xx is final.
    if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) throw new RejectedError(`leaderboard ${res.status}`)
    if (!res.ok) throw new Error(`leaderboard ${res.status}`)
    return await res.json()
  } finally {
    clearTimeout(t)
  }
}

// text/plain keeps POSTs "simple" requests, so the browser doesn’t need a CORS preflight.
const post = (body: unknown) => call({ method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) })

const isEntry = (e: unknown): e is BoardEntry =>
  typeof e === 'object' && e !== null && typeof (e as BoardEntry).name === 'string' && Number.isFinite((e as BoardEntry).timeMs)

/** The top times and the player’s own place. A reply of any other shape counts as a failed request. */
export async function fetchBoard(playerId: string): Promise<Board> {
  const r = await call(undefined, `?player=${encodeURIComponent(playerId)}`)
  if (!Array.isArray(r?.top)) throw new Error('leaderboard: unexpected reply')
  const you = r.you
  return {
    top: r.top.filter(isEntry).map((e: BoardEntry) => ({ name: e.name, timeMs: e.timeMs, you: e.you === true })),
    you: isEntry(you) && Number.isFinite((you as { rank?: unknown }).rank) ? (you as Board['you']) : null,
  }
}

/** Opens a run on the server when a game starts; the server keeps its start time. */
export async function startRun(playerId: string): Promise<string> {
  const r = await post({ action: 'start', playerId })
  if (typeof r?.runId !== 'string') throw new Error('leaderboard: no run id')
  return r.runId
}

/**
 * Sends a finishing time. The run id makes it safe to send again: the server answers a repeat the same way.
 * The server decides the time that counts (real time since the run started) and returns it as timeMs.
 */
export async function submitTime(
  runId: string,
  playerId: string,
  name: string,
  timeMs: number,
): Promise<{ rank: number; best: number; timeMs?: number }> {
  const r = await post({ runId, playerId, name, timeMs: Math.round(timeMs) })
  if (typeof r?.rank !== 'number' || typeof r?.best !== 'number') throw new Error('leaderboard: bad answer')
  return { rank: r.rank, best: r.best, timeMs: Number.isFinite(r.timeMs) ? r.timeMs : undefined }
}

/** Wait before retry number `attempt` (0-based): 2 s, 4 s, 8 s … up to a minute, with jitter so players don’t retry in lockstep. */
export function retryDelay(attempt: number) {
  return Math.min(60000, 2000 * 2 ** attempt) * (0.5 + Math.random())
}

/** 754000 → "12:34"; an hour or more → "1:02:03". */
export function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}
