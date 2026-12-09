import type { Mood, PipPose } from '../art/characters'
import { usePipLine } from '../state/pipMood'
import type { ReactNode } from 'react'
import { CLAY_FX } from '../data/clayFx'
import { ClayFX } from './LazyClayFX'
import { Hotspot, InteractiveScene } from './InteractiveScene'

import { clayAsset } from './clayAsset'

export { clayAsset }

/** Start downloading a level’s clay images early so the scene doesn’t pop in piece by piece. */
export function preloadClay(names: string[]) {
  for (const n of names) new Image().src = clayAsset(n)
}

/** A clay picture placed in scene units (the scene is 1600×900). */
export function ClayImage({ name, x, y, w, h, stretch = false }: { name: string; x: number; y: number; w: number; h: number; stretch?: boolean }) {
  return <image href={clayAsset(name)} x={x} y={y} width={w} height={h} preserveAspectRatio={stretch ? 'none' : 'xMidYMax meet'} />
}

/** The whole scene backdrop. Only the objects drawn on top of it are interactive. */
export function ClayBackdrop({ name }: { name: string }) {
  return <ClayImage name={name} x={0} y={0} w={1600} h={900} />
}

/**
 * A clickable object that is part of the room render itself. The layer is the object’s own pixels
 * cut along its outline, drawn exactly over the same spot, so it keeps the room’s light, shadow and
 * perspective. On hover it glows and brightens in place (it doesn’t lift, which would reveal the copy
 * baked into the room behind it).
 */
export function ClayLayer({
  label,
  name,
  box,
  onClick,
}: {
  label: string
  name: string
  /** Where the layer sits, in scene units (the room render is 1536 wide; see SCENE_SCALE). */
  box: { x: number; y: number; w: number; h: number }
  onClick: () => void
}) {
  const k = SCENE_SCALE
  return (
    <Hotspot label={label} onClick={onClick} className="clay-baked" hit={[box.x * k - 8, box.y * k - 8, box.w * k + 16, box.h * k + 16]}>
      <ClayImage name={name} x={box.x * k} y={box.y * k} w={box.w * k} h={box.h * k} stretch />
    </Hotspot>
  )
}

/** Room renders come out at 1536×864; the scene is 1600×900. */
export const SCENE_SCALE = 1600 / 1536

/** A soft, natural contact shadow on the floor under a character’s feet. */
export function SoftShadow({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g style={{ pointerEvents: 'none' }}>
      <ellipse cx={x} cy={y} rx={w * 0.55} ry={w * 0.09} fill="#140c16" opacity={0.18} style={{ filter: 'blur(10px)' }} />
      <ellipse cx={x} cy={y} rx={w * 0.34} ry={w * 0.05} fill="#140c16" opacity={0.38} style={{ filter: 'blur(5px)' }} />
    </g>
  )
}

const PIP_SPRITE: Record<string, string> = {
  worried: 'pip-worried',
  thinking: 'pip-worried',
  surprised: 'pip-worried',
  neutral: 'pip-pointing',
  determined: 'pip-pointing',
  happy: 'pip-happy',
  excited: 'pip-happy',
}

/** Clay Pip in the scene’s bottom-left corner. His expression follows whatever he is saying. */
export function ClayPip({ mood = 'worried', pose, x = 200, y = 884, h = 440 }: { mood?: Mood; pose?: PipPose; x?: number; y?: number; h?: number }) {
  const line = usePipLine()
  const m = line?.mood ?? mood
  const p = line?.pose ?? pose
  const sprite = p === 'cheer' ? 'pip-happy' : p === 'point' || p === 'hips' ? 'pip-pointing' : (PIP_SPRITE[m] ?? 'pip-worried')
  const w = h * 0.55
  return (
    <g style={{ pointerEvents: 'none' }}>
      <SoftShadow x={x} y={y - 4} w={w * 0.95} />
      <ClayImage name={sprite} x={x - w / 2} y={y - h} w={w} h={h} />
    </g>
  )
}

/**
 * A full clay level scene: the room render as backdrop, filling wide and 16:10 screens, with the
 * level’s clickable layers and characters as children.
 */
export function ClayRoom({
  room,
  label,
  bg,
  overlay,
  fx = [],
  children,
}: {
  room: string
  label: string
  bg: string
  overlay?: ReactNode
  /** Extra animated-effect sets to add on top of the room’s own (see data/clayFx). */
  fx?: string[]
  children: ReactNode
}) {
  const sets = [room, ...fx].map((k) => CLAY_FX[k]).filter(Boolean)
  return (
    <InteractiveScene
      label={label}
      bg={bg}
      fill={clayAsset(room)}
      zoom={0.12}
      overlay={
        <>
          <ClayFX lights={sets.flatMap((s) => s.lights ?? [])} snow={sets.flatMap((s) => s.snow ?? [])} radar={sets.flatMap((s) => s.radar ?? [])} />
          {overlay}
        </>
      }
    >
      <ClayBackdrop name={room} />
      {children}
    </InteractiveScene>
  )
}

/** A non-interactive clay character standing (or sitting) with a soft floor shadow. x/y = centre of the feet. */
export function ClayFigure({
  name,
  x,
  y,
  h,
  aspect,
  shadow = true,
}: {
  name: string
  x: number
  y: number
  h: number
  aspect: number
  shadow?: boolean
}) {
  const w = h * aspect
  return (
    <g style={{ pointerEvents: 'none' }}>
      {shadow && <SoftShadow x={x} y={y - 4} w={w * 0.9} />}
      <ClayImage name={name} x={x - w / 2} y={y - h} w={w} h={h} />
    </g>
  )
}
