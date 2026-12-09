// One game, one tab. Each tab keeps its own copy of the clock, so two open tabs used to overwrite
// each other’s time and both sent it to the leaderboard. Now the tab opened (or taken over) last
// plays; any other tab stops its clock and shows a notice instead of the game.
import { useSyncExternalStore } from 'react'
import { freezeClock } from './clock'

const KEY = 'last-light-of-christmas:tab'
const id = Math.random().toString(36).slice(2, 10)
let active = true
const listeners = new Set<() => void>()

function claim() {
  try {
    localStorage.setItem(KEY, `${id}:${Date.now()}`)
  } catch {
    /* storage blocked: tabs can’t share a game anyway */
  }
}

if (typeof window !== 'undefined') {
  claim()
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue || e.newValue.startsWith(`${id}:`) || !active) return
    active = false
    freezeClock()
    listeners.forEach((fn) => fn())
  })
}

/** False once the game has been opened in another tab. */
export function useActiveTab() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => active,
  )
}

/** Plays here instead: reloading reads the latest save and clock, and the new page claims the game. */
export function playHere() {
  window.location.reload()
}
