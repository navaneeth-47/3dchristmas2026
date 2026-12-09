import { motion } from 'framer-motion'
import { useState } from 'react'
import { AnswerForm, normalize } from '../../components/PuzzleContainer'
import { isLabPlace } from '../CoordinatePuzzle'

// Flow 3, Level 2: a letter for Santa written in Norwegian. The player translates it on their own
// (with any translator) and finds the one place the writer asks Santa to come to: Ny-Ålesund.
// The answer is the place alone: a long paste (the letter itself, or its whole translation) or an answer
// naming one of the letter’s warnings too doesn’t count, so the letter can’t just be copied in.
const MAX_ANSWER = 40
// (normalize drops the ø, so Tromsø becomes "troms")
const DECOYS = ['oslo', 'troms']
export function isLetterPlace(v: string) {
  if (v.trim().length > MAX_ANSWER) return false
  const n = normalize(v)
  return isLabPlace(v) && !DECOYS.some((d) => n.includes(d))
}

const LETTER = [
  'Kjære Julenissen,',
  'Jeg håper dette brevet finner deg frisk. Det har skjedd mye siden sist. Leker forsvinner fra verkstedet, og jeg tør ikke skrive mer enn nødvendig.',
  'Ikke kom til Oslo, der er det ingenting å finne. Ikke dra til Tromsø heller, de følger med på alle flyene. Kom til Ny-Ålesund. Jeg venter ved den gamle fortøyningsmasten for luftskipet.',
  'Ta med varme klær, for isbjørnene er ute og det er kaldt. Si ikke et ord til noen.',
  'Din venn,',
  'Nicholas',
]

export function NorwegianLetterPaper() {
  return (
    <div
      className="paper-texture mx-auto w-full max-w-[600px] rounded-2xl p-6 text-[#3a2a1a] shadow-[0_14px_34px_-12px_rgba(60,35,15,0.5)] sm:p-8"
      style={{ fontFamily: 'var(--font-type)', userSelect: 'text' }}
      lang="no"
    >
      {LETTER.map((p, i) => (
        <p key={i} className={`${i === 0 || i >= 4 ? 'font-bold' : ''} ${i === 5 ? 'mt-1' : 'mt-3 first:mt-0'} text-[0.98rem] leading-relaxed`}>
          {p.split('Ny-Ålesund').flatMap((part, k, arr) =>
            k < arr.length - 1 ? [part, <span key={k} className="whitespace-nowrap">Ny-Ålesund</span>] : [part],
          )}
        </p>
      ))}
    </div>
  )
}

export function NorwegianLetter({ onSolved, solved = false }: { onSolved: () => void; solved?: boolean }) {
  const [found, setFound] = useState(solved)
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
        <NorwegianLetterPaper />
      </motion.div>
      {found ? (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-2xl bg-evergreen p-4 text-center text-white shadow-lg">
          <div className="text-xs font-bold tracking-[0.25em] text-white/80 uppercase">Come to</div>
          <div className="font-display text-2xl font-bold tracking-wide">NY-ÅLESUND, SVALBARD</div>
          <div className="text-sm text-white/85">Home of an Arctic research laboratory</div>
        </motion.div>
      ) : (
        <AnswerForm
          label="Where does the letter ask Santa to come?"
          placeholder="Type the place"
          check={isLetterPlace}
          onCorrect={() => {
            setFound(true)
            setTimeout(onSolved, 2400)
          }}
          wrongText="That isn’t the place the letter asks for."
          successText="Found it!"
        />
      )}
    </div>
  )
}
