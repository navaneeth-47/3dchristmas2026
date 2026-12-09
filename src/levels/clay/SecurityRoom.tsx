import { ClayLayer, ClayPip, ClayRoom, SCENE_SCALE, preloadClay } from '../../components/ClayScene'
import type { Mood } from '../../art/characters'

/** Pictures of the toy factory’s security room (where Level 6 ends and Level 7 plays). */
export const SECURITY_ROOM_ART = [
  'l7-room',
  'l7-monitor',
  'l7-monitor-off',
  'l7-computer',
  'l7-board',
  'l7-records',
  'l7-mug',
  'pip-worried',
  'pip-happy',
  'pip-pointing',
]
export const preloadSecurityRoom = () => preloadClay(SECURITY_ROOM_ART)

const L = {
  monitor: { x: 44, y: 18, w: 528, h: 282 },
  computer: { x: 768, y: 280, w: 232, h: 182 },
  board: { x: 1106, y: 76, w: 306, h: 236 },
  records: { x: 1328, y: 272, w: 166, h: 86 },
  mug: { x: 1034, y: 400, w: 96, h: 86 },
}

/**
 * The security room: a wall monitor (dark until the footage is sorted, then showing the truck), the
 * computer, and a few things to look at.
 */
export function SecurityRoom({
  sorted,
  mood,
  observe,
  onMonitor,
  onComputer,
}: {
  /** The footage has been put back in order, so the wall monitor shows the truck. */
  sorted: boolean
  mood: Mood
  observe: (text: string) => void
  onMonitor: () => void
  onComputer: () => void
}) {
  const k = SCENE_SCALE
  return (
    <ClayRoom room="l7-room" label="Toy factory security room" bg="#33415f">
      <ClayLayer label="Security monitor" name={sorted ? 'l7-monitor' : 'l7-monitor-off'} box={L.monitor} onClick={onMonitor} />
      {!sorted && (
        <text
          x={309 * k}
          y={166 * k}
          textAnchor="middle"
          fontFamily="VT323, monospace"
          fontSize={44}
          fill="#c9d6e8"
          opacity={0.7}
          style={{ pointerEvents: 'none' }}
        >
          NO SIGNAL
        </text>
      )}
      <ClayLayer label="Computer" name="l7-computer" box={L.computer} onClick={onComputer} />
      <ClayLayer label="Notice board" name="l7-board" box={L.board} onClick={() => observe('A note: “Load the truck by 20:30.”')} />
      <ClayLayer label="Delivery records" name="l7-records" box={L.records} onClick={() => observe('Delivery records, all stamped “N.S.L.”')} />
      <ClayLayer label="Mug" name="l7-mug" box={L.mug} onClick={() => observe('Cold coffee.')} />
      <ClayPip mood={mood} x={190} y={834} h={400} />
    </ClayRoom>
  )
}
