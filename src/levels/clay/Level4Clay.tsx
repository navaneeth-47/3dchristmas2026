import { useState } from 'react'
import { ClayLayer, ClayPip, ClayRoom, clayAsset, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { LandmarkPuzzle } from '../../puzzles/LandmarkPuzzle'
import { CorkBoard } from '../../puzzles/alt3/props'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l4-room', 'l4-photo', 'l4-window', 'l4-stove', 'l4-radio', 'l4-logbook', 'l4-family-photo', 'pip-worried', 'pip-happy', 'pip-pointing'])

const L = {
  photo: { x: 1080, y: 332, w: 100, h: 90 },
  window: { x: 256, y: 4, w: 526, h: 452 },
  stove: { x: 0, y: 0, w: 226, h: 638 },
  radio: { x: 946, y: 288, w: 144, h: 136 },
  logbook: { x: 1158, y: 380, w: 124, h: 60 },
}

/** Level 4 in soft clay: same photograph puzzle as the classic monitoring station. */
export default function Level4Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'explore' | 'photo' | 'inspect' | 'done'>(4, 'explore')
  const [open, setOpen] = useState(false)
  const [boardOpen, setBoardOpen] = useState(false)
  const [boardTalk, setBoardTalk] = useState(false)
  const [note, observe] = useObservation()

  const onPhoto = () => {
    // Pip’s corkboard remark is dropped once the photo takes over, so it doesn’t pop up again later.
    setBoardTalk(false)
    if (phase === 'explore') setPhase('photo')
    else setOpen(true)
  }

  return (
    <div className="relative h-full">
      <ClayRoom room="l4-room" label="Frozen lake monitoring station" bg="#b98a63">
        <ClayLayer label="Window over the frozen lake" name="l4-window" box={L.window} onClick={() => observe('The lake is frozen solid.')} />
        <ClayLayer label="Stove" name="l4-stove" box={L.stove} onClick={() => observe('The stove has gone cold.')} />
        <ClayLayer label="Radio" name="l4-radio" box={L.radio} onClick={() => observe('A shortwave radio. Only static now.')} />
        <ClayLayer label="Logbook" name="l4-logbook" box={L.logbook} onClick={() => observe('Ice and weather readings, written by hand.')} />
        {/* a puzzle board: Nicholas was trying to work out who is taking the toys (same in every flow) */}
        <CorkBoard onClick={() => setBoardOpen(true)} />
        <ClayLayer label="Framed photograph" name="l4-photo" box={L.photo} onClick={onPhoto} />
        <ClayPip mood={phase === 'done' ? 'excited' : 'thinking'} x={330} y={846} h={380} />
      </ClayRoom>
      {note}
      {/* One dialogue at a time: the corkboard remark goes first, then the level’s own. */}
      {boardTalk && phase !== 'photo' && !open && !boardOpen && <DialogueBox lines={D.l4Board} onDone={() => setBoardTalk(false)} finalLabel="Got it ›" />}
      {phase === 'photo' && (
        <DialogueBox
          lines={D.l4Photo}
          onDone={() => {
            setPhase('inspect')
            setOpen(true)
          }}
        />
      )}
      {phase === 'done' && !open && !boardOpen && !boardTalk && <DialogueBox lines={D.l4Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal
        open={boardOpen}
        onClose={() => {
          setBoardOpen(false)
          setBoardTalk(true)
        }}
        title="Nicholas’s investigation board"
        size="md"
      >
        <img src={clayAsset('f3-cork')} alt="Corkboard with photos, notes and red string" className="mx-auto w-full max-w-[480px] drop-shadow-xl" />
      </InspectionModal>
      <InspectionModal open={open} onClose={() => setOpen(false)} title="Family photograph" size="lg" done={phase === 'done'}>
        <LandmarkPuzzle photo={clayAsset('l4-family-photo')} solved={phase === 'done'} onSolved={() => setPhase('done')} />
      </InspectionModal>
    </div>
  )
}
