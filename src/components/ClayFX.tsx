import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Snow } from './Snow'

/**
 * Small animated touches over a clay room: soft CSS snow inside windows and doorways, plus
 * blinking and twinkling lights, flickering fires and a
 * sweeping radar. Positions are in room-render units (1536×864) unless `space` says otherwise.
 * It never takes clicks, and holds still for players who prefer reduced motion.
 */
export interface Light {
  x: number
  y: number
  /** Glow radius. */
  r: number
  color: string
  kind?: 'twinkle' | 'blink' | 'flicker' | 'pulse' | 'steady'
  /** Seconds per cycle. */
  speed?: number
  /** Offset so neighbouring lights don’t move in step. */
  phase?: number
  /** Peak opacity. */
  strength?: number
}
export interface SnowArea {
  x: number
  y: number
  w: number
  h: number
  count?: number
  size?: number
}
export interface Radar {
  x: number
  y: number
  r: number
  color?: string
  speed?: number
}

const ROOM_W = 1536
const ROOM_H = 864

let glowTex: THREE.Texture | null = null
function glowTexture() {
  if (glowTex) return glowTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  glowTex = new THREE.CanvasTexture(c)
  glowTex.colorSpace = THREE.SRGBColorSpace
  glowTex.premultiplyAlpha = true
  return glowTex
}

function lightLevel(l: Light, t: number) {
  const speed = l.speed ?? 2
  const p = (t / speed + (l.phase ?? 0)) % 1
  switch (l.kind ?? 'twinkle') {
    case 'blink':
      return p < 0.55 ? 1 : 0.12
    case 'flicker':
      return 0.7 + 0.18 * Math.sin(t * 11 + (l.phase ?? 0) * 7) + 0.12 * Math.sin(t * 23.7 + (l.phase ?? 0) * 3)
    case 'pulse':
      return 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 2))
    case 'steady':
      return 1
    default:
      return 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p * Math.PI * 2))
  }
}

export function ClayFX({
  lights = [],
  snow = [],
  radar = [],
  space = 'room',
}: {
  lights?: Light[]
  snow?: SnowArea[]
  radar?: Radar[]
  /** 'room' = 1536×864 room units; 'scene' = 1600×900 scene units. */
  space?: 'room' | 'scene'
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const W = space === 'room' ? ROOM_W : 1600
    const H = space === 'room' ? ROOM_H : 900

    // Effects are decoration: without WebGL (old GPUs, blocked drivers) the scene simply stays still.
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    el.appendChild(renderer.domElement)

    // y grows downward, like the scene and the room render.
    const camera = new THREE.OrthographicCamera(0, W, 0, H, -10, 10)
    const scene = new THREE.Scene()
    const tex = glowTexture()

    const sprites = lights.map((l) => {
      const m = new THREE.SpriteMaterial({
        map: tex,
        color: new THREE.Color(l.color),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        premultipliedAlpha: true,
      })
      const s = new THREE.Sprite(m)
      s.position.set(l.x, l.y, 0)
      s.scale.set(l.r * 2, l.r * 2, 1)
      scene.add(s)
      return { s, l }
    })

    const sweeps = radar.map((r) => {
      const g = new THREE.Group()
      g.position.set(r.x, r.y, 0)
      const wedge = new THREE.Mesh(
        new THREE.CircleGeometry(r.r, 40, 0, 0.9),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(r.color ?? '#5dffb0'),
          transparent: true,
          opacity: 0.32,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(r.r, 2.2),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(r.color ?? '#9dffd0'),
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      line.position.x = r.r / 2
      g.add(wedge, line)
      scene.add(g)
      return { g, r }
    })

    let draw = () => {}
    const resize = () => {
      const { width, height } = el.getBoundingClientRect()
      renderer.setSize(Math.max(1, width), Math.max(1, height), false)
      draw()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    const timer = new THREE.Timer()
    timer.connect(document)
    const frame = () => {
      timer.update()
      const t = still ? 0 : timer.getElapsed()
      for (const { s, l } of sprites) s.material.opacity = (l.strength ?? 0.85) * lightLevel(l, t)
      for (const { g, r } of sweeps) g.rotation.z = t * (r.speed ?? 1.6)
      renderer.render(scene, camera)
    }
    // Reduced motion: draw one still frame (again on resize) instead of rendering every frame.
    if (still) {
      draw = frame
      frame()
    } else renderer.setAnimationLoop(frame)

    return () => {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      timer.dispose()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | undefined
        mat?.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      el.removeChild(renderer.domElement)
    }
    // The effect layout is fixed for a scene; rebuild only if the scene’s set changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify({ lights, radar, space })])

  const W = space === 'room' ? ROOM_W : 1600
  const H = space === 'room' ? ROOM_H : 900
  return (
    <>
      {snow.map((a, i) => (
        <div
          key={i}
          className="pointer-events-none absolute overflow-hidden"
          style={{ left: `${(a.x / W) * 100}%`, top: `${(a.y / H) * 100}%`, width: `${(a.w / W) * 100}%`, height: `${(a.h / H) * 100}%` }}
          aria-hidden
        >
          <Snow count={a.count ?? 40} seed={i + 5} />
        </div>
      ))}
      <div ref={host} className="pointer-events-none absolute inset-0" aria-hidden />
    </>
  )
}
