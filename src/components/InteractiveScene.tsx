import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { playSfx } from '../audio/sound'

export const SCENE_W = 1600
export const SCENE_H = 900

/**
 * Renders a 1600×900 illustrated scene, always fitted so its full width is on screen: clues sit
 * right up to the left and right edges (the Level 8 keypad is at the far right), so the sides are
 * never trimmed. Taller windows get bands above and below; wider ones may zoom in a little,
 * trimming only the ceiling and floor.
 */
export function InteractiveScene({
  children,
  bg = '#24354B',
  label,
  overlay,
  fill,
  zoom = 0,
}: {
  children: ReactNode
  bg?: string
  label: string
  /** HTML layered on top of the scene, positioned in scene coordinates (0–1600, 0–900). */
  overlay?: ReactNode
  /** Image shown soft and blurred behind the scene, so wide screens have no empty side bands. */
  fill?: string
  /** On screens wider than 16:9, zoom in up to this fraction (e.g. 0.08) to fill more width, trimming the ceiling and floor. */
  zoom?: number
}) {
  const outer = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })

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
  // Fit the whole scene, then (if allowed) zoom in, but never wider than the window: a 16:10 laptop,
  // a 4:3 screen or a tall half-screen window shows every object, with bands above and below.
  const fit = Math.min(box.w, box.h * aspect)
  const w = zoom > 0 ? Math.min(box.w, fit * (1 + zoom)) : fit
  const h = w / aspect
  // When zoomed past the height, trim more from the floor than the top so wall details stay in view.
  const top = h > box.h ? -(h - box.h) * 0.3 : (box.h - h) / 2

  return (
    <div
      ref={outer}
      className="relative h-full w-full overflow-hidden"
      style={{ background: bg }}
    >
      {box.w > 0 && (
        <div
          className="relative"
          style={{
            width: w,
            height: h,
            marginLeft: (box.w - w) / 2,
            marginTop: top,
          }}
        >
          {fill &&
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
  /** Hover/focus style: a gentle lift, or the clay world’s glow. */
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
