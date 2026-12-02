import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CatalystMarkColor } from './Catalyst'
import { BellArt } from './HiddenBell'
import { FLY, POP, type FlyKind } from '../state/fly'

interface Flight {
  id: number
  kind: FlyKind
  x: number
  y: number
  tx: number
  ty: number
}

const N = 26 // points along the arc
const DURATION = 0.95

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** One collectible flying up to its counter on a curved path, leaving gold sparkles behind it. */
function FlightPath({ f, onDone }: { f: Flight; onDone: (f: Flight) => void }) {
  // a quadratic curve that bows upward and sideways, like a toss
  const cx = (f.x + f.tx) / 2 + (f.x < f.tx ? -60 : 60)
  const cy = Math.min(f.y, f.ty) - 140
  const [pts] = useState(() =>
    Array.from({ length: N }, (_, i) => {
      const t = easeInOut(i / (N - 1))
      const u = 1 - t
      return { x: u * u * f.x + 2 * u * t * cx + t * t * f.tx, y: u * u * f.y + 2 * u * t * cy + t * t * f.ty }
    }),
  )
  // two sparkles per point along the path, plus a little burst where it lands
  const [sparks] = useState(() => [
    ...pts.slice(2, -1).flatMap((p, i) =>
      [0, 1].map((k) => ({
        ...p,
        dx: (Math.random() - 0.5) * 26,
        dy: (Math.random() - 0.5) * 26,
        size: 6 + Math.random() * 7,
        delay: ((i + 2) / (N - 1)) * DURATION + k * 0.03,
        star: (i + k) % 2 === 0,
      })),
    ),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2
      return { x: f.tx, y: f.ty, dx: Math.cos(a) * 30, dy: Math.sin(a) * 22, size: 7 + Math.random() * 5, delay: DURATION - 0.02, star: i % 2 === 0 }
    }),
  ])
  const size = f.kind === 'bell' ? 38 : 30
  return (
    <>
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className="pointer-events-none fixed top-0 left-0"
          style={{ x: s.x + s.dx - s.size / 2, y: s.y + s.dy - s.size / 2, width: s.size, height: s.size }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0.3] }}
          transition={{ delay: s.delay, duration: 0.7, ease: 'easeOut' }}
        >
          {s.star ? (
            <svg viewBox="0 0 10 10" className="h-full w-full drop-shadow-[0_0_4px_rgba(255,214,120,0.95)]">
              <path d="M5 0 L6.2 3.8 L10 5 L6.2 6.2 L5 10 L3.8 6.2 L0 5 L3.8 3.8 Z" fill="#FFF1C4" />
            </svg>
          ) : (
            <span className="block h-full w-full rounded-full bg-[#FFE08A] shadow-[0_0_10px_3px_rgba(255,206,100,0.95)]" />
          )}
        </motion.span>
      ))}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 drop-shadow-[0_0_10px_rgba(255,220,140,0.9)]"
        style={{ width: size, height: size }}
        initial={{ x: pts[0].x - size / 2, y: pts[0].y - size / 2, scale: 1.3 }}
        animate={{
          x: pts.map((p) => p.x - size / 2),
          y: pts.map((p) => p.y - size / 2),
          scale: pts.map((_, i) => 1.3 + Math.sin((i / (N - 1)) * Math.PI) * 0.35 - (i / (N - 1)) * 0.75),
          rotate: pts.map((_, i) => Math.sin((i / (N - 1)) * Math.PI * 3) * 14),
        }}
        transition={{ duration: DURATION, ease: 'linear' }}
        onAnimationComplete={() => onDone(f)}
      >
        {f.kind === 'bell' ? <BellArt size={size} /> : <CatalystMarkColor width={size * 0.87} height={size} />}
      </motion.div>
    </>
  )
}

/**
 * App-wide layer for the collect animation: a found golden bell or Catalyst logo flies from where
 * it was clicked to its counter in the top bar, with trailing sparkles, and the counter pops.
 */
export function CollectFly() {
  const [flights, setFlights] = useState<Flight[]>([])
  useEffect(() => {
    let last = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const onPointer = (e: PointerEvent) => (last = { x: e.clientX, y: e.clientY })
    const onFly = (e: Event) => {
      const { kind, x, y } = (e as CustomEvent<{ kind: FlyKind; x?: number; y?: number }>).detail
      // the counter on screen right now (level or revisit header)
      const target = [...document.querySelectorAll<HTMLElement>(`[data-counter="${kind}"]`)].find((el) => el.offsetParent !== null)
      if (!target) {
        window.dispatchEvent(new CustomEvent(POP, { detail: kind }))
        return
      }
      const r = target.getBoundingClientRect()
      setFlights((f) => [
        ...f,
        { id: Date.now() + Math.random(), kind, x: x ?? last.x, y: y ?? last.y, tx: r.left + 20, ty: r.top + r.height / 2 },
      ])
    }
    window.addEventListener('pointerdown', onPointer, true)
    window.addEventListener(FLY, onFly)
    return () => {
      window.removeEventListener('pointerdown', onPointer, true)
      window.removeEventListener(FLY, onFly)
    }
  }, [])
  const done = (f: Flight) => {
    window.dispatchEvent(new CustomEvent(POP, { detail: f.kind }))
    setFlights((all) => all.filter((x) => x.id !== f.id))
  }
  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden>
      {flights.map((f) => (
        <FlightPath key={f.id} f={f} onDone={done} />
      ))}
    </div>
  )
}
