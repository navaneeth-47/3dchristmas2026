import { motion } from 'framer-motion'
import { playSfx } from '../audio/sound'
import { SoundButtons } from '../components/AudioManager'
import { ProgressLights } from '../components/GameLayout'
import { PoweredByCatalyst } from '../components/Catalyst'
import { clayAsset } from '../components/clayAsset'
import { Snow } from '../components/Snow'

export default function FinalScreen({ onStory, onPlayAgain }: { onStory: () => void; onPlayAgain: () => void }) {
  return (
    <div className="relative h-full overflow-hidden bg-navy-deep">
      {/* Christmas saved: Santa and Pip celebrate in the twinkling village. */}
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <image href={clayAsset('pano-dusk')} width={1600} height={900} preserveAspectRatio="xMidYMid slice" />
        <image href={clayAsset('pip-happy')} x={430 - 175} y={900 - 640} width={350} height={612} />
        <image href={clayAsset('santa-cheer')} x={1170 - 230} y={900 - 610} width={460} height={588} />
      </svg>
      <Snow count={60} seed={8} />
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-20">
        <SoundButtons dark />
      </div>
      <div className="relative z-10 flex h-full flex-col items-center px-5 pt-[10vh] text-center text-white">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ProgressLights level={9} />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 180, damping: 12 }}
          className="mt-5 font-display text-5xl leading-none font-bold tracking-wide drop-shadow-[0_5px_0_#C5321F] sm:text-7xl md:text-8xl"
        >
          CHRISTMAS SAVED!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-5 max-w-xl font-display text-xl sm:text-2xl"
        >
          You found Santa, caught the thieves, and saved Christmas.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <button
            type="button"
            className="btn btn-red px-8 py-4 text-lg"
            onClick={() => {
              playSfx('paper')
              onStory()
            }}
          >
            📖 Read the Full Story
          </button>
          <button
            type="button"
            className="btn btn-light px-8 py-4 text-lg"
            onClick={() => {
              playSfx('bells')
              onPlayAgain()
            }}
          >
            Play Again
          </button>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7 }} className="mt-8">
          <PoweredByCatalyst size="lg" />
        </motion.div>
      </div>
    </div>
  )
}
