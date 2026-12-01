import { useState } from 'react'
import { playSfx } from '../../audio/sound'
import { ClayLayer, ClayPip, ClayRoom, clayAsset, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { CoordinatePuzzle } from '../../puzzles/CoordinatePuzzle'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l2-room', 'l2-parcel', 'l2-bell', 'l2-postbox', 'l2-sack', 'l2-window', 'pip-worried', 'pip-happy', 'pip-pointing'])

// Object positions in the 1536×864 room render.
const L = {
  parcel: { x: 920, y: 376, w: 166, h: 106 },
  bell: { x: 398, y: 376, w: 114, h: 100 },
  postbox: { x: 1292, y: 228, w: 234, h: 448 },
  sack: { x: 1322, y: 488, w: 214, h: 268 },
  window: { x: 0, y: 70, w: 378, h: 416 },
}

/** Level 2 in soft clay: same story and coordinate puzzle as the classic post office. */
export default function Level2Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'intro' | 'explore' | 'done'>(2, 'intro')
  const [open, setOpen] = useState(false)
  const [opened, setOpened] = useState(false)
  const [note, observe] = useObservation()

  return (
    <div className="relative h-full">
      <ClayRoom room="l2-room" label="Santa Claus Post Office" bg="#b27d52">
        <ClayLayer label="Window" name="l2-window" box={L.window} onClick={() => observe('Snow is falling over Rovaniemi.')} />
        <ClayLayer
          label="Service bell"
          name="l2-bell"
          box={L.bell}
          onClick={() => {
            playSfx('beep')
            observe('Ding!')
          }}
        />
        <ClayLayer
          label="Parcel for Santa"
          name="l2-parcel"
          box={L.parcel}
          onClick={() => (phase === 'intro' ? observe('A parcel addressed to Santa.') : setOpen(true))}
        />
        <ClayLayer label="Christmas postbox" name="l2-postbox" box={L.postbox} onClick={() => observe('A special postbox for Christmas letters.')} />
        <ClayLayer label="Sack of letters" name="l2-sack" box={L.sack} onClick={() => observe('So many letters to Santa!')} />
        <ClayPip mood="happy" x={190} y={834} h={400} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l2Intro} onDone={() => setPhase('explore')} />}
      {phase === 'done' && !open && <DialogueBox lines={D.l2Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal
        open={open}
        onClose={() => setOpen(false)}
        title={opened ? 'Letter in the parcel' : 'Parcel for Santa'}
        size={opened ? 'lg' : 'md'}
        done={phase === 'done'}
      >
        {opened || phase === 'done' ? (
          <CoordinatePuzzle onSolved={() => setPhase('done')} />
        ) : (
          <div className="flex flex-col items-center">
            <button
              type="button"
              className="cursor-pointer transition-transform hover:scale-[1.03] active:scale-95"
              onClick={() => {
                playSfx('paper')
                setOpened(true)
              }}
              aria-label="Open the parcel"
            >
              <img src={clayAsset('l2-parcel')} alt="" className="w-64 max-w-full drop-shadow-xl" />
            </button>
            <div className="mt-2 rounded-xl bg-white/80 px-4 py-2 text-center font-type text-navy shadow">
              TO: SANTA CLAUS
              <br />
              <span className="text-sm opacity-70">Held for collection</span>
            </div>
            <button
              type="button"
              className="btn btn-red mt-5"
              onClick={() => {
                playSfx('paper')
                setOpened(true)
              }}
            >
              Open parcel
            </button>
          </div>
        )}
      </InspectionModal>
    </div>
  )
}
