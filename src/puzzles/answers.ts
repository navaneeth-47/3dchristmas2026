import { normalize } from '../components/PuzzleContainer'

// Answer checks shared by the flows that ask the same question, so every flow accepts the same phrasings.

/** Level 3's message (Morse in flow 1, the radio in flow 2): MEET BY LAKE, with or without "me" and "the". */
export function isMeetByLake(v: string) {
  return ['meetbylake', 'meetbythelake', 'meetmebylake', 'meetmebythelake'].includes(normalize(v))
}

/** Level 5's message (the cipher in flow 1, the typewriter in flow 3): TOY FACTORY, in any longer phrase. */
export function isToyFactory(v: string) {
  return normalize(v).includes('toyfactory')
}

// Little words a player may add around the place ("to the frozen lake", "he went to the lake").
const FILLER = new Set(['the', 'to', 'at', 'a', 'he', 'went', 'is', 'go', 'goes', 'going', 'gone', 'headed', 'heading'])

/** Level 3 flow 3: the destination on the map is the Frozen Lake, or the monitoring station labelled beside it. */
export function isLakeDestination(v: string) {
  const words = v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !FILLER.has(w))
  return [
    'lake',
    'frozenlake',
    'monitoringstation',
    'lakemonitoringstation',
    'frozenlakemonitoringstation',
    'lakestation',
    'frozenlakestation',
  ].includes(words.join(''))
}
