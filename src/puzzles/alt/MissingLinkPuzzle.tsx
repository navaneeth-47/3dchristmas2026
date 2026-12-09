import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { playSfx } from '../../audio/sound'
import { FeedbackLine, normalize } from '../../components/PuzzleContainer'
import { celebrate, fumble } from '../../state/celebrate'
import { usePuzzleState } from '../../state/progress'

// Alternate Level 5: Nicholas’s note is a "missing link" word puzzle. One word fits every gap in a
// row; the two words together name the place: TOY FACTORY.
const ROWS = [
  { words: ['BOX', 'SOLDIER', 'STORE'], ok: (v: string) => ['toy', 'toys'].includes(normalize(v)) },
  { words: ['FLOOR', 'WORKER', 'OUTLET'], ok: (v: string) => ['factory', 'factories'].includes(normalize(v)) },
]

export function MissingLinkNote({ solved = false }: { solved?: boolean }) {
  return (
    <motion.div
      initial={{ rotateX: 88, opacity: 0.4 }}
      animate={{ rotateX: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.2, 0.8, 0.3, 1] }}
      style={{ transformOrigin: 'top center', transformPerspective: 900 }}
      className="paper-texture relative mx-auto max-w-lg rounded-md px-6 py-5 text-center shadow-[0_10px_30px_rgba(36,53,75,0.25)] sm:px-8"
    >
      <p className="font-hand text-2xl leading-snug text-[#5B3A22]">“One word fits every gap in a row. Put the two together and you’ll know where to find me.”</p>
      <div className="mt-4 space-y-3">
        {ROWS.map((r, i) => (
          <p key={i} className={`font-type tracking-wide text-navy ${solved ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'}`}>
            {r.words.map((w, j) => (
              <span key={w}>
                {j > 0 && <span className="mx-2 text-navy/35">·</span>}
                <span className="inline-block min-w-[3.2rem] border-b-2 border-navy/40 align-baseline text-evergreen">
                  {solved ? (i === 0 ? 'TOY' : 'FACTORY') : ' '}
                </span>{' '}
                {w}
              </span>
            ))}
          </p>
        ))}
      </div>
      {solved && (
        <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 font-hand text-4xl font-bold text-evergreen">
          TOY FACTORY
        </motion.p>
      )}
      <p className="mt-3 text-right font-hand text-xl text-[#5B3A22]">— N.</p>
    </motion.div>
  )
}

export function MissingLinkPuzzle({ onSolved }: { onSolved: () => void }) {
  // saved, so going back to hunt for eggs (or a refresh) keeps what was typed
  const [values, setValues] = usePuzzleState<string[]>('alt-link-words', ['', ''])
  const [right, setRight] = useState([false, false])
  const [state, setState] = useState<'idle' | 'error' | 'success'>('idle')
  const [shake, setShake] = useState(0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (state === 'success') return
    const now = ROWS.map((r, i) => r.ok(values[i]))
    setRight(now)
    if (now.every(Boolean)) {
      setState('success')
      celebrate()
      setTimeout(onSolved, 2400)
    } else {
      setState('error')
      setShake((k) => k + 1)
      playSfx('error')
      fumble()
    }
  }

  return (
    <div className="space-y-5">
      <MissingLinkNote solved={state === 'success'} />
      {state !== 'success' && (
        <form onSubmit={submit} className="mx-auto max-w-lg">
          <div key={shake} className={`grid gap-2 sm:grid-cols-[1fr_1fr_auto] ${state === 'error' ? 'shake' : ''}`}>
            {ROWS.map((r, i) => (
              <label key={i} className="block">
                <span className="mb-1 block font-display text-sm font-semibold tracking-wide text-navy/70 uppercase">Row {i + 1} word</span>
                <input
                  className={`field uppercase ${right[i] ? '!border-evergreen' : ''}`}
                  value={values[i]}
                  onChange={(e) => {
                    const v = [...values]
                    v[i] = e.target.value
                    setValues(v)
                    if (state === 'error') setState('idle')
                  }}
                  placeholder={`___ ${r.words[0]}`}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
              </label>
            ))}
            <button type="submit" className="btn btn-red self-end" disabled={!values[0].trim() || !values[1].trim()}>
              Check
            </button>
          </div>
          <FeedbackLine kind={state === 'error' ? 'error' : null}>
            {right[0] !== right[1] ? `Row ${right[0] ? 2 : 1} isn’t right yet.` : 'Those words don’t fit the gaps.'}
          </FeedbackLine>
        </form>
      )}
    </div>
  )
}
