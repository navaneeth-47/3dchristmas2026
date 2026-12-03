import { useState } from 'react'
import { playSfx } from '../../audio/sound'
import { ClayImage, ClayLayer, ClayPip, ClayRoom, clayAsset, preloadClay, SoftShadow } from '../../components/ClayScene'
import { Hotspot } from '../../components/InteractiveScene'
import { StampPuzzle } from '../../puzzles/alt/StampPuzzle'
import { DialogueBox } from '../../components/DialogueBox'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { CoordinatePuzzle } from '../../puzzles/CoordinatePuzzle'
import { NorwegianLetter } from '../../puzzles/alt3/NorwegianLetter'
import { useAlt, useAlt3, useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l2-postman', 'l2-stamp', 'l2-room', 'l2-parcel', 'l2-bell', 'l2-postbox', 'l2-sack', 'l2-window', 'pip-worried', 'pip-happy', 'pip-pointing'])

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
  const [phase, setPhase] = useLevelPhase<'intro' | 'explore' | 'look' | 'done'>(2, 'intro')
  const [open, setOpen] = useState(false)
  const [opened, setOpened] = useState(false)
  const [note, observe] = useObservation()
  // Alternate puzzle: an elf postman brings a letter with no address, only a Norwegian stamp.
  const flow2 = useAlt(2)
  // Flow 3: the same postman, but the letter is written in Norwegian and must be translated.
  const flow3 = useAlt3(2)
  const alt = flow2 || flow3
  const [letterOpen, setLetterOpen] = useState(false)
  const POSTMAN = { x: 1062, y: 872, h: 420 }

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
          onClick={() =>
            alt ? observe('Parcels waiting to be sorted.') : phase === 'intro' ? observe('A parcel addressed to Santa.') : setOpen(true)
          }
        />
        <ClayLayer label="Christmas postbox" name="l2-postbox" box={L.postbox} onClick={() => observe('A special postbox for Christmas letters.')} />
        <ClayLayer label="Sack of letters" name="l2-sack" box={L.sack} onClick={() => observe('So many letters to Santa!')} />
        {alt && (
          <Hotspot
            label="Elf postman with a letter"
            className="clay-baked"
            onClick={() => {
              if (phase === 'intro') return observe('The postman is holding a letter.')
              // Flow 3: Pip reacts to the language the first time the letter is opened
              if (flow3 && phase === 'explore') return setPhase('look')
              setLetterOpen(true)
            }}
          >
            <SoftShadow x={POSTMAN.x} y={POSTMAN.y - 4} w={POSTMAN.h * 0.43 * 0.9} />
            <ClayImage name="l2-postman" x={POSTMAN.x - (POSTMAN.h * 0.43) / 2} y={POSTMAN.y - POSTMAN.h} w={POSTMAN.h * 0.43} h={POSTMAN.h} />
          </Hotspot>
        )}
        <ClayPip mood="happy" x={190} y={834} h={400} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={flow3 ? D.l2Alt3Intro : alt ? D.l2AltIntro : D.l2Intro} onDone={() => setPhase('explore')} />}
      {phase === 'look' && (
        <DialogueBox
          lines={D.l2Alt3Look}
          onDone={() => {
            setPhase('explore')
            setLetterOpen(true)
          }}
        />
      )}
      {phase === 'done' && !open && !letterOpen && (
        <DialogueBox lines={alt ? D.l2AltDone : D.l2Done} onDone={onComplete} finalLabel="Let’s go ›" />
      )}
      <InspectionModal open={letterOpen} onClose={() => setLetterOpen(false)} title={flow3 ? 'A letter in Norwegian' : 'A letter with no address'} size="lg" done={phase === 'done'}>
        {flow3 ? (
          <NorwegianLetter solved={phase === 'done'} onSolved={() => setPhase('done')} />
        ) : (
          <StampPuzzle solved={phase === 'done'} onSolved={() => setPhase('done')} />
        )}
      </InspectionModal>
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
