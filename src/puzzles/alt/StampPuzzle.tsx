import { motion } from 'framer-motion'
import { useState } from 'react'
import { clayAsset } from '../../components/clayAsset'
import { AnswerForm, normalize } from '../../components/PuzzleContainer'
import { isLabPlace } from '../CoordinatePuzzle'

// Alternate Level 2: a letter for Santa with no address, only a Norwegian stamp and a postmark.
// The postmark’s town name has worn away, but the postcode (9173, Ny-Ålesund) is crisp, so Google
// Lens (or a plain search) can read it.
export const POSTCODE = '9173'

export function isLetterOrigin(v: string) {
  const n = normalize(v)
  return isLabPlace(v) || ['norway', 'norge', 'noreg'].some((a) => n.includes(a))
}

/** A perforated Norwegian stamp with clay art; the text is real text so it stays sharp for Lens. */
function Stamp() {
  const W = 170
  const H = 210
  const holes: [number, number][] = []
  for (let x = 0; x <= W; x += 10) holes.push([x, 0], [x, H])
  for (let y = 10; y < H; y += 10) holes.push([0, y], [W, y])
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="w-[140px] drop-shadow-[0_3px_5px_rgba(60,40,20,0.3)] sm:w-[160px]" aria-label="Norwegian stamp">
      <defs>
        <mask id="stamp-perf">
          <rect x={0} y={0} width={W} height={H} fill="#fff" />
          {holes.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3.6} fill="#000" />
          ))}
        </mask>
        <clipPath id="stamp-art">
          <rect x={10} y={10} width={W - 20} height={H - 20} />
        </clipPath>
      </defs>
      <g mask="url(#stamp-perf)">
        <rect x={0} y={0} width={W} height={H} fill="#fffdf7" />
        <image href={clayAsset('l2-stamp')} x={10} y={10} width={W - 20} height={H - 20} preserveAspectRatio="xMidYMid slice" clipPath="url(#stamp-art)" />
      </g>
      <g fontFamily="Fredoka, Nunito, sans-serif" fontWeight={700} fill="#fff" style={{ paintOrder: 'stroke' }} stroke="rgba(20,30,60,0.55)" strokeWidth={3}>
        <text x={17} y={34} fontSize={21} letterSpacing={2}>
          NORGE
        </text>
        <text x={W - 16} y={H - 18} fontSize={26} textAnchor="end">
          25
        </text>
      </g>
    </svg>
  )
}

/** Round postmark: the town has rubbed off, the postcode and date are clear. */
function Postmark() {
  return (
    <svg viewBox="0 0 200 200" className="w-[130px] sm:w-[148px]" aria-label={`Postmark ${POSTCODE}`}>
      <defs>
        <path id="pm-ring" d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
      </defs>
      <g fill="none" stroke="#2c3a66" opacity="0.82">
        <circle cx="100" cy="100" r="88" strokeWidth="4" />
        <circle cx="100" cy="100" r="54" strokeWidth="3" />
      </g>
      {/* the town name, worn almost away */}
      <text fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="19" letterSpacing="4" fill="#2c3a66" opacity="0.16" style={{ filter: 'blur(1.6px)' }}>
        <textPath href="#pm-ring" startOffset="4%">
          N · · Å · · · · N D · S V · · B · R D
        </textPath>
      </text>
      <text x="100" y="104" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="38" fill="#2c3a66" opacity="0.9">
        {POSTCODE}
      </text>
      <text x="100" y="130" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="15" fill="#2c3a66" opacity="0.75">
        21.12 · NORGE
      </text>
    </svg>
  )
}

/** The envelope: addressed to Santa, but with no address at all. */
export function AddresslessLetter() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] rounded-2xl bg-gradient-to-br from-[#fbf3e3] to-[#f1e3c9] p-5 shadow-[inset_0_2px_0_rgba(255,255,255,0.8),inset_0_-5px_0_#e2c49c,0_14px_34px_-12px_rgba(60,35,15,0.5)] sm:p-6">
      {/* envelope flap lines */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0 L50 34 L100 0" fill="none" stroke="#d9c3a0" strokeWidth="0.5" />
      </svg>
      <div className="relative flex items-start justify-between gap-3">
        <div className="pt-24 font-hand text-3xl text-[#4a2e1c] sm:pt-28 sm:text-4xl" style={{ fontFamily: 'Caveat, cursive' }}>
          To: Santa Claus
          <div className="mt-2 w-48 border-b-2 border-dashed border-[#c9b08a] sm:w-56" />
          <div className="mt-6 w-48 border-b-2 border-dashed border-[#c9b08a] sm:w-56" />
        </div>
        <div className="relative shrink-0">
          <Stamp />
          <div className="pointer-events-none absolute top-[38%] -left-[62%] rotate-[-14deg]">
            <Postmark />
          </div>
        </div>
      </div>
    </div>
  )
}

export function StampPuzzle({ onSolved, solved = false }: { onSolved: () => void; solved?: boolean }) {
  const [found, setFound] = useState(solved)
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
        <AddresslessLetter />
      </motion.div>
      {found ? (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-2xl bg-evergreen p-4 text-center text-white shadow-lg">
          <div className="text-xs font-bold tracking-[0.25em] text-white/80 uppercase">Posted from</div>
          <div className="font-display text-2xl font-bold tracking-wide">NY-ÅLESUND, SVALBARD</div>
          <div className="text-sm text-white/85">Home of an Arctic research laboratory</div>
        </motion.div>
      ) : (
        <AnswerForm
          label="Where was this letter posted from?"
          placeholder="Name the place"
          check={isLetterOrigin}
          onCorrect={() => {
            setFound(true)
            setTimeout(onSolved, 2400)
          }}
          wrongText="The stamp says otherwise."
          successText="Found it!"
        />
      )}
    </div>
  )
}
