import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { playSfx } from '../audio/sound'
import { hintFor } from '../data/hints'
import { dialogueLayer, useDialogueLayer } from '../state/dialogueLayer'
import { useProgress } from '../state/progress'
import { DialogueBox } from './DialogueBox'

/**
 * Bottom-right hint button for a stage. It replays Pip's help for the stage's current step from
 * the first line, above any open puzzle popup. Hidden while story dialogue is playing.
 */
export function HintButton({ level }: { level: number }) {
  const { progress } = useProgress()
  const { story } = useDialogueLayer()
  const [run, setRun] = useState(0) // bumps on each open so the dialogue restarts from line one
  const phase = progress.levelPhase[level]
  // Remember which stage step the hint was opened on, so it closes itself once the stage moves on.
  const stageKey = `${level}:${phase ?? ''}`
  const [openFor, setOpenFor] = useState<string | null>(null)
  const open = openFor === stageKey
  const lines = hintFor(level, phase, (progress.alt ?? []).includes(level), (progress.alt3 ?? []).includes(level))

  useEffect(() => {
    dialogueLayer.setHint(open)
    return () => dialogueLayer.setHint(false)
  }, [open])

  const close = () => setOpenFor(null)

  return (
    <>
      <AnimatePresence>
        {open && lines && (
          <motion.div
            key="hint-backdrop"
            className="fixed inset-0 z-[55] bg-navy-deep/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            aria-hidden
          />
        )}
      </AnimatePresence>
      {open && lines && <DialogueBox key={run} layer="hint" lines={lines} onDone={close} finalLabel="Got it ✓" />}
      <AnimatePresence>
        {!open && lines && story === 0 && (
          <motion.button
            key="hint-button"
            type="button"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            onClick={() => {
              playSfx('click')
              setRun((r) => r + 1)
              setOpenFor(stageKey)
            }}
            className="hint-btn fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-b from-[#FFD866] to-gold py-2 pr-4 pl-2.5 font-display text-[0.95rem] font-semibold tracking-wide text-navy shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_0_0_1px_rgba(36,53,75,0.1),0_10px_24px_-8px_rgba(10,20,40,0.55)] transition-transform hover:-translate-y-0.5 active:scale-95"
            aria-label="Hint: ask Pip what to do"
          >
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
              <circle cx="13" cy="11" r="7.5" fill="#fff" />
              <rect x="9.5" y="18" width="7" height="3" rx="1.2" fill="currentColor" />
              <rect x="10.5" y="22" width="5" height="2" rx="1" fill="currentColor" />
              <path
                d="M10.5 9.5 a2.6 2.6 0 1 1 3.6 2.4 c-0.8 0.4 -1.1 0.9 -1.1 1.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="13" cy="15.6" r="1" fill="currentColor" />
            </svg>
            Hint
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
