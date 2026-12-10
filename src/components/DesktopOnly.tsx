import { useEffect, useState, type ReactNode } from 'react'
import { Portrait } from '../art/characters'

// Phones and tablets: touch-only devices never load the game.
const TOUCH_QUERY = '(hover: none) and (pointer: coarse)'
// A desktop window too narrow for the scenes (split screen, high zoom): the game waits under a notice.
const NARROW_QUERY = '(max-width: 899px)'

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

/** The game is made for PCs and laptops; on phones and tablets it shows a friendly notice instead. */
export function DesktopOnly({ children }: { children: ReactNode }) {
  const touch = useMedia(TOUCH_QUERY)
  const narrow = useMedia(NARROW_QUERY) && !touch
  if (touch)
    return (
      <Notice
        title="Please open this on a PC or laptop"
        text="This detective adventure needs a bigger screen and a mouse to find all the clues. Send yourself the link and see you there, Detective!"
        share
      />
    )
  // Narrowing the window (e.g. snapping it to half the screen) keeps the game mounted, so an open puzzle isn’t lost.
  return (
    <>
      {children}
      {narrow && (
        <Notice
          title="Make this window a little wider"
          text="The scenes need a window at least 900 pixels wide. Widen the window, or zoom out with Ctrl and − (⌘ and − on a Mac)."
        />
      )}
    </>
  )
}

function Notice({ title, text, share = false }: { title: string; text: string; share?: boolean }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#1c2a45] to-navy-deep px-6 text-center text-white">
      <div className="rounded-full bg-gradient-to-b from-gold/70 to-gold/20 p-1">
        <Portrait who="pip" size={96} mood="worried" />
      </div>
      <p className="mt-6 font-display text-xs font-semibold tracking-[0.3em] text-gold uppercase">The Last Light of Christmas</p>
      <h1 className="mt-3 font-display text-3xl leading-tight font-bold">{title}</h1>
      <p className="mt-3 max-w-sm font-display text-lg text-white/85">{text}</p>
      {share ? (
        <ShareLink />
      ) : (
        <p className="mt-6 rounded-full bg-white/10 px-4 py-2 font-body text-sm text-white/70 ring-1 ring-white/15">{window.location.host}</p>
      )}
    </div>
  )
}

/**
 * On a phone: the game's address as a link that can be long-pressed and copied, plus a button that
 * opens the phone's share sheet (or copies the link where there is none), so it's easy to send to a PC.
 */
function ShareLink() {
  const url = `${window.location.origin}/`
  const [copied, setCopied] = useState(false)
  const canShare = typeof navigator.share === 'function'
  const send = async () => {
    if (canShare) {
      try {
        await navigator.share({ title: 'Find Santa before Christmas', url })
        return
      } catch {
        /* closed the share sheet, or sharing failed: fall back to copying */
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      /* no clipboard access: the link above can still be long-pressed and copied */
    }
  }
  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <a href={url} className="rounded-full bg-white/10 px-4 py-2 font-body text-base text-white underline decoration-white/40 underline-offset-4 ring-1 ring-white/15 select-all">
        {window.location.host}
      </a>
      <button type="button" className="btn btn-red" onClick={() => void send()}>
        {copied ? 'Link copied ✓' : canShare ? 'Share the link' : 'Copy the link'}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Link copied' : ''}
      </span>
    </div>
  )
}
