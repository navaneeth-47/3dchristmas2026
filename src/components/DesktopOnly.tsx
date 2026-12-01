import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Portrait } from '../art/characters'

// Phones and tablets: touch-only devices, or any screen too narrow for the scenes.
const MOBILE_QUERY = '(hover: none) and (pointer: coarse), (max-width: 899px)'

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return mobile
}

/** The game is made for PCs and laptops; on phones and tablets it shows a friendly notice instead. */
export function DesktopOnly({ children }: { children: ReactNode }) {
  const mobile = useIsMobile()
  // Once the game has started on a big screen, keep it mounted under the notice: narrowing the window
  // (e.g. snapping it to half the screen) must not lose an open puzzle. Phones never load the game.
  const started = useRef(!mobile)
  if (!mobile) started.current = true
  return (
    <>
      {started.current && children}
      {mobile && <MobileNotice />}
    </>
  )
}

function MobileNotice() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#1c2a45] to-navy-deep px-6 text-center text-white">
      <div className="rounded-full bg-gradient-to-b from-gold/70 to-gold/20 p-1">
        <Portrait who="pip" size={96} mood="worried" />
      </div>
      <p className="mt-6 font-display text-xs font-semibold tracking-[0.3em] text-gold uppercase">The Last Light of Christmas</p>
      <h1 className="mt-3 font-display text-3xl leading-tight font-bold">Please open this on a PC or laptop</h1>
      <p className="mt-3 max-w-sm font-display text-lg text-white/85">
        This detective adventure needs a bigger screen and a mouse to find all the clues. See you there, Detective!
      </p>
      <p className="mt-6 rounded-full bg-white/10 px-4 py-2 font-body text-sm text-white/70 ring-1 ring-white/15">{window.location.host}</p>
    </div>
  )
}
