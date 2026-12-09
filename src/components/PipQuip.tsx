import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Portrait } from '../art/characters'
import { usePuzzleEvent } from '../state/celebrate'

// Funny but plain: always clearly says the answer is wrong, never hints it was nearly right.
const LINES = [
  'Nope, that’s not it! Let’s try again.',
  'Not that one! Even Santa checks his list twice.',
  'That’s not right. The reindeer are giggling.',
  'Wrong answer, but great enthusiasm!',
  'Hmm, that’s not it. Detectives never give up!',
  'That answer goes on the naughty list. Try again!',
  'Nope! My elf ears say try again.',
  'That’s not the one. Let’s look again.',
  'Wrong guess! Even Rudolph gets lost sometimes.',
  'Not this time! One more try?',
  'Uh-oh, that’s not it. Keep looking!',
  'That’s not it. Pip believes in you!',
]

/** On a wrong answer Pip pops up with a light-hearted line, so mistakes feel playful. */
export function PipQuip() {
  const [quip, setQuip] = useState<{ text: string; id: number } | null>(null)
  const last = useRef(-1)
  usePuzzleEvent('wrong', () => {
    let i = Math.floor(Math.random() * LINES.length)
    if (i === last.current) i = (i + 1) % LINES.length
    last.current = i
    setQuip({ text: LINES[i], id: Date.now() })
  })
  useEffect(() => {
    if (!quip) return
    const t = setTimeout(() => setQuip(null), 2800)
    return () => clearTimeout(t)
  }, [quip])

  return (
    <div className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[60] grid items-end" aria-live="polite">
      <AnimatePresence>
        {quip && (
          <motion.div
            key={quip.id}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="speech-panel col-start-1 row-start-1 flex max-w-sm items-center gap-3 rounded-[1.4rem] p-2.5 pr-5"
          >
            <div className="shrink-0 rounded-full bg-gradient-to-b from-gold/70 to-gold/20 p-[3px]">
              <Portrait who="pip" size={44} mood="surprised" />
            </div>
            <p className="font-display text-base leading-snug text-navy">{quip.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
