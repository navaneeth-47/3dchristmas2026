import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useState, type MouseEvent, useRef } from 'react'
import { playSfx } from '../audio/sound'
import { useProgress } from '../state/progress'
import { flyToCounter, useCounterLanding } from '../state/fly'
import { SCENE_SCALE } from './ClayScene'
import { clayAsset } from './clayAsset'

/** How many golden bells are hidden across the game. Finding them all unlocks Santa’s postcard. */
export const BELL_TOTAL = 5

const FOUND = 'bell:found'

/**
 * A small golden jingle bell with a red bow, drawn in a 100×100 box (bottom of the bell ≈ y 92).
 * Matte, clay-like shading. `tint` washes the bell in the room’s light so it sits in the scene;
 * `shadow` adds a soft blurred contact shadow under it.
 */
export function BellArt({ size, tint, tintStrength = 0, shadow = true }: { size?: number; tint?: string; tintStrength?: number; shadow?: boolean }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={`gold-${id}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F7E7AE" />
          <stop offset="0.4" stopColor="#DDB04E" />
          <stop offset="0.78" stopColor="#A87424" />
          <stop offset="1" stopColor="#6A4612" />
        </radialGradient>
        <linearGradient id={`bow-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9504A" />
          <stop offset="1" stopColor="#9E2A24" />
        </linearGradient>
        <clipPath id={`shape-${id}`}>
          <circle cx="50" cy="61" r="30" />
          <path d="M50 30 C40 16 26 18 30 30 C33 38 44 34 50 30 Z M50 30 C60 16 74 18 70 30 C67 38 56 34 50 30 Z M47 32 L40 46 L45 44 L47 48 Z M53 32 L60 46 L55 44 L53 48 Z" />
          <circle cx="50" cy="28" r="8" />
        </clipPath>
      </defs>
      {shadow && (
        <>
          <ellipse cx="50" cy="92" rx="34" ry="8" fill="#120c08" opacity="0.22" style={{ filter: 'blur(6px)' }} />
          <ellipse cx="50" cy="91" rx="20" ry="4" fill="#120c08" opacity="0.4" style={{ filter: 'blur(2.5px)' }} />
        </>
      )}
      <circle cx="50" cy="28" r="5.5" fill="none" stroke="#9A6A1A" strokeWidth="3.5" />
      <circle cx="50" cy="61" r="30" fill={`url(#gold-${id})`} />
      <path d="M21.5 57 Q50 68 78.5 57" fill="none" stroke="#7E5414" strokeWidth="3" opacity="0.5" />
      <circle cx="50" cy="75" r="5.2" fill="#3E2604" />
      <path d="M50 75 V88" stroke="#3E2604" strokeWidth="4.2" strokeLinecap="round" />
      <ellipse cx="39" cy="47" rx="8" ry="4.5" fill="#fff" opacity="0.28" transform="rotate(-28 39 47)" />
      {/* underside occlusion so it sits on the surface */}
      <ellipse cx="50" cy="86" rx="22" ry="6" fill="#2a1a06" opacity="0.25" clipPath={`url(#shape-${id})`} />
      {/* red bow */}
      <path d="M50 30 C40 16 26 18 30 30 C33 38 44 34 50 30 Z" fill={`url(#bow-${id})`} />
      <path d="M50 30 C60 16 74 18 70 30 C67 38 56 34 50 30 Z" fill={`url(#bow-${id})`} />
      <path d="M47 32 L40 46 L45 44 L47 48 Z M53 32 L60 46 L55 44 L53 48 Z" fill="#8E2420" />
      <circle cx="50" cy="30.5" r="5" fill="#A82A25" />
      {tint && tintStrength > 0 && (
        <rect
          x="0"
          y="0"
          width="100"
          height="100"
          fill={tint}
          opacity={tintStrength}
          clipPath={`url(#shape-${id})`}
          style={{ mixBlendMode: 'multiply' }}
        />
      )}
    </svg>
  )
}

type Box = { x: number; y: number; w: number; h: number }

/**
 * A hidden golden bell placed in a room, at (x, y) = where its base touches the surface, in room-render
 * units (1536 wide, like the ClayLayer boxes). Drawn over the room picture, nothing in the room changes.
 * - `tint`/`tintStrength` wash it in the room’s light; `dim` darkens it for night rooms.
 * - `cover` tucks it behind a clickable object: a small patch of that object’s layer is redrawn on top
 *   (clicks pass through), so the bell peeks out from behind it but stays clickable.
 * Clicking collects it; found bells stay gone for this playthrough.
 */
export function HiddenBell({
  id,
  x,
  y,
  size = 30,
  dim = 1,
  tint,
  tintStrength = 0,
  cover,
}: {
  id: string
  x: number
  y: number
  size?: number
  dim?: number
  tint?: string
  tintStrength?: number
  cover?: { name: string; box: Box }
}) {
  const { progress, update } = useProgress()
  const [taking, setTaking] = useState(false)
  const clip = useId().replace(/:/g, '')
  const bellRef = useRef<SVGSVGElement>(null)
  const found = (progress.eggs ?? []).includes(id)
  if (found && !taking) return null
  const k = SCENE_SCALE
  const s = size * k
  const bx = x * k - s / 2
  const by = y * k - s * 0.93
  const collect = (e?: MouseEvent) => {
    e?.stopPropagation()
    if (taking || found) return
    setTaking(true)
    playSfx('pop')
    const r = bellRef.current?.getBoundingClientRect()
    if (r) flyToCounter('bell', r.left + r.width / 2, r.top + r.height / 2)
    const count = new Set([...(progress.eggs ?? []), id]).size
    update((p) => ({ ...p, eggs: [...new Set([...(p.eggs ?? []), id])] }))
    window.dispatchEvent(new CustomEvent(FOUND, { detail: count }))
    window.setTimeout(() => setTaking(false), 260)
  }
  return (
    <g>
      <svg
        x={bx}
        y={by}
        width={s}
        height={s}
        ref={bellRef}
        viewBox="0 0 100 100"
        overflow="visible"
        role="button"
        // left out of the Tab order: tabbing through the room would otherwise point out every hidden bell
        tabIndex={-1}
        aria-label="A hidden golden bell"
        onClick={collect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            collect()
          }
        }}
        style={{ filter: dim < 1 ? `brightness(${dim}) saturate(0.85)` : undefined }}
      >
        <g className={taking ? 'bell-taken' : 'bell-idle'}>
          {/* a slightly larger invisible circle, so a small bell is still easy to click once spotted */}
          <circle cx="50" cy="58" r="46" fill="transparent" />
          <BellArt tint={tint} tintStrength={tintStrength} />
          {!taking && <path className="bell-glint" d="M35 42 l2.5 -7 l2.5 7 l7 2.5 l-7 2.5 l-2.5 7 l-2.5 -7 l-7 -2.5 Z" fill="#fff" />}
        </g>
      </svg>
      {cover && !taking && (
        <g style={{ pointerEvents: 'none' }}>
          <clipPath id={`cover-${clip}`}>
            <rect x={bx - s * 0.3} y={by - s * 0.3} width={s * 1.6} height={s * 1.5} />
          </clipPath>
          <image
            href={clayAsset(cover.name)}
            x={cover.box.x * k}
            y={cover.box.y * k}
            width={cover.box.w * k}
            height={cover.box.h * k}
            preserveAspectRatio="none"
            clipPath={`url(#cover-${clip})`}
          />
        </g>
      )}
    </g>
  )
}

/** The frosted "bells found" counter shown with the level controls. */
export function BellCounter() {
  const { progress } = useProgress()
  // the number goes up when a flying bell lands here, and the pill pops
  const { pending, bump } = useCounterLanding('bell')
  const n = Math.max(0, (progress.eggs ?? []).length - pending)
  return (
    <motion.div
      key={bump}
      data-counter="bell"
      initial={bump ? { scale: 1 } : false}
      animate={bump ? { scale: [1, 1.28, 0.94, 1], boxShadow: ['0 0 0 0 rgba(255,214,120,0)', '0 0 0 6px rgba(255,214,120,0.45)', '0 0 0 0 rgba(255,214,120,0)'] } : undefined}
      transition={{ duration: 0.5 }}
      className="frost-pill pointer-events-auto flex items-center gap-1 rounded-full py-1.5 pr-3 pl-2 font-display text-sm font-semibold text-white"
      title="Hidden golden bells found"
      aria-label={`${n} of ${BELL_TOTAL} hidden golden bells found`}
    >
      <BellArt size={22} />
      {n}/{BELL_TOTAL}
    </motion.div>
  )
}

/** A short message when a bell is found (and a bigger one for the last bell). */
export function BellToast() {
  const { progress } = useProgress()
  const allLogos = (progress.logos ?? []).length >= 3
  const [msg, setMsg] = useState<{ n: number; id: number } | null>(null)
  useEffect(() => {
    const on = (e: Event) => setMsg({ n: (e as CustomEvent<number>).detail, id: Date.now() })
    window.addEventListener(FOUND, on)
    return () => window.removeEventListener(FOUND, on)
  }, [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), msg.n >= BELL_TOTAL ? 4200 : 2600)
    return () => clearTimeout(t)
  }, [msg])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.75rem] z-[60] grid justify-items-center px-4" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="speech-panel col-start-1 row-start-1 flex items-center gap-3 rounded-full py-2 pr-5 pl-3"
          >
            <BellArt size={34} />
            <p className="font-display text-base font-semibold text-navy">
              {msg.n >= BELL_TOTAL
                ? allLogos
                  ? 'All 5 golden bells found! A secret gift is waiting at the end.'
                  : 'All 5 golden bells found! Find the 3 Catalyst logos too for a secret gift.'
                : `Golden bell found! ${msg.n} of ${BELL_TOTAL}`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
