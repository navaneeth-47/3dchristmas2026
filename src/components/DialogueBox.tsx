import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Portrait, speakerName, type Mood, type PipPose, type Speaker } from '../art/characters'
import { playSfx } from '../audio/sound'
import { modalStack } from '../state/modalStack'
import { dialogueLayer } from '../state/dialogueLayer'
import { setPipLine } from '../state/pipMood'

export interface Line {
  who: Speaker
  text: string
  /** Expression for the speaker’s portrait (and for Pip in the scene). */
  mood?: Mood
  /** Pip’s pose in the scene while he says this line. */
  pose?: PipPose
}

/**
 * Short illustrated dialogue panel. Tap/click (or Enter/Space) to advance.
 * Calls onDone after the last line.
 * `layer="hint"` floats the panel above everything, including open puzzle popups.
 */
export function DialogueBox({
  lines,
  onDone,
  layer = 'story',
  finalLabel = 'Continue ›',
}: {
  lines: Line[]
  onDone: () => void
  layer?: 'story' | 'hint'
  /** Label on the action pill for the last line (earlier lines say "Next"). */
  finalLabel?: string
}) {
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(0)
  const line = lines[index]
  const typing = line ? shown < line.text.length : false

  useEffect(() => {
    setPipLine(line?.who === 'pip' ? { mood: line.mood, pose: line.pose } : null)
  }, [line])
  useEffect(() => () => setPipLine(null), [])
  useEffect(() => (layer === 'story' ? dialogueLayer.storyMounted() : undefined), [layer])

  useEffect(() => {
    if (!line || shown >= line.text.length) return
    const t = setTimeout(() => setShown((n) => n + 1), 22)
    return () => clearTimeout(t)
  }, [line, shown])

  const advance = () => {
    if (!line) return
    if (typing) {
      setShown(line.text.length)
      return
    }
    playSfx('click')
    if (index + 1 < lines.length) {
      setIndex(index + 1)
      setShown(0)
    } else onDone()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Focused buttons and inputs handle these keys themselves.
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return
      // While a hint is open, only the hint dialogue listens; a story dialogue behind a popup doesn’t either.
      if (layer === 'story' && (dialogueLayer.get().hint || modalStack.anyOpen())) return
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!line) return null

  return (
    <div
      className={`pointer-events-none inset-x-0 bottom-0 flex ${layer === 'hint' ? 'fixed z-[60]' : 'absolute z-30'} justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]`}
    >
      <AnimatePresence mode="wait">
        <motion.button
          key={index}
          type="button"
          onClick={advance}
          initial={{ y: 24, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 8, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="speech-panel pointer-events-auto flex w-full max-w-2xl cursor-pointer items-start gap-3 rounded-[1.6rem] p-3 text-left sm:gap-4 sm:p-4"
          aria-label={`${speakerName(line.who)} says: ${line.text}. ${index + 1 < lines.length ? 'Next' : finalLabel.replace(' ›', '')}.`}
        >
          <div className="shrink-0 rounded-full p-[3px] shadow-[0_4px_10px_-4px_rgba(10,20,40,0.4)] ring-1 ring-navy/5 bg-gradient-to-b from-gold/70 to-gold/20">
            <Portrait who={line.who} size={58} mood={line.mood} />
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <span className="speaker-tag">{speakerName(line.who)}</span>
            <p className="mt-1 font-display text-lg leading-snug text-navy sm:text-xl">
              {line.text.slice(0, shown)}
              <span className="invisible">{line.text.slice(shown)}</span>
            </p>
          </div>
          {/* an always-visible action pill, so it’s clear the panel moves the conversation on */}
          <span
            className={`dialogue-next self-end shrink-0 rounded-full px-4 py-2 font-display text-sm font-semibold tracking-wide whitespace-nowrap uppercase transition ${
              typing ? 'opacity-60' : 'opacity-100'
            }`}
            aria-hidden
          >
            {index + 1 < lines.length ? 'Next ›' : finalLabel}
          </span>
        </motion.button>
      </AnimatePresence>
    </div>
  )
}
