import { useMemo, type CSSProperties } from 'react'
import { rng } from '../art/props'

/** Lightweight HTML snowfall overlay (CSS-animated, no JS per frame). */
export function Snow({
  count = 40,
  seed = 3,
  className = '',
  wind = 0,
  speed = 1,
}: {
  count?: number
  seed?: number
  className?: string
  /** Sideways travel in vw over one fall; negative blows the snow to the left (journeys moving right). */
  wind?: number
  /** Falls this many times faster. */
  speed?: number
}) {
  const flakes = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({
      left: wind < 0 ? r() * 200 : r() * 100,
      size: 3 + r() * 6,
      duration: (7 + r() * 9) / speed,
      delay: -r() * 16,
      drift: wind ? `${wind * (0.75 + r() * 0.5)}vw` : `${(r() - 0.5) * 80}px`,
      opacity: 0.55 + r() * 0.45,
    }))
  }, [count, seed, wind, speed])

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': f.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
