// The player's name and a random id for the leaderboard. Kept apart from game progress so a new
// game (or "Play Again") remembers who is playing.
const KEY = 'last-light-of-christmas:player'

export interface Player {
  id: string
  name: string
  /** The puzzle flow of this player's latest game (1 = original puzzles, 2 and 3 = alternates). */
  lastFlow?: 1 | 2 | 3
  /** Every flow this player has already played, so a replay always brings one they haven't seen. */
  seen?: (1 | 2 | 3)[]
}

function makeId() {
  try {
    return crypto.randomUUID()
  } catch {
    return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
  }
}

export function getPlayer(): Player {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Player> | null
    if (saved?.id) return { id: saved.id, name: saved.name ?? '', lastFlow: saved.lastFlow, seen: saved.seen }
  } catch {
    /* fall through to a new id */
  }
  const player = { id: makeId(), name: '' }
  savePlayer(player)
  return player
}

function savePlayer(player: Player) {
  try {
    localStorage.setItem(KEY, JSON.stringify(player))
  } catch {
    /* storage unavailable */
  }
}

export function savePlayerName(name: string) {
  savePlayer({ ...getPlayer(), name })
}

/**
 * Picks the puzzle flow for a new game. A first-time visitor gets any of the three with equal chance
 * (so visitors split 33.3% each). On every replay the player gets a flow they haven't played yet;
 * once they've played all three, the cycle starts again with any flow except the one they just had.
 * `?flow=1`, `2` or `3` in the URL forces one (testing).
 */
export function pickFlow(): 1 | 2 | 3 {
  const forced = new URLSearchParams(window.location.search).get('flow')
  const player = getPlayer()
  const all: (1 | 2 | 3)[] = [1, 2, 3]
  // saves from before this list existed only know the latest flow
  let seen = player.seen ?? (player.lastFlow ? [player.lastFlow] : [])
  let flow: 1 | 2 | 3
  if (forced === '1' || forced === '2' || forced === '3') {
    flow = Number(forced) as 1 | 2 | 3
  } else {
    let pool = all.filter((f) => !seen.includes(f))
    if (pool.length === 0) {
      seen = []
      pool = all.filter((f) => f !== player.lastFlow)
    }
    flow = pool[Math.floor(Math.random() * pool.length)]
  }
  savePlayer({ ...player, lastFlow: flow, seen: seen.includes(flow) ? seen : [...seen, flow] })
  return flow
}

/** What the leaderboard accepts: letters, digits, spaces and a little punctuation, up to 20 characters. */
export function cleanName(raw: string) {
  return raw
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N} ._'-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20)
}
