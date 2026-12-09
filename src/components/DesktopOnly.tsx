import { useEffect, useState, type ReactNode } from 'react'
import { Portrait } from '../art/characters'
import { holdClock } from '../state/clock'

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
  // The leaderboard clock doesn’t run while the "widen your window" notice covers the game.
  useEffect(() => {
    holdClock(narrow)
  }, [narrow])
  if (touch) return <Notice title="Please open this on a PC or laptop" text="This detective adventure needs a bigger screen and a mouse to find all the clues. See you there, Detective!" />
  // Narrowing the window (e.g. snapping it to half the screen) keeps the game mounted, so an open puzzle isn’t lost.
  return (
    <>
      {children}
      {narrow && (
        <Notice
          title="Make this window a little wider"
          text="The scenes need a window at least 900 pixels wide. Widen the window, or zoom out with Ctrl and − (⌘ and − on a Mac). Your clock is paused until then."
        />
      )}
    </>
  )
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#1c2a45] to-navy-deep px-6 text-center text-white">
      <div className="rounded-full bg-gradient-to-b from-gold/70 to-gold/20 p-1">
        <Portrait who="pip" size={96} mood="worried" />
      </div>
      <p className="mt-6 font-display text-xs font-semibold tracking-[0.3em] text-gold uppercase">The Last Light of Christmas</p>
      <h1 className="mt-3 font-display text-3xl leading-tight font-bold">{title}</h1>
      <p className="mt-3 max-w-sm font-display text-lg text-white/85">{text}</p>
      <p className="mt-6 rounded-full bg-white/10 px-4 py-2 font-body text-sm text-white/70 ring-1 ring-white/15">{window.location.host}</p>
    </div>
  )
}
