import { useState } from 'react'
import { ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { InspectionModal } from '../../components/InspectionModal'
import { ROOMS } from '../../data/rooms'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { FootagePuzzle, Playback } from '../../puzzles/FootagePuzzle'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'
import { SecurityRoom, preloadSecurityRoom } from './SecurityRoom'

preloadClay(['l6-room', 'l6-monitor', 'l6-machine', 'l6-conveyor', 'l6-door', 'l6-crates', 'pip-worried', 'pip-pointing'])
preloadSecurityRoom()

const L = {
  monitor: { x: 926, y: 272, w: 140, h: 126 },
  machine: { x: 0, y: 108, w: 372, h: 452 },
  conveyor: { x: 312, y: 346, w: 530, h: 210 },
  door: { x: 1228, y: 4, w: 288, h: 506 },
  crates: { x: 1348, y: 386, w: 188, h: 278 },
}

export type Level6Phase = 'intro' | 'explore' | 'found' | 'room' | 'footage' | 'done'

/**
 * Level 6 in soft clay, "The Broken Security Footage". The factory floor only leads the way: its
 * computer shows the security camera, whose recordings are in the security room across the floor.
 * There the footage is put back in order and played, which solves the level.
 * intro → explore → found (the computer) → room (arrive in the security room) → footage → done.
 */
export default function Level6Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<Level6Phase>(6, 'intro')
  const [note, observe] = useObservation()
  const [open, setOpen] = useState(false)
  // The right order is playing: the popup stays open until it has played through once.
  const [playing, setPlaying] = useState(false)
  // Solved in this visit: the puzzle stays mounted so its playback ends on the last frame.
  const [justSolved, setJustSolved] = useState(false)
  const inFactory = phase === 'intro' || phase === 'explore' || phase === 'found'
  const solved = phase === 'done'

  if (inFactory)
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
          <HiddenBell {...ROOMS[6].bell!} />
          <ClayLayer label="Loading bay door" name="l6-door" box={L.door} onClick={() => observe('Fresh tyre tracks lead in from the snow.')} />
          <ClayLayer label="Crates" name="l6-crates" box={L.crates} onClick={() => observe('Wrapped presents with children’s names on them.')} />
          <ClayLayer
            label="Security camera computer"
            name="l6-monitor"
            box={L.monitor}
            onClick={() => (phase === 'explore' ? setPhase('found') : observe('The security camera is still recording.'))}
          />
          <ClayPip mood={phase === 'found' ? 'surprised' : 'thinking'} x={190} y={850} h={380} />
        </ClayRoom>
        {note}
        {phase === 'intro' && <DialogueBox lines={D.l6Intro} onDone={() => setPhase('explore')} />}
        {phase === 'found' && <DialogueBox lines={D.l6ClayFound} onDone={() => setPhase('room')} finalLabel="Let’s go ›" />}
      </div>
    )

  return (
    <div className="relative h-full">
      <SecurityRoom
        sorted={solved}
        mood={solved ? 'surprised' : 'thinking'}
        observe={observe}
        onMonitor={() => observe(solved ? 'The truck is on the big screen now.' : 'No signal. The recordings are on the computer.')}
        onComputer={() => phase !== 'room' && setOpen(true)}
      />
      {note}
      {phase === 'room' && <DialogueBox lines={D.l6ClayRoom} onDone={() => setPhase('footage')} />}
      {solved && !open && <DialogueBox lines={D.l6ClayDone} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal
        open={open}
        onClose={() => {
          setOpen(false)
          setJustSolved(false)
        }}
        title="Recovered footage"
        tone="dark"
        size="xl"
        closable={!playing || solved}
        done={solved}
      >
        {!solved || justSolved ? (
          <FootagePuzzle
            onPlay={() => setPlaying(true)}
            onSolved={() => {
              setJustSolved(true)
              setPlaying(false)
              setPhase('done')
            }}
          />
        ) : (
          <Playback onDone={() => {}} />
        )}
      </InspectionModal>
    </div>
  )
}
