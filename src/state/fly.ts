import { useEffect, useState } from 'react'

// The collect animation: a found bell or logo flies to its counter in the top bar (CollectFly),
// and the counter pops when it lands.
export type FlyKind = 'bell' | 'logo'
export const FLY = 'collect:fly'
export const POP = 'collect:pop'

/** Launch the fly-to-counter animation from a screen point (defaults to the last click). */
export function flyToCounter(kind: FlyKind, x?: number, y?: number) {
  window.dispatchEvent(new CustomEvent(FLY, { detail: { kind, x, y } }))
}

/**
 * For a counter: how many items are still in the air (so the number only goes up when one lands)
 * and a bump that changes each time one arrives (to replay the pop).
 */
export function useCounterLanding(kind: FlyKind) {
  const [pending, setPending] = useState(0)
  const [bump, setBump] = useState(0)
  useEffect(() => {
    const onFly = (e: Event) => (e as CustomEvent<{ kind: FlyKind }>).detail.kind === kind && setPending((n) => n + 1)
    const onPop = (e: Event) => {
      if ((e as CustomEvent<FlyKind>).detail !== kind) return
      setPending((n) => Math.max(0, n - 1))
      setBump((b) => b + 1)
    }
    window.addEventListener(FLY, onFly)
    window.addEventListener(POP, onPop)
    return () => {
      window.removeEventListener(FLY, onFly)
      window.removeEventListener(POP, onPop)
    }
  }, [kind])
  return { pending, bump }
}
