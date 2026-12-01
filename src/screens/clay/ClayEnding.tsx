import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { playSfx } from '../../audio/sound'
import { ClayFX } from '../../components/LazyClayFX'
import { clayAsset } from '../../components/clayAsset'
import { DialogueBox } from '../../components/DialogueBox'
import { D } from '../../data/dialogues'

/** A 1600×900 clay picture: a backdrop with clay figures placed by the centre of their feet. */
function Picture({ bg, children }: { bg?: string; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      {bg && <image href={clayAsset(bg)} width={1600} height={900} preserveAspectRatio="xMidYMid slice" />}
      {children}
    </svg>
  )
}
function Figure({ name, x, y, h, aspect, flip = false }: { name: string; x: number; y: number; h: number; aspect: number; flip?: boolean }) {
  const w = h * aspect
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <ellipse cx={x} cy={y - 4} rx={w * 0.4} ry={14} fill="#1e1a2a" opacity={0.25} />
      <image href={clayAsset(name)} x={x - w / 2} y={y - h} width={w} height={h} />
    </g>
  )
}
const ASPECT = {
  santa: 359 / 459,
  nicholas: 274 / 460,
  pipHappy: 338 / 591,
  pipPoint: 288 / 588,
  pipWorried: 281 / 588,
  boss: 285 / 478,
  sidekick: 314 / 375,
  sleigh: 426 / 321,
}

const SNOW = [{ x: 0, y: 0, w: 1600, h: 900, count: 150, size: 5 }]

/** The ending in the soft clay style: same story beats and dialogue as the classic ending. */
export default function ClayEnding({ onDone }: { onDone: () => void }) {
  const [scene, setScene] = useState(0)

  useEffect(() => {
    if (scene === 0) playSfx('success')
    if (scene === 2) playSfx('bells')
  }, [scene, onDone])

  // Santa's thanks and Pip's line share the warehouse scene; then the sleigh in the village.
  const lines = scene === 0 ? [...D.end1, ...D.end2] : D.end3

  return (
    <div className="relative h-full overflow-hidden bg-navy-deep">
      <AnimatePresence mode="wait">
        <motion.div
          key={scene}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {scene === 0 && (
            // Santa thanks the detective in the recovered warehouse.
            <Picture bg="l8-warehouse">
              <Figure name="nicholas-wave" x={1140} y={860} h={500} aspect={ASPECT.nicholas} />
              <Figure name="santa-cheer" x={780} y={870} h={560} aspect={ASPECT.santa} />
              <Figure name="pip-happy" x={430} y={870} h={440} aspect={ASPECT.pipHappy} />
            </Picture>
          )}
          {scene === 2 && (
            // The sleigh, loaded with the recovered presents, waits in the village.
            <>
              <Picture bg="pano-dusk">
                <g className="bob">
                  <image href={clayAsset('v-sleigh')} x={800 - 300} y={430} width={600} height={600 / ASPECT.sleigh} />
                </g>
              </Picture>
              <ClayFX space="scene" snow={SNOW} />
            </>
          )}
        </motion.div>
      </AnimatePresence>
      {lines && <DialogueBox key={scene} lines={lines} onDone={() => (scene === 0 ? setScene(2) : onDone())} />}
    </div>
  )
}
