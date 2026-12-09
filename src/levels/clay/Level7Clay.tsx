import { useState } from 'react'
import { FootageFrame, FRAME_H, FRAME_W } from '../../art/footage'
import { DialogueBox } from '../../components/DialogueBox'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { ZoomPan } from '../../components/ZoomPan'
import { D } from '../../data/dialogues'
import { LogisticsPuzzle } from '../../puzzles/LogisticsPuzzle'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'
import { SecurityRoom, preloadSecurityRoom } from './SecurityRoom'

preloadSecurityRoom()

/**
 * Level 7 in soft clay, "Track the Missing Truck". Still in the security room, where Level 6 sorted
 * the footage: the wall monitor shows the truck, and its number plate and company are looked up on
 * the computer. intro → explore → done.
 */
export default function Level7Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<'intro' | 'explore' | 'done'>(7, 'intro')
  const [view, setView] = useState<'monitor' | 'computer' | null>(null)
  const [note, observe] = useObservation()

  return (
    <div className="relative h-full">
      <SecurityRoom
        sorted
        mood={phase === 'done' ? 'excited' : 'thinking'}
        observe={observe}
        onMonitor={() => setView('monitor')}
        onComputer={() => phase !== 'intro' && setView('computer')}
      />
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l7ClayIntro} onDone={() => setPhase('explore')} />}
      {phase === 'done' && !view && <DialogueBox lines={D.l7Done} onDone={onComplete} finalLabel="Let’s go ›" />}
      <InspectionModal open={view === 'monitor'} onClose={() => setView(null)} title="The truck · last security image 20:40" tone="dark" size="lg">
        <ZoomPan aspect={FRAME_W / FRAME_H} maxZoom={8} maxHeight="calc(100dvh - 190px)">
          <FootageFrame index={5} className="h-full w-full" grain={false} />
        </ZoomPan>
      </InspectionModal>
      <InspectionModal open={view === 'computer'} onClose={() => setView(null)} title="Security room computer" size="lg" done={phase === 'done'}>
        <LogisticsPuzzle solved={phase === 'done'} onSolved={() => setPhase('done')} />
      </InspectionModal>
    </div>
  )
}
