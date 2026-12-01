import { useEffect, useState } from 'react'
import { playSfx } from '../audio/sound'

// Two tiny app-wide signals, so every puzzle reacts the same way to a right or wrong answer.
const SOLVED = 'puzzle:solved'
const WRONG = 'puzzle:wrong'

/** A puzzle was solved: a short confetti pop, confetti and snow, and the progress light flares. */
export function celebrate() {
  playSfx('pop')
  window.dispatchEvent(new Event(SOLVED))
}

/** A wrong answer: Pip pipes up with a light-hearted line (the puzzle keeps its own shake and message). */
export function fumble() {
  window.dispatchEvent(new Event(WRONG))
}

export function usePuzzleEvent(kind: 'solved' | 'wrong', handler: () => void) {
  useEffect(() => {
    const name = kind === 'solved' ? SOLVED : WRONG
    window.addEventListener(name, handler)
    return () => window.removeEventListener(name, handler)
  })
}

/** True for `ms` after each solved puzzle (drives the progress light's flare). */
export function useFlare(ms = 2400) {
  const [on, setOn] = useState(0)
  usePuzzleEvent('solved', () => setOn((n) => n + 1))
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setOn(0), ms)
    return () => clearTimeout(t)
  }, [on, ms])
  return on > 0
}
