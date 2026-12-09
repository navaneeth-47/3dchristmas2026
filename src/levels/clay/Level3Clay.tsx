import { useEffect, useState } from 'react'
import { playSfx } from '../../audio/sound'
import { MugLogo } from '../../components/CatalystEggs'
import { ClayFigure, ClayImage, ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { Hotspot } from '../../components/InteractiveScene'
import { RadioPuzzle } from '../../puzzles/alt/RadioPuzzle'
import { IdleScreen } from '../../components/IdleScreen'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { ALT_PROPS, ROOMS } from '../../data/rooms'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { FrozenLakeMap, MorsePuzzle } from '../../puzzles/MorsePuzzle'
import { BrowserTabs } from '../../puzzles/alt3/BrowserTabs'
import { BrowserScreen } from '../../puzzles/alt3/props'
import { useAlt, useAlt3, useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay([
  'l3-radio',
  'l3-room',
  'l3-computer',
  'l3-radar',
  'l3-whiteboard',
  'l3-server',
  'l3-clipboard',
  'lab-cart',
  'lab-crates',
  'pip-worried',
  'pip-pointing',
])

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
  // Alternate puzzle: the message comes over the desk radio instead of the computer.
  const alt = useAlt(3)
  // Flow 3: the lab computer is on with a browser. Opening its map tab solves the level.
  const flow3 = useAlt3(3)
  const RADIO = ALT_PROPS[3][0]

  useEffect(() => {
    if (phase !== 'signal') return
    playSfx('beep')
    const t = setTimeout(() => setSignalDialog(true), 900)
    return () => clearTimeout(t)
  }, [phase])

  return (
    <div className="relative h-full">
      <ClayRoom room="l3-room" label="Arctic research laboratory" bg="#27365a" fx={signal && !alt && !flow3 ? ['l3-signal'] : []}>
        <ClayLayer
          label="Laboratory computer"
          name="l3-computer"
          box={L.computer}
          onClick={() => (signal && !alt ? setOpen(true) : observe('Just the lab’s monitoring screen. All quiet.'))}
        />
        {/* No signal on the computer (before it starts, or all level long when the radio has the message):
            an idle monitoring screen over the Morse dots. */}
        {(!signal || alt) && !(flow3 && signal) && <IdleScreen />}
        {flow3 && signal && <BrowserScreen />}
        {alt && (
          <Hotspot label="Radio" className="clay-baked" onClick={() => (signal ? setOpen(true) : observe('An old radio. It’s quiet.'))}>
            {signal && phase !== 'done' && (
              <circle className="radio-glow" cx={RADIO.x + RADIO.w / 2} cy={RADIO.y + RADIO.h / 2} r={RADIO.w * 0.8} fill="#FFC75A" />
            )}
            <g style={{ filter: 'drop-shadow(0 5px 5px rgba(5,10,30,0.45))' }}>
              <ClayImage name="l3-radio" x={RADIO.x} y={RADIO.y} w={RADIO.w} h={RADIO.h} />
            </g>
          </Hotspot>
        )}
        <ClayLayer label="Weather radar" name="l3-radar" box={L.radar} onClick={() => observe('A weather radar. Snow is on the way.')} />
        <ClayLayer
          label="Whiteboard"
          name="l3-whiteboard"
          box={L.whiteboard}
          onClick={() => observe('Charts of delivery routes. Some are crossed out.')}
        />
        <ClayLayer label="Server rack" name="l3-server" box={L.server} onClick={() => observe('The servers are humming quietly.')} />
        {/* hidden golden bell: in the dark corner behind the server rack */}
        <HiddenBell {...ROOMS[3].bell!} />
        <ClayLayer label="Clipboard" name="l3-clipboard" box={L.clipboard} onClick={() => observe('Notes about missing deliveries.')} />
        {/* hidden Catalyst logo #1: printed on the coffee mug (clickable, counts towards the 3) */}
        <MugLogo />
        {/* foreground: a sample cart and storage crates (scenery only) */}
        <ClayFigure name="lab-crates" x={1150} y={880} h={205} aspect={350 / 407} />
        <ClayFigure name="lab-cart" x={1385} y={885} h={290} aspect={503 / 430} />
        <ClayPip mood={signal ? 'surprised' : 'worried'} pose={signal ? 'point' : 'idle'} x={190} y={834} h={400} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l3Intro} onDone={() => setPhase('signal')} />}
      {phase === 'signal' && signalDialog && <DialogueBox lines={flow3 ? D.l3Alt3Signal : alt ? D.l3AltSignal : D.l3Signal} onDone={() => setPhase('explore')} />}
      {phase === 'done' && !open && <DialogueBox lines={flow3 ? D.l3Alt3Done : D.l3Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal
        open={open}
        onClose={() => setOpen(false)}
        title={alt ? 'The lab radio' : flow3 ? "Nicholas’s computer" : 'Laboratory computer'}
        tone="dark"
        size={alt ? 'md' : 'lg'}
        done={phase === 'done'}
      >
        {alt ? (
          phase === 'done' ? (
            <div className="rounded-2xl bg-evergreen p-5 text-center text-white">
              <div className="text-xs font-bold tracking-[0.25em] text-white/80 uppercase">Signal clear</div>
              <div className="font-display text-3xl font-bold tracking-[0.12em]">MEET BY LAKE</div>
            </div>
          ) : (
            <RadioPuzzle onSolved={() => setPhase('done')} />
          )
        ) : flow3 ? (
          <BrowserTabs
            solved={phase === 'done'}
            onSolved={() => {
              // close the browser so Pip can react
              setPhase('done')
              setOpen(false)
            }}
          />
        ) : phase === 'done' ? (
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
