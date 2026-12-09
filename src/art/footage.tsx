import { useId } from 'react'
import { clayAsset } from '../components/clayAsset'

export const FRAME_W = 480
export const FRAME_H = 300

export interface FrameInfo {
  time: string
  caption: string
}

export const FRAMES: FrameInfo[] = [
  { time: '20:05', caption: 'Santa arrives at the factory' },
  { time: '20:12', caption: 'Santa meets Professor Nicholas' },
  { time: '20:20', caption: 'They inspect crates of stolen presents' },
  { time: '20:31', caption: 'A delivery truck arrives' },
  { time: '20:36', caption: 'Santa and Nicholas climb into the truck' },
  { time: '20:40', caption: 'The truck drives away' },
]

const SECONDS = ['14', '47', '03', '29', '51', '08']

function Overlay({ index }: { index: number }) {
  return (
    <g fontFamily="VT323, monospace" fill="#F2F7EE">
      <rect x={FRAME_W - 236} y={8} width={170} height={22} fill="#000" opacity={0.45} />
      <text x={FRAME_W - 230} y={25} fontSize={19}>
        CAM 02 · LOADING BAY
      </text>
      <rect x={8} y={FRAME_H - 38} width={124} height={30} fill="#000" opacity={0.55} />
      <text x={16} y={FRAME_H - 15} fontSize={28}>
        {FRAMES[index].time}:{SECONDS[index]}
      </text>
      <circle cx={FRAME_W - 52} cy={19} r={5} fill="#FF5A4E" className="blink" />
      <text x={FRAME_W - 42} y={25} fontSize={19}>
        REC
      </text>
    </g>
  )
}

/** A clay sprite standing with its feet at (x, y) in the 480×300 frame. */
function Sprite({ name, x, y, h, aspect, flip = false }: { name: string; x: number; y: number; h: number; aspect: number; flip?: boolean }) {
  const w = h * aspect
  return (
    <image href={clayAsset(name)} x={x - w / 2} y={y - h} width={w} height={h} transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined} />
  )
}
const A = { santa: 273 / 411, nicholas: 256 / 431, wave: 274 / 462 }

/** The clay truck (cab on the right). Company and plate stay live text so they can be read and zoomed. */
function ClayTruck({
  x,
  open = false,
  plate = 'NP-4827',
  company = 'NORTH STAR LOGISTICS',
}: {
  x: number
  open?: boolean
  plate?: string
  company?: string
}) {
  const W = 300
  const k = W / 444
  const y = 285 - 293 * k
  const words = company.split(' ')
  return (
    <g>
      <image
        href={clayAsset(open ? 'truck-open' : 'truck-closed')}
        x={x}
        y={y + (open ? 3 : 0)}
        width={open ? 303 : W}
        height={(open ? 288 : 293) * k}
      />
      {!open && (
        <g fontFamily="Fredoka, sans-serif" textAnchor="middle" fill="#2B3440">
          <text x={x + 178 * k} y={y + 70 * k} fontSize={21} fontWeight={700}>
            {words.slice(0, 2).join(' ')}
          </text>
          <text x={x + 178 * k} y={y + 100 * k} fontSize={13} fontWeight={600} letterSpacing={5}>
            {words.slice(2).join(' ')}
          </text>
        </g>
      )}
      <rect x={x + 8} y={y + 205 * k} width={48} height={17} rx={3} fill="#FFF7D6" stroke="#2B3440" strokeWidth={1.5} />
      <text x={x + 32} y={y + 205 * k + 12.5} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={10} fill="#2B3440">
        {plate}
      </text>
    </g>
  )
}

/** Headlight glow, plus speed streaks while the truck is driving off (cab on the right). */
function Motion({ x, streaks = true }: { x: number; streaks?: boolean }) {
  return (
    <>
      <ellipse cx={x + 318} cy={262} rx={30} ry={11} fill="#fff6c8" opacity={0.75} />
      {streaks && (
        <g stroke="#E8EEF2" strokeWidth={3} strokeLinecap="round" opacity={0.6}>
          <path d={`M${x - 10} 175 h-40 M${x - 4} 205 h-60 M${x - 10} 235 h-36`} />
        </g>
      )}
    </>
  )
}

/**
 * CAM 02 over the factory’s loading bay. Each still shows exactly what its caption says;
 * the open loading-bay door is on the right (around x 424–480).
 */
function ClayYardScene({ index }: { index: number }) {
  return (
    <g>
      <image href={clayAsset('l6-room')} x={-26} y={0} width={533} height={300} preserveAspectRatio="xMidYMid slice" />
      {/* 20:05 Santa arrives: he tiptoes in through the open loading-bay door */}
      {index === 0 && (
        <>
          <g fill="#F4F7FB" opacity={0.75}>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={430 - i * 22} cy={186 + i * 9} rx={5} ry={2.4} />
            ))}
          </g>
          <Sprite name="santa-sneak" x={352} y={226} h={96} aspect={A.santa} />
        </>
      )}
      {/* 20:12 Santa meets Nicholas: Nicholas waves hello, Santa walks up to him */}
      {index === 1 && (
        <>
          <Sprite name="nicholas-wave" x={180} y={284} h={124} aspect={A.wave} />
          <Sprite name="santa-sneak" x={268} y={284} h={116} aspect={A.santa} />
        </>
      )}
      {/* 20:20 They inspect the stolen presents piled in the middle of the floor */}
      {index === 2 && (
        <>
          <image href={clayAsset('l6-crates')} x={196} y={156} width={88} height={130} />
          <Sprite name="nicholas-sneak" x={160} y={286} h={112} aspect={A.nicholas} flip />
          <Sprite name="santa-sneak" x={330} y={288} h={112} aspect={A.santa} />
        </>
      )}
      {/* 20:31 A delivery truck rolls in; Santa and Nicholas duck behind the machine */}
      {index === 3 && (
        <>
          <ClayTruck x={170} />
          <Motion x={170} streaks={false} />
          <Sprite name="nicholas-sneak" x={36} y={262} h={92} aspect={A.nicholas} flip />
          <Sprite name="santa-sneak" x={78} y={268} h={92} aspect={A.santa} flip />
        </>
      )}
      {/* 20:36 Santa and Nicholas climb into the back of the open truck */}
      {index === 4 && (
        <>
          <ClayTruck x={150} open />
          <Sprite name="nicholas-sneak" x={196} y={238} h={84} aspect={A.nicholas} flip />
          <Sprite name="santa-sneak" x={150} y={276} h={100} aspect={A.santa} flip />
        </>
      )}
      {/* 20:40 The truck drives out through the loading-bay door */}
      {index === 5 && (
        <>
          <ClayTruck x={200} />
          <Motion x={200} />
        </>
      )}
    </g>
  )
}

/** One recovered CCTV still. `grain` toggles the scan-line overlay. */
export function FootageFrame({
  index,
  className = '',
  grain = true,
  box,
}: {
  index: number
  className?: string
  grain?: boolean
  /** Position when nested inside another SVG scene: [x, y, width, height]. */
  box?: [number, number, number, number]
}) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
      className={box ? undefined : `block ${className}`}
      x={box?.[0]}
      y={box?.[1]}
      width={box?.[2]}
      height={box?.[3]}
      role="img"
      aria-label={`Security camera still, ${FRAMES[index].time}`}
    >
      <defs>
        <filter id={`cctv-${id}`}>
          <feColorMatrix type="matrix" values="0.30 0.55 0.12 0 0.02  0.32 0.60 0.13 0 0.04  0.28 0.50 0.11 0 0.02  0 0 0 1 0" />
        </filter>
        <radialGradient id={`vig-${id}`} cx="0.5" cy="0.5" r="0.7">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <g filter={`url(#cctv-${id})`}>
        <ClayYardScene index={index} />
      </g>
      <rect width={FRAME_W} height={FRAME_H} fill={`url(#vig-${id})`} />
      {grain && (
        <g opacity={0.18}>
          {Array.from({ length: 50 }, (_, i) => (
            <rect key={i} x={0} y={i * 6} width={FRAME_W} height={1.5} fill="#fff" />
          ))}
        </g>
      )}
      <Overlay index={index} />
    </svg>
  )
}
