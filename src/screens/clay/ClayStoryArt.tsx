import type { ComponentType } from 'react'
import { clayAsset } from '../../components/clayAsset'

// Storybook pages in the soft clay style: scenes from the game's rooms with the clay cast placed in them.
// Pages are drawn in a 1200×700 frame (the book's 12:7 picture area).
const W = 1200
const H = 700

function Page({ bg, children }: { bg: string; children?: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>
      <image href={clayAsset(bg)} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
      {children}
    </svg>
  )
}
function Fig({ name, x, y, h, aspect }: { name: string; x: number; y: number; h: number; aspect: number }) {
  const w = h * aspect
  return (
    <g>
      <ellipse cx={x} cy={y - 3} rx={w * 0.4} ry={10} fill="#1e1a2a" opacity={0.25} />
      <image href={clayAsset(name)} x={x - w / 2} y={y - h} width={w} height={h} />
    </g>
  )
}
const N = 274 / 460
const S = 359 / 459

export const CLAY_STORY_ART: ComponentType[] = [
  // 1 — Nicholas notices presents disappearing and studies the shipments.
  () => (
    <Page bg="l7-room">
      <Fig name="nicholas-wave" x={300} y={690} h={430} aspect={N} />
    </Page>
  ),
  // 2 — Nicholas sends Santa his secret message from the lab.
  () => (
    <Page bg="l3-room">
      <Fig name="nicholas-wave" x={340} y={690} h={430} aspect={N} />
    </Page>
  ),
  // 3 — Santa and Nicholas meet by the frozen lake.
  () => (
    <Page bg="pano-arctic">
      <Fig name="santa-cheer" x={500} y={690} h={400} aspect={S} />
      <Fig name="nicholas-wave" x={720} y={690} h={400} aspect={N} />
    </Page>
  ),
  // 4 — The trap: caught by the thieves.
  () => (
    <Page bg="l8-office">
      <Fig name="santa-tied" x={500} y={600} h={420} aspect={255 / 445} />
      <Fig name="nicholas-tied" x={720} y={600} h={440} aspect={220 / 456} />
    </Page>
  ),
  // 5 — Christmas saved.
  () => (
    <Page bg="l8-warehouse">
      <Fig name="pip-happy" x={300} y={690} h={330} aspect={338 / 591} />
      <Fig name="santa-cheer" x={590} y={690} h={430} aspect={S} />
      <Fig name="nicholas-wave" x={830} y={690} h={420} aspect={N} />
    </Page>
  ),
]
