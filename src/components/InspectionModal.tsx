import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { playSfx } from '../audio/sound'
import { modalStack } from '../state/modalStack'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Full-screen close-up view used for every clue and puzzle. Has a close button, except while
 * `closable` is false (something the level needs is still playing). Once `done`, a Continue button
 * appears; the modal never closes on its own.
 */
export function InspectionModal({
  open,
  onClose,
  title,
  children,
  tone = 'light',
  size = 'lg',
  done = false,
  closable = true,
  panelClassName = '',
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  tone?: 'light' | 'dark'
  size?: 'md' | 'lg' | 'xl'
  done?: boolean
  /** False hides the close button and ignores Esc and clicks outside, until it turns true. */
  closable?: boolean
  /** Extra classes for the panel (e.g. a different background). */
  panelClassName?: string
}) {
  const [id] = useState(() => Symbol('popup'))
  const panel = useRef<HTMLDivElement>(null)

  // While open: move focus into the popup, and give it back to whatever opened it on close.
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | SVGElement | null
    const pop = modalStack.push(id)
    const frame = requestAnimationFrame(() => {
      const el = panel.current
      if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true })
    })
    return () => {
      cancelAnimationFrame(frame)
      pop()
      if (opener && opener !== document.body && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [open, id])

  // Only the top popup answers keys: Esc closes it, and Tab cycles within it.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (!modalStack.isTop(id)) return
      if (e.key === 'Escape') {
        if (closable) onClose()
        return
      }
      if (e.key !== 'Tab' || !panel.current) return
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0)
      if (items.length === 0) {
        e.preventDefault()
        panel.current.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const inside = panel.current.contains(document.activeElement)
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closable, onClose, id])

  const width = size === 'md' ? 'max-w-xl' : size === 'lg' ? 'max-w-3xl' : 'max-w-5xl'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-[#0d1628]/70 px-3 py-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm sm:items-center sm:py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => closable && e.target === e.currentTarget && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            ref={panel}
            tabIndex={-1}
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className={`modal-panel modal-${tone} ${panelClassName} relative my-auto outline-none w-full ${width} rounded-[1.75rem] p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] sm:p-6 ${
              tone === 'dark'
                ? 'bg-gradient-to-b from-[#16213a] to-[#101828] text-white ring-1 ring-white/10'
                : 'bg-gradient-to-b from-white to-snow text-navy ring-1 ring-navy/10'
            }`}
          >
            <div
              className={`mb-4 flex items-center justify-between gap-3 border-b pr-1 pb-3 ${tone === 'dark' ? 'border-white/10' : 'border-navy/10'}`}
            >
              {title ? (
                <h2
                  className={`flex items-center gap-2.5 font-display text-lg font-semibold tracking-[0.08em] uppercase sm:text-xl ${tone === 'dark' ? 'text-winter' : 'text-navy'}`}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-gold shadow-[0_0_10px_rgba(249,200,70,0.8)]" aria-hidden />
                  {title}
                </h2>
              ) : (
                <span />
              )}
              {closable ? (
                <button
                  type="button"
                  className="icon-btn shrink-0"
                  onClick={() => {
                    playSfx('click')
                    onClose()
                  }}
                  aria-label="Close"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                    <path d="M3 3 L15 15 M15 3 L3 15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </button>
              ) : (
                // keeps the header the same height while the button is away
                <span className="h-[2.6rem] w-[2.6rem] shrink-0" aria-hidden />
              )}
            </div>
            {children}
            {done && (
              <motion.div className="mt-5 flex justify-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => {
                    playSfx('click')
                    onClose()
                  }}
                >
                  Continue
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
