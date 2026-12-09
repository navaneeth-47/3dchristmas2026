import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { playSfx } from '../audio/sound'
import { useProgress } from '../state/progress'
import { flyToCounter, useCounterLanding } from '../state/fly'
import { CatalystMarkColor } from './Catalyst'
import { Hotspot } from './InteractiveScene'

// Three hidden Catalyst logos, found like the golden bells: on the lab mug (Level 3), on Elina’s
// sweater (Level 5) and in the Catalyst Slate browser tab (Level 7). All three are in both flows
// and can still be found when revisiting a room.
export const LOGO_TOTAL = 3
export type LogoId = 'mug' | 'shirt' | 'slate'
const FOUND = 'logo:found'

export function useFindLogo() {
  const { progress, update } = useProgress()
  return (id: LogoId) => {
    if ((progress.logos ?? []).includes(id)) return
    playSfx('pop')
    const count = new Set([...(progress.logos ?? []), id]).size
    update((p) => ({ ...p, logos: [...new Set([...(p.logos ?? []), id])] }))
    window.dispatchEvent(new CustomEvent(FOUND, { detail: count }))
    flyToCounter('logo') // from where the player clicked
  }
}

/** The logo printed on the lab mug (Level 3). Multiply lets the mug’s own clay shading show through. */
const MUG = { x: 1001.9, y: 440.6, w: 16.3, h: 19 }
export function MugLogo() {
  const find = useFindLogo()
  return (
    <Hotspot label="Logo on the mug" className="catalyst-egg" hidden sound={false} hit={[MUG.x - 6, MUG.y - 4, MUG.w + 12, MUG.h + 14]} onClick={() => find('mug')}>
      <CatalystMarkColor x={MUG.x} y={MUG.y} width={MUG.w} height={MUG.h} opacity={0.9} style={{ mixBlendMode: 'multiply' }} />
      <text
        x={MUG.x + MUG.w / 2}
        y={MUG.y + MUG.h + 5.5}
        textAnchor="middle"
        fontFamily="Nunito, sans-serif"
        fontWeight={900}
        fontSize={4.9}
        letterSpacing={0.2}
        fill="#1F2533"
        opacity={0.9}
        style={{ mixBlendMode: 'multiply' }}
      >
        Catalyst
      </text>
    </Hotspot>
  )
}

/**
 * The logo stitched on Elina’s white sweater (Level 5). It is part of the room picture itself
 * (regenerated with the white sweater and the embroidered logo), so this is only its click area.
 */
const SHIRT_LOGO = { x: 1117.7, y: 367.2, w: 22.9, h: 27.1 }
export function SweaterLogo({ box }: { box?: { x: number; y: number; w: number; h: number } }) {
  const find = useFindLogo()
  const L = box ?? SHIRT_LOGO
  return (
    <Hotspot label="Logo on Elina’s sweater" className="catalyst-egg" hidden sound={false} onClick={() => find('shirt')}>
      <rect x={L.x - 6} y={L.y - 6} width={L.w + 12} height={L.h + 12} fill="transparent" />
    </Hotspot>
  )
}

/** Header pill: Catalyst logos found so far. */
export function LogoCounter() {
  const { progress } = useProgress()
  const { pending, bump } = useCounterLanding('logo')
  const n = Math.max(0, (progress.logos ?? []).length - pending)
  return (
    <motion.div
      key={bump}
      data-counter="logo"
      initial={bump ? { scale: 1 } : false}
      animate={bump ? { scale: [1, 1.28, 0.94, 1], boxShadow: ['0 0 0 0 rgba(255,214,120,0)', '0 0 0 6px rgba(255,214,120,0.45)', '0 0 0 0 rgba(255,214,120,0)'] } : undefined}
      transition={{ duration: 0.5 }}
      className="frost-pill pointer-events-auto flex items-center gap-1.5 rounded-full py-1.5 pr-3 pl-2.5 font-display text-sm font-semibold text-white"
      title="Hidden Catalyst logos found"
      aria-label={`${n} of ${LOGO_TOTAL} hidden Catalyst logos found`}
    >
      <CatalystMarkColor width={15} height={17} className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
      {n}/{LOGO_TOTAL}
    </motion.div>
  )
}

/** A short message when a logo is found. */
export function LogoToast() {
  const { progress } = useProgress()
  const allBells = (progress.eggs ?? []).length >= 5
  const [msg, setMsg] = useState<{ n: number; id: number } | null>(null)
  useEffect(() => {
    const on = (e: Event) => setMsg({ n: (e as CustomEvent<number>).detail, id: Date.now() })
    window.addEventListener(FOUND, on)
    return () => window.removeEventListener(FOUND, on)
  }, [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), msg.n >= LOGO_TOTAL ? 4200 : 2600)
    return () => clearTimeout(t)
  }, [msg])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.75rem] z-[60] grid justify-items-center px-4" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="speech-panel col-start-1 row-start-1 flex items-center gap-3 rounded-full py-2 pr-5 pl-3"
          >
            <CatalystMarkColor width={28} height={32} />
            <p className="font-display text-base font-semibold text-navy">
              {msg.n >= LOGO_TOTAL
                ? allBells
                  ? `All ${LOGO_TOTAL} Catalyst logos found! A secret gift is waiting at the end.`
                  : `All ${LOGO_TOTAL} Catalyst logos found! Find the 5 golden bells too for a secret gift.`
                : `Catalyst logo found! ${msg.n} of ${LOGO_TOTAL}`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
