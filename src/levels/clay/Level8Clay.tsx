import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { playSfx } from '../../audio/sound'
import { ClayFigure, ClayLayer, ClayPip, ClayRoom, preloadClay } from '../../components/ClayScene'
import { DialogueBox } from '../../components/DialogueBox'
import { HiddenBell } from '../../components/HiddenBell'
import { InspectionModal } from '../../components/InspectionModal'
import { useObservation } from '../../components/Toast'
import { D } from '../../data/dialogues'
import { Keypad, WallCalendar } from '../../puzzles/BirthdayPinPuzzle'
import { useLevelPhase } from '../../state/progress'
import type { LevelProps } from '../types'

preloadClay([
  'l8-warehouse',
  'l8-calendar',
  'l8-keypad',
  'l8-forklift',
  'l8-shelves',
  'l8-bay',
  'l8-office',
  'cop-cuffs',
  'cop-stop',
  'santa-tied',
  'nicholas-tied',
  'santa-cheer',
  'nicholas-wave',
  'thief-boss',
  'thief-sidekick',
  'pip-worried',
  'pip-happy',
  'pip-pointing',
])

// 'lockdown' is the classic version's step; it stays in the type so shared saves still load.
type Phase = 'intro' | 'explore' | 'unlocked' | 'freeing' | 'rescue' | 'lockdown' | 'caught'

const W = {
  calendar: { x: 320, y: 224, w: 82, h: 92 },
  keypad: { x: 1456, y: 312, w: 78, h: 84 },
  forklift: { x: 790, y: 264, w: 364, h: 336 },
  shelves: { x: 440, y: 74, w: 368, h: 466 },
  bay: { x: 0, y: 98, w: 272, h: 502 },
}

/** Level 8 in soft clay: find the PIN, free Santa and Nicholas, then trap the thieves. */
export default function Level8Clay({ onComplete }: LevelProps) {
  const [phase, setPhase] = useLevelPhase<Phase>(8, 'intro')
  const [modal, setModal] = useState<'keypad' | 'calendar' | null>(null)
  const [note, observe] = useObservation()

  // Same automatic story beats as the classic level.
  useEffect(() => {
    let t: number | undefined
    // Closing the keypad after the right PIN goes straight into the office.
    if (phase === 'unlocked' && modal === null) setPhase('freeing')
    // A save from the old classic version can stop at its lockdown step; the 3D story has the police instead.
    else if (phase === 'lockdown') setPhase('caught')
    else if (phase === 'freeing') t = window.setTimeout(() => setPhase('rescue'), 2000)
    else if (phase === 'caught') {
      playSfx('beep')
      t = window.setTimeout(() => playSfx('success'), 1300)
      const done = window.setTimeout(onComplete, 5200)
      return () => {
        clearTimeout(t)
        clearTimeout(done)
      }
    }
    return () => clearTimeout(t)
    // onComplete is stable for the life of this level.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, setPhase, modal])

  const inOffice = phase === 'freeing' || phase === 'rescue'
  const interactive = phase === 'intro' || phase === 'explore'
  const freed = phase !== 'freeing'

  return (
    <div className="relative h-full">
      {inOffice ? (
        <ClayRoom room="l8-office" label="The warehouse office" bg="#9aa6b8">
          {freed ? (
            <>
              <ClayFigure name="santa-cheer" x={560} y={705} h={470} aspect={359 / 459} />
              <ClayFigure name="nicholas-wave" x={1050} y={705} h={480} aspect={274 / 460} />
            </>
          ) : (
            <>
              <ClayFigure name="santa-tied" x={656} y={690} h={430} aspect={255 / 445} shadow={false} />
              <ClayFigure name="nicholas-tied" x={938} y={690} h={455} aspect={220 / 456} shadow={false} />
            </>
          )}
          <ClayPip mood={freed ? 'excited' : 'surprised'} pose={freed ? 'cheer' : 'point'} x={330} y={850} h={380} />
        </ClayRoom>
      ) : (
        <ClayRoom room="l8-warehouse" fx={phase === 'caught' ? ['l8-police'] : []} label="North Star Warehouse" bg="#4a5672">
          {interactive && (
            <>
              <ClayLayer label="Loading bay" name="l8-bay" box={W.bay} onClick={() => observe('The loading bay is wide open.')} />
              <ClayLayer
                label="Shelves of presents"
                name="l8-shelves"
                box={W.shelves}
                onClick={() => observe('Stolen presents! Hundreds of them.')}
              />
              <ClayLayer label="Forklift" name="l8-forklift" box={W.forklift} onClick={() => observe('A forklift, still warm.')} />
              {/* hidden golden bell: half hidden behind the forklift's rear wheel */}
              <HiddenBell
                id="l8"
                x={1133}
                y={553}
                size={30}
                dim={0.8}
                tint="#2c3550"
                tintStrength={0.35}
                cover={{ name: 'l8-forklift', box: W.forklift }}
              />
              <ClayLayer label="Calendar" name="l8-calendar" box={W.calendar} onClick={() => setModal('calendar')} />
              <ClayLayer label="Door keypad" name="l8-keypad" box={W.keypad} onClick={() => setModal('keypad')} />
            </>
          )}
          {phase === 'caught' && (
            <>
              <motion.g initial={{ x: -200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.7, delay: 0.6 }}>
                <ClayFigure name="cop-cuffs" x={470} y={855} h={360} aspect={297 / 460} />
              </motion.g>
              <motion.g initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8 }}>
                <ClayFigure name="thief-boss" x={620} y={840} h={380} aspect={285 / 478} />
              </motion.g>
              <motion.g initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.15 }}>
                <ClayFigure name="thief-sidekick" x={790} y={850} h={300} aspect={314 / 375} />
              </motion.g>
              <motion.g initial={{ x: -200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.7, delay: 0.8 }}>
                <ClayFigure name="cop-stop" x={950} y={855} h={355} aspect={272 / 455} />
              </motion.g>
              <ClayFigure name="santa-cheer" x={1140} y={850} h={380} aspect={359 / 459} />
              <ClayFigure name="nicholas-wave" x={1320} y={850} h={390} aspect={274 / 460} />
            </>
          )}
          <ClayPip
            mood={phase === 'caught' ? 'excited' : 'determined'}
            pose={phase === 'caught' ? 'cheer' : undefined}
            x={phase === 'caught' ? 270 : 330}
            y={phase === 'caught' ? 880 : 850}
            h={380}
          />
        </ClayRoom>
      )}
      {note}
      {phase === 'intro' && <DialogueBox lines={D.l8Intro} onDone={() => setPhase('explore')} />}
      {phase === 'rescue' && <DialogueBox lines={D.l8ClayRescue} onDone={() => setPhase('caught')} />}
      <AnimatePresence>
        {phase === 'caught' && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-20 z-20 flex justify-center px-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
          >
            <div className="speech-panel rounded-3xl px-6 py-3 text-center">
              <div className="font-display text-2xl font-bold text-xred sm:text-3xl">Thieves caught!</div>
              <div className="font-display text-base text-evergreen sm:text-lg">The police arrived just in time. The presents are safe.</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <InspectionModal
        open={modal === 'keypad'}
        onClose={() => setModal(null)}
        title="Office door keypad"
        tone="dark"
        size="md"
        done={phase === 'unlocked'}
      >
        <Keypad onUnlock={() => setPhase('unlocked')} />
      </InspectionModal>
      <InspectionModal open={modal === 'calendar'} onClose={() => setModal(null)} title="Wall calendar" size="lg">
        <WallCalendar />
      </InspectionModal>
    </div>
  )
}
