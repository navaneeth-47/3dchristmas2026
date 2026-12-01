import { useEffect, useState } from 'react'
import { playSfx } from '../../audio/sound'
import { CatalystMarkColor } from '../../components/Catalyst'
import { ClayFigure, ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { FrozenLakeMap, MorsePuzzle } from '../../puzzles/MorsePuzzle'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay([
  'l3-room',
  'l3-computer',
  'l3-computer-off',
  'l3-radar',
  'l3-whiteboard',
  'l3-server',
  'l3-clipboard',
  'lab-cart',
  'lab-crates',
  'pip-worried',
  'pip-pointing',
])

// Where the logo sits on the mug's front face, in scene units (the mug is part of the room picture).
const MUG = { x: 1001.9, y: 440.6, w: 16.3, h: 19 }

const L = {
  computer: { x: 692, y: 310, w: 250, h: 146 },
  radar: { x: 0, y: 280, w: 305, h: 330 },
  whiteboard: { x: 124, y: 130, w: 282, h: 192 },
  server: { x: 1188, y: 158, w: 252, h: 448 },
  clipboard: { x: 502, y: 578, w: 166, h: 84 },
}

/** Level 3 in soft clay: the computer screen stays dark until the signal starts. */
export default function Level3Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'intro' | 'signal' | 'explore' | 'done'>(3, 'intro')
  const [open, setOpen] = useState(false)
  const [note, observe] = useObservation()
  const [signalDialog, setSignalDialog] = useState(false)
  const signal = phase !== 'intro'

  useEffect(() => {
    if (phase !== 'signal') return
    playSfx('beep')
    const t = setTimeout(() => setSignalDialog(true), 900)
    return () => clearTimeout(t)
  }, [phase])

  return (
    <div className="relative h-full">
      <ClayRoom room="l3-room" label="Arctic research laboratory" bg="#27365a" fx={signal ? ['l3-signal'] : []}>
        <ClayLayer
          label="Laboratory computer"
          name={signal ? 'l3-computer' : 'l3-computer-off'}
          box={L.computer}
          onClick={() => (signal ? setOpen(true) : observe('The screen is dark.'))}
        />
        <ClayLayer label="Weather radar" name="l3-radar" box={L.radar} onClick={() => observe('A weather radar. Snow is on the way.')} />
        <ClayLayer
          label="Whiteboard"
          name="l3-whiteboard"
          box={L.whiteboard}
          onClick={() => observe('Charts of delivery routes. Some are crossed out.')}
        />
        <ClayLayer label="Server rack" name="l3-server" box={L.server} onClick={() => observe('The servers are humming quietly.')} />
        {/* hidden golden bell: in the dark corner behind the server rack */}
        <HiddenBell id="l3" x={1426} y={594} size={28} dim={0.7} tint="#24335e" tintStrength={0.4} cover={{ name: 'l3-server', box: L.server }} />
        <ClayLayer label="Clipboard" name="l3-clipboard" box={L.clipboard} onClick={() => observe('Notes about missing deliveries.')} />
        {/* A Catalyst print on the coffee mug by the computer. Multiply lets the mug's own clay shading show through. */}
        <CatalystMarkColor
          x={MUG.x}
          y={MUG.y}
          width={MUG.w}
          height={MUG.h}
          opacity={0.9}
          style={{ mixBlendMode: 'multiply', pointerEvents: 'none' }}
        />
        <text
          x={MUG.x + MUG.w / 2}
          y={MUG.y + MUG.h + 5.5}
          textAnchor="middle"
          fontFamily="Nunito, sans-serif"
          fontWeight={900}
          fontSize={4.9}
          letterSpacing={0.2}
          fill="#1F2533"
          opacity={0.9}
          style={{ mixBlendMode: 'multiply', pointerEvents: 'none' }}
        >
          Catalyst
        </text>
        {/* foreground: a sample cart and storage crates (scenery only) */}
        <ClayFigure name="lab-crates" x={1150} y={880} h={205} aspect={350 / 407} />
        <ClayFigure name="lab-cart" x={1385} y={885} h={290} aspect={503 / 430} />
        <ClayPip mood={signal ? 'surprised' : 'worried'} pose={signal ? 'point' : 'idle'} x={190} y={834} h={400} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l3Intro} onDone={() => setPhase('signal')} />}
      {phase === 'signal' && signalDialog && <DialogueBox lines={D.l3Signal} onDone={() => setPhase('explore')} />}
      {phase === 'done' && !open && <DialogueBox lines={D.l3Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal open={open} onClose={() => setOpen(false)} title="Laboratory computer" tone="dark" size="lg" done={phase === 'done'}>
        {phase === 'done' ? (
          <div className="overflow-hidden rounded-xl border-4 border-[#2B3442]">
            <FrozenLakeMap reveal />
          </div>
        ) : (
          <MorsePuzzle onSolved={() => setPhase('done')} />
        )}
      </InspectionModal>
    </div>
  )
}
