/** Level 3's lab computer when no message is on it (shared by the level and its revisit). */
// The monitor's glass inside the computer layer, in scene units.
const SCREEN = { x: 753, y: 352, w: 197, h: 91 }

/** A quiet lab monitoring screen: a slow wave and a blinking cursor, no message. */
export function IdleScreen() {
  const { x, y, w, h } = SCREEN
  const wave = Array.from({ length: 41 }, (_, i) => {
    const px = x + 14 + (i / 40) * (w - 28)
    const py = y + h * 0.58 + Math.sin(i * 0.55) * 7 + Math.sin(i * 1.7) * 2
    return `${px.toFixed(1)},${py.toFixed(1)}`
  }).join(' ')
  return (
    <g style={{ pointerEvents: 'none' }}>
      <defs>
        <radialGradient id="idle-glass" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#3fae86" />
          <stop offset="100%" stopColor="#21795d" />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={9} fill="url(#idle-glass)" />
      <text x={x + 14} y={y + 21} fontFamily="VT323, monospace" fontSize={15} fill="#c9f7e2" opacity={0.85}>
        ARCTIC LAB · MONITORING
      </text>
      <polyline points={wave} fill="none" stroke="#c9f7e2" strokeWidth={2} strokeLinejoin="round" opacity={0.75} />
      <text x={x + 14} y={y + h - 10} fontFamily="VT323, monospace" fontSize={13} fill="#c9f7e2" opacity={0.6}>
        ALL SYSTEMS OK
      </text>
      <rect className="idle-cursor" x={x + w - 24} y={y + h - 21} width={8} height={12} fill="#c9f7e2" />
    </g>
  )
}

