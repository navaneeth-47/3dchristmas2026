// The player's name and a random id for the leaderboard. Kept apart from game progress so a new
// game (or "Play Again") remembers who is playing.
const KEY = 'last-light-of-christmas:player'

export interface Player {
  id: string
  name: string
  /** The puzzle flow of this player's latest game (1 = original puzzles, 2 = alternates). */
  lastFlow?: 1 | 2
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
    if (saved?.id) return { id: saved.id, name: saved.name ?? '', lastFlow: saved.lastFlow }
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
 * Picks the puzzle flow for a new game: a coin flip for a first game, then the other flow on every
 * replay so returning players get fresh puzzles. `?flow=1` or `?flow=2` in the URL forces one (testing).
 */
export function pickFlow(): 1 | 2 {
  const forced = new URLSearchParams(window.location.search).get('flow')
  const last = getPlayer().lastFlow
  const flow: 1 | 2 = forced === '1' || forced === '2' ? (Number(forced) as 1 | 2) : last ? (last === 1 ? 2 : 1) : Math.random() < 0.5 ? 1 : 2
  savePlayer({ ...getPlayer(), lastFlow: flow })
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
