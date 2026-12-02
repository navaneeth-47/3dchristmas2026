// The leaderboard clock. Kept outside React state on purpose: ticking game progress every second
// re-rendered the whole game and restarted timers in the levels (Level 8's ending never fired).
// Time is saved to its own storage key every few seconds and when the page is hidden or closed.
const KEY = 'last-light-of-christmas:clock'

function load() {
  try {
    const n = Number(localStorage.getItem(KEY))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

let base = load()
let since: number | null = null // performance.now() when the clock last started

function save() {
  try {
    localStorage.setItem(KEY, String(Math.round(clockMs())))
  } catch {
    /* storage unavailable */
  }
}

/** Time on the clock so far. */
export function clockMs() {
  return base + (since == null ? 0 : performance.now() - since)
}

export function startClock() {
  if (since == null) since = performance.now()
}

export function stopClock() {
  if (since == null) return
  base = clockMs()
  since = null
  save()
}

export function resetClock() {
  base = 0
  since = since == null ? null : performance.now()
  save()
}

if (typeof window !== 'undefined') {
  window.setInterval(() => since != null && save(), 5000)
  window.addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => document.hidden && save())
}
