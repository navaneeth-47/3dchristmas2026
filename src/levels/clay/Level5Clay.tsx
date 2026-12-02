import { useState } from 'react'
import { playSfx } from '../../audio/sound'
import { ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { SweaterLogo } from '../../components/CatalystEggs'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { ROOMS } from '../../data/rooms'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { CipherPuzzle, SecretNote } from '../../puzzles/CipherPuzzle'
import { MissingLinkNote, MissingLinkPuzzle } from '../../puzzles/alt/MissingLinkPuzzle'
import { useAlt, useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l5-room', 'l5-note', 'l5-fireplace', 'l5-bookshelf', 'l5-photos', 'l5-tree', 'pip-worried', 'pip-pointing'])

const L = {
  note: { x: 916, y: 380, w: 116, h: 94 },
  fireplace: { x: 0, y: 138, w: 436, h: 468 },
  bookshelf: { x: 404, y: 126, w: 232, h: 416 },
  photos: { x: 654, y: 32, w: 334, h: 182 },
  tree: { x: 1214, y: 12, w: 322, h: 650 },
}

/** Level 5 in soft clay: Elina holds out Nicholas's note; same cipher puzzle as the classic level. */
export default function Level5Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'intro' | 'note' | 'done'>(5, 'intro')
  const [open, setOpen] = useState(false)
  const [note, observe] = useObservation()
  // Alternate puzzle: the same note, but a "missing link" word puzzle instead of the cipher.
  const alt = useAlt(5)

  return (
    <div className="relative h-full">
      <ClayRoom room="l5-room" label="Professor Nicholas's family home" bg="#c79a6e">
        <ClayLayer label="Fireplace" name="l5-fireplace" box={L.fireplace} onClick={() => observe('A warm, crackling fire.')} />
        <ClayLayer label="Bookshelf" name="l5-bookshelf" box={L.bookshelf} onClick={() => observe('Books about maps, stars and navigation.')} />
        <ClayLayer
          label="Family photographs"
          name="l5-photos"
          box={L.photos}
          onClick={() => observe('Family photos. They look so happy together.')}
        />
        <ClayLayer label="Christmas tree" name="l5-tree" box={L.tree} onClick={() => observe('The tree smells of fresh pine.')} />
        {/* hidden golden bell: among the gold baubles on the tree */}
        <HiddenBell {...ROOMS[5].bell!} />
        {/* hidden Catalyst logo #2: stitched on Elina's white sweater */}
        <SweaterLogo />
        <ClayLayer
          label="Folded note"
          name="l5-note"
          box={L.note}
          onClick={() => {
            if (phase === 'intro') return observe('Elina is holding a folded note.')
            playSfx('paper')
            setOpen(true)
          }}
        />
        <ClayPip mood={phase === 'intro' ? 'worried' : 'determined'} x={560} y={850} h={380} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l5Intro} onDone={() => setPhase('note')} />}
      {phase === 'done' && !open && <DialogueBox lines={D.l5Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal open={open} onClose={() => setOpen(false)} title="Nicholas's note" size="lg" done={phase === 'done'}>
        {alt ? (
          phase === 'done' ? (
            <MissingLinkNote solved />
          ) : (
            <MissingLinkPuzzle onSolved={() => setPhase('done')} />
          )
        ) : phase === 'done' ? (
          <SecretNote decoded />
        ) : (
          <CipherPuzzle onSolved={() => setPhase('done')} />
        )}
      </InspectionModal>
    </div>
  )
}
