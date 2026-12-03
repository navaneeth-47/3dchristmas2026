import { Hotspot } from '../../components/InteractiveScene'
import { ClayImage } from '../../components/ClayScene'

// Code-drawn props for the Flow 3 puzzles, in scene units (1600×900). Each one is clickable in a level
// and plain scenery (`scenery`) in a revisited room.

function Wrap({ label, onClick, scenery, hit, children }: { label: string; onClick?: () => void; scenery?: boolean; hit?: [number, number, number, number]; children: React.ReactNode }) {
  if (scenery || !onClick) return <g style={{ pointerEvents: 'none' }}>{children}</g>
  return (
    <Hotspot label={label} onClick={onClick} hit={hit}>
      {children}
    </Hotspot>
  )
}

// Where the laptop stands on the desk, in scene units: centred on x=800, its base on the desk at y=452.
const LAPTOP = { w: 196, h: 196 * 0.859 }
const LAPTOP_BOX = { x: 800 - LAPTOP.w / 2, y: 452 - LAPTOP.h, w: LAPTOP.w, h: LAPTOP.h }

/** Santa's laptop on the desk, locked. */
export function LaptopProp({ onClick, scenery }: { onClick?: () => void; scenery?: boolean }) {
  const b = LAPTOP_BOX
  return (
    <Wrap label="Santa's laptop" onClick={onClick} scenery={scenery} hit={[b.x - 8, b.y - 6, b.w + 16, b.h + 12]}>
      <ellipse cx={800} cy={452} rx={LAPTOP.w * 0.56} ry={7} fill="#2a1408" opacity={0.32} style={{ filter: 'blur(4px)' }} />
      <ClayImage name="f3-laptop" x={b.x} y={b.y} w={b.w} h={b.h} />
    </Wrap>
  )
}

/** The sticky note on the laptop's screen corner. */
export function StickyNoteProp({ onClick, scenery }: { onClick?: () => void; scenery?: boolean }) {
  const b = LAPTOP_BOX
  const x = b.x + b.w * 0.79
  const y = b.y + b.h * 0.12
  const s = 36
  return (
    <Wrap label="Sticky note" onClick={onClick} scenery={scenery} hit={[x - 8, y - 8, s + 16, s + 16]}>
      <g transform={`rotate(8 ${x + s / 2} ${y + s / 2})`} style={{ filter: 'drop-shadow(0 2px 2px rgba(40,25,5,0.45))' }}>
        <rect x={x} y={y} width={s} height={s} rx={2} fill="#ffe36b" stroke="#d9b93c" strokeWidth={0.8} />
        <rect x={x} y={y} width={s} height={8} rx={2} fill="#f3cf4a" opacity={0.7} />
        <g stroke="#7a5d12" strokeWidth={1.3} strokeLinecap="round" opacity={0.7}>
          <path d={`M${x + 6} ${y + 17} h22`} />
          <path d={`M${x + 6} ${y + 23} h17`} />
          <path d={`M${x + 6} ${y + 29} h19`} />
        </g>
      </g>
    </Wrap>
  )
}

/** A tiny open browser over the lab computer's monitor (Level 3, Flow 3). */
export function BrowserScreen() {
  const x = 753
  const y = 352
  const w = 197
  const h = 91
  return (
    <g style={{ pointerEvents: 'none' }}>
      <rect x={x} y={y} width={w} height={h} rx={9} fill="#eef3fb" />
      <path d={`M${x} ${y + 9} a9 9 0 0 1 9 -9 h${w - 18} a9 9 0 0 1 9 9 v14 h-${w} Z`} fill="#c9d4e6" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x + 8 + i * 58} y={y + 6} width={54} height={16} rx={5} fill={i === 0 ? '#fff' : '#dbe3f1'} />
      ))}
      <rect x={x + 8} y={y + 27} width={w - 16} height={11} rx={5.5} fill="#fff" stroke="#c4cfe2" strokeWidth={0.8} />
      <rect x={x + 14} y={y + 31} width={70} height={3} rx={1.5} fill="#8a96ad" />
      <rect x={x + 10} y={y + 46} width={w * 0.62} height={5} rx={2.5} fill="#9db3d6" />
      <rect x={x + 10} y={y + 56} width={w * 0.48} height={4} rx={2} fill="#c6d1e6" />
      <rect x={x + 10} y={y + 65} width={w * 0.55} height={4} rx={2} fill="#c6d1e6" />
      <rect x={x + 10} y={y + 74} width={w * 0.4} height={4} rx={2} fill="#c6d1e6" />
    </g>
  )
}

/** A small corkboard on the cabin wall beside the window (Level 4, all flows). */
export function CorkBoard({ onClick, scenery }: { onClick?: () => void; scenery?: boolean }) {
  return (
    <Wrap label="Corkboard" onClick={onClick} scenery={scenery} hit={[124, 206, 132, 120]}>
      <g style={{ filter: 'drop-shadow(0 4px 4px rgba(30,15,5,0.45))' }}>
        <ClayImage name="f3-cork" x={131} y={214} w={118} h={104.5} />
      </g>
    </Wrap>
  )
}
