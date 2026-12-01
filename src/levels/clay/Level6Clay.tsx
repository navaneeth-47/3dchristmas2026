import { ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l6-room', 'l6-monitor', 'l6-machine', 'l6-conveyor', 'l6-door', 'l6-crates', 'pip-worried', 'pip-pointing'])

const L = {
  monitor: { x: 926, y: 272, w: 140, h: 126 },
  machine: { x: 0, y: 108, w: 372, h: 452 },
  conveyor: { x: 312, y: 346, w: 530, h: 210 },
  door: { x: 1228, y: 4, w: 288, h: 506 },
  crates: { x: 1348, y: 386, w: 188, h: 278 },
}

/** Level 6 in soft clay: explore the factory and find its security camera; its recordings are sorted in Level 7. */
export default function Level6Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'intro' | 'explore' | 'done'>(6, 'intro')
  const [note, observe] = useObservation()

  return (
    <div className="relative h-full">
      <ClayRoom room="l6-room" label="Abandoned toy factory" bg="#3b4566">
        <ClayLayer
          label="Toy-making machine"
          name="l6-machine"
          box={L.machine}
          onClick={() => observe('Old toy-making machines, covered in dust.')}
        />
        <ClayLayer label="Conveyor belt" name="l6-conveyor" box={L.conveyor} onClick={() => observe('The belt stopped halfway through a job.')} />
        {/* hidden golden bell: behind the last box on the conveyor belt */}
        <HiddenBell id="l6" x={730} y={420} size={26} dim={0.6} tint="#2a3566" tintStrength={0.42} cover={{ name: 'l6-conveyor', box: L.conveyor }} />
        <ClayLayer label="Loading bay door" name="l6-door" box={L.door} onClick={() => observe('Fresh tyre tracks lead in from the snow.')} />
        <ClayLayer label="Crates" name="l6-crates" box={L.crates} onClick={() => observe('Wrapped presents with children’s names on them.')} />
        <ClayLayer
          label="Computer"
          name="l6-monitor"
          box={L.monitor}
          onClick={() => (phase === 'explore' ? setPhase('done') : observe('The camera is still recording.'))}
        />
        <ClayPip mood={phase === 'done' ? 'surprised' : 'thinking'} x={190} y={850} h={380} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l6Intro} onDone={() => setPhase('explore')} />}
      {phase === 'done' && <DialogueBox lines={D.l6ClayDone} onDone={onComplete} finalLabel="Let’s go ›" />}
    </div>
  )
}
