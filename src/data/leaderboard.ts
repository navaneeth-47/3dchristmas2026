// The leaderboard lives in Catalyst Data Store behind the `leaderboard` function (functions/leaderboard).
const API =
  import.meta.env.VITE_LEADERBOARD_URL ?? 'https://lastlightofchristmas-60047186764.development.catalystserverless.in/server/leaderboard/execute'

export interface BoardEntry {
  name: string
  timeMs: number
}
export interface Board {
  top: BoardEntry[]
  you: (BoardEntry & { rank: number }) | null
}

export async function fetchBoard(playerId: string): Promise<Board> {
  const res = await fetch(`${API}?player=${encodeURIComponent(playerId)}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`leaderboard ${res.status}`)
  return res.json()
}

export class RejectedError extends Error {}

/** Sends a finishing time. Throws RejectedError when the server refuses it (no point retrying). */
export async function submitTime(playerId: string, name: string, timeMs: number): Promise<{ rank: number; best: number }> {
  // text/plain keeps this a "simple" request, so the browser doesn't need a CORS preflight.
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ playerId, name, timeMs: Math.round(timeMs) }),
  })
  if (res.status >= 400 && res.status < 500) throw new RejectedError(`leaderboard ${res.status}`)
  if (!res.ok) throw new Error(`leaderboard ${res.status}`)
  return res.json()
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
