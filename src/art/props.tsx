import type { ReactNode } from 'react'

export const C = {
  red: '#EA4335',
  redDark: '#C5321F',
  green: '#18865B',
  greenDark: '#0F6643',
  snow: '#F8FBFF',
  winter: '#8BCDF2',
  gold: '#F9C846',
  navy: '#24354B',
  navyDeep: '#17233A',
  wood: '#A66A43',
  woodDark: '#7E4E30',
  woodLight: '#C48A5E',
}

/** Deterministic pseudo-random numbers so decorations look identical on every render. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function Present({
  x,
  y,
  w,
  h,
  color = C.red,
  ribbon = C.gold,
  tag = false,
}: {
  x: number
  y: number
  w: number
  h: number
  color?: string
  ribbon?: string
  tag?: boolean
}) {
  const lid = Math.max(8, h * 0.18)
  return (
    <g>
      <rect x={x} y={y + lid * 0.6} width={w} height={h - lid * 0.6} rx={3} fill={color} />
      <rect x={x + w * 0.55} y={y + lid * 0.6} width={w * 0.45} height={h - lid * 0.6} fill="#000" opacity={0.08} />
      <rect x={x - 3} y={y} width={w + 6} height={lid} rx={3} fill={color} />
      <rect x={x - 3} y={y + lid - 3} width={w + 6} height={3} fill="#000" opacity={0.12} />
      <rect x={x + w / 2 - w * 0.07} y={y} width={w * 0.14} height={h} fill={ribbon} />
      <path
        d={`M${x + w / 2} ${y} q${-w * 0.28} ${-h * 0.28} ${-w * 0.3} ${-h * 0.04} q${w * 0.06} ${h * 0.1} ${w * 0.3} ${h * 0.04} q${w * 0.28} ${-h * 0.28} ${w * 0.3} ${-h * 0.04} q${-w * 0.06} ${h * 0.1} ${-w * 0.3} ${h * 0.04}`}
        fill={ribbon}
      />
      {tag && (
        <g>
          <rect x={x + w * 0.1} y={y + h * 0.45} width={w * 0.3} height={h * 0.2} rx={2} fill="#fff" />
          <line x1={x + w * 0.15} y1={y + h * 0.55} x2={x + w * 0.34} y2={y + h * 0.55} stroke={C.navy} strokeWidth={1.5} />
        </g>
      )}
    </g>
  )
}

/** Side view of the North Star Logistics truck. Plate and company are SVG text so they stay crisp when zoomed. */
export function Truck({
  x,
  y,
  s = 1,
  flip = false,
  doorOpen = false,
  plate = 'NP-4827',
  company = 'NORTH STAR LOGISTICS',
  palette = 'color',
  lights = false,
  children,
}: {
  x: number
  y: number
  s?: number
  flip?: boolean
  doorOpen?: boolean
  plate?: string
  company?: string
  palette?: 'color' | 'cctv'
  lights?: boolean
  children?: ReactNode
}) {
  const cctv = palette === 'cctv'
  const BODY = cctv ? '#D8E3DA' : '#F8FBFF'
  const CAB = cctv ? '#8FA596' : '#2F6F9E'
  const DARK = cctv ? '#34423A' : '#24354B'
  const STRIPE = cctv ? '#6F8577' : C.red
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* cargo box */}
      <rect x={-260} y={-250} width={360} height={200} rx={8} fill={BODY} />
      <rect x={-260} y={-120} width={360} height={14} fill={STRIPE} />
      <path d="M-200 -200 l8 -18 l8 18 l19 1 l-15 12 l5 18 l-17 -10 l-17 10 l5 -18 l-15 -12 z" fill={cctv ? '#6F8577' : C.gold} />
      <g style={{ transform: flip ? 'scale(-1,1)' : undefined, transformBox: 'fill-box', transformOrigin: 'center' }}>
        <text x={-60} y={-180} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={30} fill={DARK}>
          {company.split(' ').slice(0, 2).join(' ')}
        </text>
        <text x={-60} y={-146} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={600} fontSize={22} letterSpacing={6} fill={DARK}>
          {company.split(' ').slice(2).join(' ')}
        </text>
      </g>
      {/* rear door */}
      {doorOpen ? (
        <g>
          <rect x={-262} y={-246} width={70} height={192} fill={DARK} opacity={0.85} />
          <rect x={-330} y={-250} width={70} height={196} rx={4} fill={BODY} stroke={DARK} strokeWidth={3} />
          {children}
        </g>
      ) : (
        <line x1={-250} y1={-244} x2={-250} y2={-56} stroke={DARK} strokeWidth={3} opacity={0.4} />
      )}
      {/* cab */}
      <path d="M100 -190 H170 Q196 -190 206 -160 L224 -112 Q230 -98 230 -80 V-50 H100 Z" fill={CAB} />
      <path d="M118 -176 H166 Q184 -176 190 -158 L204 -122 H118 Z" fill={cctv ? '#BCCBC0' : '#BFE3F7'} />
      <rect x={124} y={-108} width={22} height={6} rx={3} fill={DARK} />
      {lights && <ellipse cx={232} cy={-74} rx={10} ry={8} fill={C.gold} />}
      <rect x={-270} y={-58} width={500} height={14} rx={4} fill={DARK} />
      {/* rear plate */}
      <g>
        <rect x={-282} y={-104} width={84} height={30} rx={4} fill="#FFF7D6" stroke={DARK} strokeWidth={3} />
        <text
          x={-240}
          y={-82}
          textAnchor="middle"
          fontFamily="Nunito, sans-serif"
          fontWeight={800}
          fontSize={17}
          fill={DARK}
          style={{ transform: flip ? 'scale(-1,1)' : undefined, transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          {plate}
        </text>
      </g>
      {/* wheels */}
      {[-180, -110, 160].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy={-40} r={32} fill={DARK} />
          <circle cx={wx} cy={-40} r={14} fill={cctv ? '#A7B9AC' : '#B9C6D3'} />
        </g>
      ))}
    </g>
  )
}

/** Simple train used in the journey to Rovaniemi. */
export function Train({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${-i * 230} 0)`}>
          <rect x={-100} y={-120} width={210} height={100} rx={14} fill={i === 0 ? C.red : C.green} />
          <rect x={-100} y={-50} width={210} height={10} fill={C.gold} />
          {[-80, -20, 40].map((wx) => (
            <rect key={wx} x={wx} y={-104} width={40} height={36} rx={6} fill="#FFE9A8" />
          ))}
          <circle cx={-60} cy={-18} r={16} fill={C.navy} />
          <circle cx={70} cy={-18} r={16} fill={C.navy} />
        </g>
      ))}
      <path d="M110 -120 H150 Q190 -120 200 -80 L206 -20 H110 Z" fill={C.red} />
      <rect x={130} y={-150} width={24} height={34} fill={C.navy} />
      <rect x={126} y={-156} width={32} height={10} rx={3} fill={C.navy} />
      <circle cx={180} cy={-18} r={16} fill={C.navy} />
      <circle cx={196} cy={-60} r={8} fill={C.gold} />
    </g>
  )
}
