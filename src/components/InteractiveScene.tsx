import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { playSfx } from '../audio/sound'

export const SCENE_W = 1600
export const SCENE_H = 900

/**
 * Renders a 1600×900 illustrated scene. On wide screens it is fitted to the
 * available space; on narrow/portrait screens it fills the height and can be
 * panned sideways, so small clues stay large enough to find and tap.
 */
export function InteractiveScene({
  children,
  bg = '#24354B',
  focusX = SCENE_W / 2,
  label,
  overlay,
  fill,
  zoom = 0,
}: {
  children: ReactNode
  bg?: string
  /** Scene x-coordinate to centre on when the scene is wider than the screen. */
  focusX?: number
  label: string
  /** HTML layered on top of the scene, positioned in scene coordinates (0–1600, 0–900). */
  overlay?: ReactNode
  /** Image shown soft and blurred behind the scene, so wide screens have no empty side bands. */
  fill?: string
  /** On wide screens, zoom in up to this fraction (e.g. 0.08) to fill more width, trimming mostly from the top. */
  zoom?: number
}) {
  const outer = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [hint, setHint] = useState(false)

  useLayoutEffect(() => {
    const el = outer.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setBox({ w: width, h: height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const aspect = SCENE_W / SCENE_H
  let w: number
  let h: number
  const panning = box.w > 0 && box.w / box.h < 1.25
  if (panning) {
    h = box.h
    w = h * aspect
  } else {
    // Fit the whole scene, then (if allowed) zoom toward covering the screen in either direction:
    // wide monitors fill their width, 16:10 laptops fill their height.
    const fit = Math.min(box.w, box.h * aspect)
    const cover = Math.max(box.w, box.h * aspect)
    w = zoom > 0 ? Math.min(cover, fit * (1 + zoom)) : fit
    h = w / aspect
  }
  // When zoomed past the height, trim more from the floor than the top so wall details stay in view.
  const top = panning ? 0 : h > box.h ? -(h - box.h) * 0.3 : (box.h - h) / 2

  useEffect(() => {
    const el = outer.current
    if (!el || !panning) return
    el.scrollLeft = Math.max(0, (focusX / SCENE_W) * w - box.w / 2)
    setHint(true)
    const t = setTimeout(() => setHint(false), 3200)
    return () => clearTimeout(t)
    // Re-centre only when the layout mode or size changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panning, Math.round(w)])

  return (
    <div
      ref={outer}
      className={`relative h-full w-full no-scrollbar ${panning ? 'overflow-x-auto overflow-y-hidden' : 'overflow-hidden'}`}
      style={{ background: bg }}
      onScroll={() => hint && setHint(false)}
    >
      {box.w > 0 && (
        <div
          className="relative"
          style={{
            width: w,
            height: h,
            marginLeft: panning ? 0 : (box.w - w) / 2, // negative when zoomed past the width: trims both sides evenly
            marginTop: top,
          }}
        >
          {fill &&
            !panning &&
            [-1, 1].map((side) => (
              // The backdrop’s outermost strip, stretched outward, blurred and faded: the room carries on
              // softly into any side space without repeating its objects.
              <div
                key={side}
                aria-hidden
                className="pointer-events-none absolute top-0 overflow-hidden"
                style={{ left: side < 0 ? -w : w, width: w, height: h }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url(${fill})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: `${w * 220}px ${h}px`,
                    backgroundPosition: side < 0 ? 'left top' : 'right top',
                    transform: 'scaleX(-1)',
                    filter: 'blur(14px) saturate(0.8)',
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: `linear-gradient(to ${side < 0 ? 'left' : 'right'}, rgb(40 22 10 / 0), rgb(30 16 8 / 0.7))` }}
                />
              </div>
            ))}
          <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} width={w} height={h} role="group" aria-label={label} className="block select-none">
            {children}
          </svg>
          <div className="scene-vignette" aria-hidden />
          {overlay && (
            <div className="pointer-events-none absolute inset-0" style={{ fontSize: w / 100 }}>
              {overlay}
            </div>
          )}
        </div>
      )}
      {panning && hint && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2 rounded-full bg-navy/75 px-4 py-2 text-sm font-bold text-white shadow-lg ring-1 ring-white/10 backdrop-blur">
          ← Swipe to look around →
        </div>
      )}
    </div>
  )
}

/** A clickable object inside a scene. Feedback is a gentle hover lift — never a glow or pulse. */
export function Hotspot({
  label,
  onClick,
  children,
  hit,
  disabled = false,
  sound = true,
  className = 'hotspot',
  hidden = false,
}: {
  label: string
  onClick: () => void
  children: ReactNode
  /** Optional enlarged invisible tap area: [x, y, w, h] in scene units. */
  hit?: [number, number, number, number]
  disabled?: boolean
  sound?: boolean
  /** Hover/focus style: the classic gentle lift, or the clay world’s glow. */
  className?: string
  /** A hidden find (a Catalyst logo): clickable, but left out of the Tab order so Tab doesn’t point it out. */
  hidden?: boolean
}) {
  if (disabled) return <g>{children}</g>
  const activate = () => {
    if (sound) playSfx('click')
    onClick()
  }
  return (
    <g
      className={className}
      role="button"
      tabIndex={hidden ? -1 : 0}
      aria-label={label}
      onClick={activate}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          activate()
        }
      }}
    >
      {hit && <rect x={hit[0]} y={hit[1]} width={hit[2]} height={hit[3]} fill="transparent" />}
      {children}
    </g>
  )
}
