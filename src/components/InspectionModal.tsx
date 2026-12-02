import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, type ReactNode } from 'react'
import { playSfx } from '../audio/sound'

/**
 * Full-screen close-up view used for every clue and puzzle. Always has a close button.
 * Once `done`, a Continue button appears; the modal never closes on its own.
 */
export function InspectionModal({
  open,
  onClose,
  title,
  children,
  tone = 'light',
  size = 'lg',
  done = false,
  panelClassName = '',
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  tone?: 'light' | 'dark'
  size?: 'md' | 'lg' | 'xl'
  done?: boolean
  /** Extra classes for the panel (e.g. a different background). */
  panelClassName?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const width = size === 'md' ? 'max-w-xl' : size === 'lg' ? 'max-w-3xl' : 'max-w-5xl'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-[#0d1628]/70 px-3 py-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-sm sm:items-center sm:py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className={`modal-panel modal-${tone} ${panelClassName} relative my-auto w-full ${width} rounded-[1.75rem] p-4 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] sm:p-6 ${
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
