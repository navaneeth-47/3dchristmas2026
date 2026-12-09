// The leaderboard clock. Kept outside React state on purpose: ticking game progress every second
// re-rendered the whole game and restarted timers in the levels (Level 8's ending never fired).
// Time is saved to its own storage key every few seconds and when the page is hidden or closed.
export const CLOCK_KEY = 'last-light-of-christmas:clock'
const KEY = CLOCK_KEY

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
let wanted = false // the game wants the clock running (in a level, a journey or a revisit)
let held = false // paused anyway: the "widen your window" notice is showing
let frozen = false // the game was opened in another tab: this tab no longer keeps time

function save() {
  if (frozen) return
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

function sync() {
  const on = wanted && !held && !frozen
  if (on && since == null) {
    // Another tab may have played on since this tab read the clock: carry on from the saved time.
    base = Math.max(base, load())
    since = performance.now()
  } else if (!on && since != null) {
    base = clockMs()
    since = null
    save()
  }
}

export function startClock() {
  wanted = true
  sync()
}

export function stopClock() {
  wanted = false
  sync()
}

/** Pauses the clock while something outside the game covers it (true), then lets it run again (false). */
export function holdClock(hold: boolean) {
  held = hold
  sync()
}

/** Saves the time one last time and stops keeping it in this tab (the game moved to another tab). */
export function freezeClock() {
  if (since != null) {
    base = clockMs()
    since = null
    save()
  }
  frozen = true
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
