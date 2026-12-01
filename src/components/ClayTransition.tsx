import { motion } from 'framer-motion'
import { useEffect, useState, type CSSProperties } from 'react'
import { playSfx } from '../audio/sound'
import { clayAsset } from './clayAsset'
import { PANO, preloadJourney, VEHICLE, type Arrival } from './journeyAssets'
import { Snow } from './Snow'

/** The panorama is scaled to cover the screen and anchored to the bottom; this is its on-screen height. */
const PANO_H = 'max(100vh, 100vw * 9 / 16)'

/** A panorama tiled with a mirrored copy, so it scrolls forever without a visible seam. */
function ScrollingPanorama({ img, seconds }: { img: string; seconds: number }) {
  const tile = 'max(100vw, calc(100vh * 16 / 9))'
  const strip = (
    <>
      <div className="h-full shrink-0 bg-cover bg-bottom" style={{ width: tile, backgroundImage: `url(${clayAsset(img)})` }} />
      <div
        className="h-full shrink-0 bg-cover bg-bottom"
        style={{ width: tile, backgroundImage: `url(${clayAsset(img)})`, transform: 'scaleX(-1)' }}
      />
    </>
  )
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="clay-pan flex h-full" style={{ animationDuration: `${seconds * 2}s`, ['--tile' as string]: tile }}>
        {strip}
        {strip}
      </div>
    </div>
  )
}

/** Little puffs of snow thrown up behind a wheel, track or ski. Pure CSS, loops forever. */
function SnowSpray({ x, y, size }: { x: number; y: number; size: number }) {
  const N = 14
  const puffs = Array.from({ length: N }, (_, i) => {
    const r = ((i * 37) % N) / N
    return {
      d: 6 + r * 9,
      dx: -(30 + r * 80) * size,
      dy: -(6 + ((i * 53) % 7) * 7) * size,
      t: 0.6 + r * 0.5,
      delay: -(i / N) * 1.1,
    }
  })
  return (
    <div className="pointer-events-none absolute" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-hidden>
      {puffs.map((p, i) => (
        <span
          key={i}
          className="snow-spray"
          style={
            {
              width: p.d * size,
              height: p.d * size,
              animationDuration: `${p.t}s`,
              animationDelay: `${p.delay}s`,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/** The journey between levels in the soft clay style. Same timing and text as the classic screen. */
export default function ClayTransition({ arrival, onDone }: { arrival: Arrival; onDone: () => void }) {
  const [loaded, setLoaded] = useState(false)
  const [ready, setReady] = useState(false)
  const [finished, setFinished] = useState(false)
  const finish = () => {
    if (finished) return
    setFinished(true)
    onDone()
  }

  // Show nothing but the backdrop colour until every picture is decoded, so the scene appears whole
  // (not snow first and the pictures later). Usually instant: the pictures are preloaded during the level.
  useEffect(() => {
    let live = true
    const fallback = setTimeout(() => live && setLoaded(true), 2500)
    void preloadJourney(arrival).then(() => live && setLoaded(true))
    return () => {
      live = false
      clearTimeout(fallback)
    }
  }, [arrival])

  useEffect(() => {
    if (!loaded) return
    playSfx(arrival.vehicle === 'walk' ? 'click' : 'whoosh')
    const a = setTimeout(() => setReady(true), 1400)
    const b = setTimeout(finish, 5200)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrival, loaded])

  // The next level is already mounted underneath; catch Enter/Space here (capture phase) so they
  // continue the journey instead of silently skipping that level's opening dialogue.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      e.stopPropagation()
      if (ready) finish()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const walk = arrival.vehicle === 'walk'
  const pano = PANO[arrival.palette]
  const v = VEHICLE[arrival.vehicle]
  const textColor = walk || pano.dark ? '#fff' : '#24354b'

  return (
    <motion.div
      className="fixed inset-0 z-50 cursor-pointer overflow-hidden bg-navy-deep"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => ready && finish()}
    >
      {loaded && (
        <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          {walk ? (
            <>
              {/* Pip crosses the dark toy factory on the way to the security room. */}
              <div className="absolute inset-0 bg-cover bg-center brightness-75" style={{ backgroundImage: `url(${clayAsset('l6-room')})` }} />
              <motion.img
                src={clayAsset('pip-walk')}
                alt=""
                className="bob absolute bottom-[6%]"
                style={{ height: '38vh' }}
                initial={{ left: '-15%' }}
                animate={{ left: '110%' }}
                transition={{ duration: 5.2, ease: 'linear' }}
              />
            </>
          ) : (
            <>
              <ScrollingPanorama img={pano.img} seconds={v.scroll} />
              {/* snow streams backwards past the camera, so it feels like we're moving */}
              <Snow count={70} seed={11} wind={-90} speed={2.2} />
              <motion.div
                className="absolute left-1/2"
                style={{
                  height: `calc(${v.h / 100} * ${PANO_H})`,
                  width: `calc(${(v.h / 100) * v.aspect} * ${PANO_H})`,
                  bottom: `calc(${v.bottom / 100} * ${PANO_H})`,
                }}
                initial={{ x: '-140vw' }}
                animate={{ x: '-50%' }}
                transition={{ duration: 1.4, ease: [0.2, 0.8, 0.3, 1] }}
              >
                {v.spray?.map(([x, y, size]) => (
                  <SnowSpray key={x} x={x} y={y} size={size} />
                ))}
                <img
                  src={clayAsset(v.img)}
                  alt=""
                  className={`bob relative h-full w-full drop-shadow-[0_12px_14px_rgba(20,25,45,0.35)] ${v.flip ? '-scale-x-100' : ''}`}
                />
              </motion.div>
            </>
          )}
          <div className="absolute inset-x-0 top-[12%] flex flex-col items-center px-6 text-center" style={{ color: textColor }}>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.85, y: 0 }}
              transition={{ delay: 0.4 }}
              className="font-display text-sm font-semibold tracking-[0.3em] uppercase"
            >
              Next stop
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.7, type: 'spring', stiffness: 200, damping: 20 }}
              className="mt-2 font-display text-4xl font-bold tracking-wide [text-shadow:0_3px_12px_rgba(0,0,0,0.18)] sm:text-6xl"
            >
              {arrival.title}
            </motion.h2>
            {arrival.subtitle && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.9 }}
                transition={{ delay: 1.2 }}
                className="mt-3 font-display text-lg sm:text-2xl"
              >
                {arrival.subtitle}
              </motion.p>
            )}
          </div>
        </motion.div>
      )}
      {ready && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.85 }}
          className="absolute inset-x-0 bottom-6 text-center font-display text-sm tracking-widest uppercase"
          style={{ color: textColor }}
        >
          Tap to continue
        </motion.p>
      )}
    </motion.div>
  )
}
