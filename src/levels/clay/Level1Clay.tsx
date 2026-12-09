import { useState } from 'react'
import { ClayImage, ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { Hotspot } from '../../components/InteractiveScene'
import { DepartureBoard, LuggageTag, TagPuzzle } from '../../puzzles/alt/DepartureBoard'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { ALT_PROPS, ROOMS } from '../../data/rooms'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { TicketArt, TicketPuzzle } from '../../puzzles/TicketPuzzle'
import { LaptopScreen, StickyNote } from '../../puzzles/alt3/LaptopPuzzle'
import { LaptopProp, StickyNoteProp } from '../../puzzles/alt3/props'
import { useAlt, useAlt3, useLevelPhase, usePuzzleState } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay(['l1-tag', 'l1-board', 'l1-room', 'l1-lamp', 'l1-ticket-torn', 'l1-ticket-whole', 'l1-mug', 'l1-gifts', 'l1-tree', 'pip-worried', 'pip-happy', 'pip-pointing'])

// Where each object sits in the 1536×864 room render (from the outline cut-outs).
const L = {
  lamp: { x: 458, y: 216, w: 160, h: 206 },
  ticketTorn: { x: 645, y: 374, w: 237, h: 76 },
  ticketWhole: { x: 659.5, y: 379, w: 208, h: 74 },
  mug: { x: 910, y: 328, w: 124, h: 106 },
  gifts: { x: 1152, y: 610, w: 290, h: 208 },
  tree: { x: 1306, y: 250, w: 230, h: 480 },
}
// Alternate puzzle props, in scene units (1600×900): the tag lies on the floor, the board hangs on the wall.
const [board, tag] = ALT_PROPS[1]
const ALT = { board, tag }

/**
 * Level 1 in the soft clay 3D style. Same story, phases and puzzle as the classic level;
 * the scene is one clay room render with five of its objects made clickable in place.
 */
export default function Level1Clay({ onComplete }: LevelProps) {
  // Shares its saved phase with the classic level, so switching styles keeps your place.
  const [phase, setPhase] = useLevelPhase<'intro' | 'explore' | 'done'>(1, 'intro')
  const [open, setOpen] = useState(false)
  const [note, observe] = useObservation()
  const solved = phase === 'done'
  // Alternate puzzle: the smudged luggage tag and the departure board.
  const alt = useAlt(1)
  const [altOpen, setAltOpen] = useState<'tag' | 'board' | null>(null)
  // Flow 3: Santa’s locked laptop. The sticky note hints at the password; unlocking shows the booking.
  const flow3 = useAlt3(1)
  const [laptopOpen, setLaptopOpen] = useState<'laptop' | 'note' | null>(null)
  const [unlockedSaved, setUnlocked] = usePuzzleState('l1-unlocked', false)
  const unlocked = unlockedSaved || solved

  return (
    <div className="relative h-full">
      <ClayRoom room="l1-room" label="Santa’s workshop" bg="#a8693f">
        {/* Objects are baked into the room render; these layers make them clickable in place. */}
        <ClayLayer label="Desk lamp" name="l1-lamp" box={L.lamp} onClick={() => observe('His desk lamp is still on.')} />
        {flow3 ? (
          <>
            <LaptopProp onClick={() => (phase === 'intro' ? observe('Santa’s laptop. It is locked.') : setLaptopOpen('laptop'))} />
            <StickyNoteProp onClick={() => (phase === 'intro' ? observe('A sticky note on the laptop.') : setLaptopOpen('note'))} />
          </>
        ) : alt ? (
          <>
            <Hotspot label="Departure board" className="clay-baked" onClick={() => setAltOpen('board')}>
              <g style={{ filter: 'drop-shadow(0 8px 10px rgba(60,30,10,0.35))' }}>
                <ClayImage name="l1-board" x={ALT.board.x} y={ALT.board.y} w={ALT.board.w} h={ALT.board.h} />
              </g>
            </Hotspot>
            <Hotspot label="Luggage tag" className="clay-baked" hit={[ALT.tag.x - 18, ALT.tag.y - 18, ALT.tag.w + 36, ALT.tag.h + 36]} onClick={() => setAltOpen('tag')}>
              <g style={{ filter: 'drop-shadow(0 4px 4px rgba(60,30,10,0.35))' }}>
                <ClayImage name="l1-tag" x={ALT.tag.x} y={ALT.tag.y} w={ALT.tag.w} h={ALT.tag.h} />
              </g>
            </Hotspot>
          </>
        ) : (
          <ClayLayer
            label="Torn ticket"
            name={solved ? 'l1-ticket-whole' : 'l1-ticket-torn'}
            box={solved ? L.ticketWhole : L.ticketTorn}
            onClick={() => setOpen(true)}
          />
        )}
        <ClayLayer label="Mug of cocoa" name="l1-mug" box={L.mug} onClick={() => observe("Santa’s cocoa. It’s still warm.")} />
        {/* hidden golden bell: tucked behind Santa’s mug on the desk */}
        <HiddenBell {...ROOMS[1].bell!} />
        <ClayLayer label="Presents" name="l1-gifts" box={L.gifts} onClick={() => observe('Presents for the big night.')} />
        <ClayLayer label="Christmas tree" name="l1-tree" box={L.tree} onClick={() => observe('The tree lights are still twinkling.')} />
        <ClayPip mood={solved ? 'excited' : 'worried'} x={190} y={834} h={400} />
      </ClayRoom>
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l1Intro} onDone={() => setPhase('explore')} />}
      {solved && !open && !altOpen && !laptopOpen && <DialogueBox lines={D.l1Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal open={laptopOpen === 'note'} onClose={() => setLaptopOpen(null)} title="A sticky note" size="md">
        <StickyNote />
      </InspectionModal>
      {/* Unlocking solves the level (the booking is the answer), so closing the laptop after reading it moves on.
          The mail’s own "Follow the trail" button is this popup’s Continue. */}
      <InspectionModal open={laptopOpen === 'laptop'} onClose={() => setLaptopOpen(null)} title="Santa’s laptop" tone="dark" size="lg">
        <LaptopScreen
          unlocked={unlocked}
          onUnlock={() => {
            setUnlocked(true)
            setPhase('done')
          }}
          onContinue={() => setLaptopOpen(null)}
        />
      </InspectionModal>
      <InspectionModal open={altOpen === 'tag'} onClose={() => setAltOpen(null)} title="A smudged luggage tag" size="md" done={solved}>
        {solved ? <LuggageTag destination="ROVANIEMI" /> : <TagPuzzle onSolved={() => setPhase('done')} />}
      </InspectionModal>
      <InspectionModal open={altOpen === 'board'} onClose={() => setAltOpen(null)} title="Departure board" tone="dark" size="lg">
        <DepartureBoard />
      </InspectionModal>
      <InspectionModal open={open} onClose={() => setOpen(false)} title="A torn ticket" size="lg" done={solved}>
        {solved ? (
          <div className="mx-auto max-w-[600px]">
            <svg viewBox="0 0 600 260" className="w-full drop-shadow-lg">
              <TicketArt />
            </svg>
          </div>
        ) : (
          <TicketPuzzle onSolved={() => setPhase('done')} />
        )}
      </InspectionModal>
    </div>
  )
}
