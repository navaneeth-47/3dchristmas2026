import { motion } from 'framer-motion'
import { clayAsset } from '../../components/clayAsset'
import { AnswerForm, normalize } from '../../components/PuzzleContainer'

// Flow 3, Level 5: Nicholas's old typewriter has four broken keys (F, C, Y, R), so his last message is
// full of gaps. Reading the gaps against the missing keys gives "TOY FACTORY".
const MISSING = ['F', 'C', 'Y', 'R']

export function isFactory(v: string) {
  return normalize(v).includes('toyfactory')
}

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
// each word stays whole on its line, so a gap-filled word never splits across two lines
const LINES = [["I'M", 'LEAVING', 'FOR', 'THE'], ['TOY', 'FACTORY'], ['TO', 'INVESTIGATE']]

/** A key that has snapped off: a chipped, tilted cap on a bent stem, with no readable letter. */
function BrokenKey() {
  return (
    <span className="relative block h-full w-full" role="img" aria-label="broken key">
      {/* the snapped stem */}
      <span className="absolute bottom-[8%] left-1/2 h-[34%] w-[26%] -translate-x-1/2 rounded-sm bg-gradient-to-b from-[#d9dcdc] to-[#7e8688] shadow-[0_0.3cqw_0.6cqw_rgba(0,0,0,0.5)]" />
      {/* the dark hole it left */}
      <span className="absolute inset-[6%] rounded-full bg-[#10272b] shadow-[inset_0_0.5cqw_0.8cqw_rgba(0,0,0,0.8)]" />
      {/* the cracked cap, lying crooked */}
      <span
        className="absolute inset-[4%] -translate-x-[8%] -translate-y-[16%] rotate-[-17deg] bg-gradient-to-b from-[#e9e6d2] to-[#b9b6a3] shadow-[0_0.4cqw_0.7cqw_rgba(0,0,0,0.55)]"
        style={{ clipPath: 'polygon(6% 24%, 30% 6%, 52% 18%, 74% 4%, 96% 28%, 90% 62%, 70% 56%, 60% 92%, 36% 78%, 14% 94%, 2% 60%)' }}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d="M52 18 L46 40 L58 52 L50 78" fill="none" stroke="#4b4a3f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </span>
  )
}

function Key({ letter }: { letter: string }) {
  return (
    <span
      className="grid h-full w-full place-items-center rounded-full font-type font-bold text-[#27373a]"
      style={{
        fontSize: '2.7cqw',
        background: 'radial-gradient(circle at 35% 28%, #fffdf2, #e6e2cd 70%)',
        boxShadow: '0 0 0 0.5cqw #c4cacc, 0 0.9cqw 0 0.2cqw #8b9488, 0 1.4cqw 1.6cqw rgba(0,0,0,0.4)',
      }}
    >
      {letter}
    </span>
  )
}

/** The typed page: a broken key can't print, so its letter shows as an underscore. */
function PageText({ solved }: { solved: boolean }) {
  return (
    <div className="flex flex-col items-center gap-[1.4cqw] font-type text-[#2d2d2d]" style={{ fontSize: '3.2cqw', letterSpacing: '0.1em' }}>
      {LINES.map((words, i) => (
        <div key={i} className="flex gap-[1.9ch] whitespace-nowrap">
          {words.map((w, j) => (
            <span key={j} className="inline-flex whitespace-nowrap">
              {w.split('').map((c, k) =>
                MISSING.includes(c) ? (
                  solved ? (
                    <span key={k} className="font-bold text-evergreen">
                      {c}
                    </span>
                  ) : (
                    <span key={k} className="mx-[0.07em]" aria-label="missing letter">
                      _
                    </span>
                  )
                ) : (
                  <span key={k}>{c}</span>
                ),
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/** The typewriter: the clay body with paper fed through the roller and my own keys on the key bed. */
function Machine({ solved }: { solved: boolean }) {
  const STEP = 7.4
  const KEY = 6.4
  return (
    <div className="mx-auto w-full max-w-[600px]" style={{ containerType: 'inline-size' }}>
      {/* the paper, tucked behind the roller */}
      <div
        className="relative z-0 mx-auto w-[58%] rounded-t-md bg-[#fffaf0] px-[3cqw] pt-[4cqw] pb-[3cqw] shadow-[0_-4px_14px_-6px_rgba(50,40,20,0.45),inset_0_-14px_14px_-12px_rgba(120,100,60,0.3)]"
        style={{ marginBottom: '-11cqw' }}
      >
        <PageText solved={solved} />
        <div className="h-[8cqw]" aria-hidden />
      </div>
      <div className="relative z-10">
        <img src={clayAsset('f3-typewriter-body')} alt="" className="block w-full drop-shadow-[0_18px_18px_rgba(0,0,0,0.45)]" />
        {ROWS.map((row, r) =>
          row.split('').map((k, i) => {
            const left = 50 + (i - (row.length - 1) / 2) * STEP
            const top = 57 + r * 9
            return (
              <span
                key={k}
                className="absolute"
                style={{ left: `${left - KEY / 2}%`, top: `${top - 4}%`, width: `${KEY}%`, aspectRatio: '1' }}
              >
                {MISSING.includes(k) ? <BrokenKey /> : <Key letter={k} />}
              </span>
            )
          }),
        )}
        {/* space bar */}
        <span
          className="absolute rounded-full"
          style={{
            left: '17%',
            top: '85.4%',
            width: '66%',
            height: '4.2%',
            background: 'linear-gradient(#fffdf2, #e2dec8)',
            boxShadow: '0 0 0 0.4cqw #c4cacc, 0 0.6cqw 1cqw rgba(0,0,0,0.4)',
          }}
          aria-hidden
        />
      </div>
    </div>
  )
}

/** Kept for any caller that wants only the typed page. */
export function TypedPage({ solved = false }: { solved?: boolean }) {
  return <Machine solved={solved} />
}

export function TypewriterPuzzle({ onSolved, solved = false }: { onSolved: () => void; solved?: boolean }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <Machine solved={solved} />
      </motion.div>
      {solved ? (
        <div className="rounded-2xl bg-evergreen p-4 text-center font-display text-xl font-bold text-white">TOY FACTORY</div>
      ) : (
        <AnswerForm
          label="Where is Nicholas going?"
          placeholder="Fill in the gaps"
          check={isFactory}
          onCorrect={() => setTimeout(onSolved, 900)}
          wrongText="That doesn't fit the gaps."
          successText="That's where he went!"
        />
      )}
    </div>
  )
}
