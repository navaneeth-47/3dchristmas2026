import { useState } from 'react'
import { playSfx } from '../../audio/sound'
import { ClayLayer, ClayPip, ClayRoom, SCENE_SCALE, preloadClay } from '../../components/ClayScene'
import { SweaterLogo } from '../../components/CatalystEggs'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { ROOMS, ROOMS_F3, SHIRT_LOGO_F3 } from '../../data/rooms'
import { Hotspot } from '../../components/InteractiveScene'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { CipherPuzzle, SecretNote } from '../../puzzles/CipherPuzzle'
import { MissingLinkNote, MissingLinkPuzzle } from '../../puzzles/alt/MissingLinkPuzzle'
import { TypewriterPuzzle } from '../../puzzles/alt3/TypewriterPuzzle'
import { useAlt, useAlt3, useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l5-room', 'l5-room-f3', 'l5-note', 'l5-fireplace', 'l5-bookshelf', 'l5-photos', 'l5-tree', 'pip-worried', 'pip-pointing'])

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
  // Flow 3: Nicholas's typewriter with broken keys instead of the folded note.
  const flow3 = useAlt3(5)

  // Flow 3 uses its own redrawn room: Elina stands with empty hands and the typewriter has a proper desk.
  const k = SCENE_SCALE
  const hit = (b: { x: number; y: number; w: number; h: number }): [number, number, number, number] => [b.x * k, b.y * k, b.w * k, b.h * k]
  const F3 = {
    fireplace: { x: 0, y: 60, w: 380, h: 740 },
    bookshelf: { x: 340, y: 85, w: 150, h: 545 },
    typewriter: { x: 498, y: 335, w: 156, h: 105 },
    desk: { x: 492, y: 438, w: 206, h: 70 },
    photos: { x: 665, y: 88, w: 340, h: 172 },
    armchair: { x: 700, y: 350, w: 345, h: 335 },
    tree: { x: 1255, y: 40, w: 281, h: 700 },
  }
  const zone = (label: string, box: { x: number; y: number; w: number; h: number }, onClick: () => void) => (
    <Hotspot label={label} onClick={onClick} hit={hit(box)} className="f3-zone">
      <rect x={box.x * k} y={box.y * k} width={box.w * k} height={box.h * k} fill="transparent" />
    </Hotspot>
  )

  if (flow3)
    return (
      <div className="relative h-full">
        <ClayRoom room="l5-room-f3" label="Professor Nicholas's family home" bg="#c79a6e">
          {zone('Fireplace', F3.fireplace, () => observe('A warm, crackling fire.'))}
          {zone('Bookshelf', F3.bookshelf, () => observe('Books about maps, stars and navigation.'))}
          {zone('Armchair', F3.armchair, () => observe('Nicholas’s favourite armchair.'))}
          {zone('Family pictures', F3.photos, () => observe('A cabin by a lake, and a sprig of holly.'))}
          {zone('Desk', F3.desk, () => observe('Nicholas’s writing desk.'))}
          {zone('Christmas tree', F3.tree, () => observe('The tree smells of fresh pine.'))}
          {/* hidden golden bell: low among the boughs of the tree */}
          <HiddenBell {...ROOMS_F3[5].bell!} />
          {/* hidden Catalyst logo #2: stitched on Elina's white sweater */}
          <SweaterLogo box={SHIRT_LOGO_F3} />
          {zone("Nicholas's typewriter", F3.typewriter, () => {
            if (phase === 'intro') return observe('An old typewriter on his desk.')
            playSfx('paper')
            setOpen(true)
          })}
          <ClayPip mood={phase === 'intro' ? 'worried' : 'determined'} x={760} y={860} h={360} />
        </ClayRoom>
        {note}
        {phase === 'intro' && <DialogueBox lines={D.l5Alt3Intro} onDone={() => setPhase('note')} />}
        {phase === 'done' && !open && <DialogueBox lines={D.l5Done} onDone={onComplete} finalLabel="Let’s go ›" />}
        <InspectionModal open={open} onClose={() => setOpen(false)} title="Nicholas's typewriter" size="lg" done={phase === 'done'}>
          <TypewriterPuzzle solved={phase === 'done'} onSolved={() => setPhase('done')} />
        </InspectionModal>
      </div>
    )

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
      {phase === 'intro' && <DialogueBox lines={flow3 ? D.l5Alt3Intro : D.l5Intro} onDone={() => setPhase('note')} />}
      {phase === 'done' && !open && <DialogueBox lines={D.l5Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal open={open} onClose={() => setOpen(false)} title={flow3 ? "Nicholas's typewriter" : "Nicholas's note"} size="lg" done={phase === 'done'}>
        {flow3 ? (
          <TypewriterPuzzle solved={phase === 'done'} onSolved={() => setPhase('done')} />
        ) : alt ? (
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
