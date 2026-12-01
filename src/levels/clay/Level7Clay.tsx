import { useState } from 'react'
import { FootageFrame, FRAME_H, FRAME_W } from '../../art/footage'
import { ClayLayer, ClayPip, ClayRoom, SCENE_SCALE, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { ZoomPan } from '../../components/ZoomPan'
import { D } from '../../data/dialogues'
import { FootagePuzzle, Playback } from '../../puzzles/FootagePuzzle'
import { LogisticsPuzzle } from '../../puzzles/LogisticsPuzzle'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay([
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
])

const L = {
  monitor: { x: 44, y: 18, w: 528, h: 282 },
  computer: { x: 768, y: 280, w: 232, h: 182 },
  board: { x: 1106, y: 76, w: 306, h: 236 },
  records: { x: 1328, y: 272, w: 166, h: 86 },
  mug: { x: 1034, y: 400, w: 96, h: 86 },
}

/**
 * Level 7 in soft clay: the footage puzzle and the truck lookup share the security room.
 * intro → footage (sort the recordings on the computer) → reveal (they climbed into a truck) →
 * explore (the wall monitor now shows the truck; look it up on the computer) → done.
 */
export default function Level7Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'intro' | 'footage' | 'reveal' | 'explore' | 'done'>(7, 'intro')
  const [view, setView] = useState<'monitor' | 'computer' | null>(null)
  const [justSolved, setJustSolved] = useState(false)
  const [note, observe] = useObservation()
  const sorted = phase === 'reveal' || phase === 'explore' || phase === 'done'
  const k = SCENE_SCALE

  const close = () => {
    setView(null)
    setJustSolved(false)
  }

  return (
    <div className="relative h-full">
      <ClayRoom room="l7-room" label="Toy factory security room" bg="#33415f">
        <ClayLayer
          label="Security monitor"
          name={sorted ? 'l7-monitor' : 'l7-monitor-off'}
          box={L.monitor}
          onClick={() => (sorted ? setView('monitor') : observe('No signal. The recordings are on the computer.'))}
        />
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
        <ClayLayer label="Computer" name="l7-computer" box={L.computer} onClick={() => (phase === 'intro' ? undefined : setView('computer'))} />
        <ClayLayer label="Notice board" name="l7-board" box={L.board} onClick={() => observe('A note: “Load the truck by 20:30.”')} />
        <ClayLayer label="Delivery records" name="l7-records" box={L.records} onClick={() => observe('Delivery records, all stamped “N.S.L.”')} />
        <ClayLayer label="Mug" name="l7-mug" box={L.mug} onClick={() => observe('Cold coffee.')} />
        <ClayPip mood={phase === 'done' ? 'excited' : 'thinking'} x={190} y={834} h={400} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l7ClayIntro} onDone={() => setPhase('footage')} />}
      {phase === 'reveal' && !view && (
        <DialogueBox
          lines={D.l6Done}
          onDone={() => {
            setPhase('explore')
            setView('monitor')
          }}
        />
      )}
      {phase === 'done' && !view && <DialogueBox lines={D.l7Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal open={view === 'monitor'} onClose={close} title="The truck · last security image 20:40" tone="dark" size="xl">
        <ZoomPan aspect={FRAME_W / FRAME_H} maxZoom={8}>
          <FootageFrame index={5} className="h-full w-full" grain={false} />
        </ZoomPan>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-base text-winter">Zoom in on the truck’s number plate and company name, then look it up on the computer.</p>
        </div>
      </InspectionModal>
      <InspectionModal
        open={view === 'computer'}
        onClose={close}
        title={sorted ? 'Security room computer' : 'Recovered footage'}
        tone={sorted && !justSolved ? 'light' : 'dark'}
        size={sorted && !justSolved ? 'lg' : 'xl'}
        done={phase === 'reveal' || phase === 'done'}
      >
        {!sorted || justSolved ? (
          justSolved ? (
            <Playback onDone={() => undefined} />
          ) : (
            <FootagePuzzle
              onSolved={() => {
                setJustSolved(true)
                setPhase('reveal')
              }}
            />
          )
        ) : (
          <LogisticsPuzzle onSolved={() => setPhase('done')} />
        )}
      </InspectionModal>
    </div>
  )
}
