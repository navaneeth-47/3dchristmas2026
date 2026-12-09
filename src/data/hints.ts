import type { Line } from '../components/DialogueBox'

// Pip’s help for each stage, shown by the hint button. Hints are gentle nudges: they never name
// the clue’s exact spot, the method step by step, or an answer.
// Keyed by level, then by the level’s saved phase; `default` covers any phase not listed.
// A phase mapped to null has no hint (the story is playing out on its own).
type StageHints = { default: Line[] } & Record<string, Line[] | null>

const solved: Line[] = [{ who: 'pip', text: 'We’ve learned all we can here. Onward!', mood: 'excited', pose: 'cheer' }]

export const HINTS: Record<number, StageHints> = {
  1: {
    default: [
      { who: 'pip', text: 'Santa always keeps his travel plans close at hand.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Some things only make sense once they’re in one piece.', mood: 'thinking' },
    ],
    done: solved,
  },
  2: {
    default: [
      { who: 'pip', text: 'Santa never came to collect what was waiting for him.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Those numbers look like they belong on a map.', mood: 'thinking' },
    ],
    done: solved,
  },
  3: {
    default: [
      { who: 'pip', text: 'That signal keeps repeating. Someone wants to be heard.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Long and short… I’ve seen old sailors talk in Morse code.', mood: 'thinking' },
    ],
    done: solved,
  },
  4: {
    default: [
      { who: 'pip', text: 'People keep reminders of home where they work.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Maybe we can find where he’s from. Look at the background of the photo.', mood: 'thinking' },
    ],
    done: solved,
  },
  5: {
    default: [
      { who: 'pip', text: 'Nicholas wanted only the right person to read this.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'It’s a Caesar cipher: each letter was moved three steps along the alphabet.', mood: 'thinking' },
      { who: 'pip', text: 'Move every letter three steps back to read it. D becomes A.', mood: 'determined' },
    ],
    done: solved,
  },
  6: {
    default: [
      { who: 'pip', text: 'Cameras remember what people forget.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'A story only makes sense when it’s told in order.', mood: 'thinking' },
    ],
    done: solved,
  },
  7: {
    default: [
      { who: 'pip', text: 'Every truck carries its name somewhere.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Details like that could be looked up.', mood: 'thinking' },
    ],
    done: solved,
  },
  8: {
    default: [
      {
        who: 'pip',
        text: 'People often pick a number they’ll never forget. I always use my birthday for passwords!',
        mood: 'thinking',
        pose: 'think',
      },
      { who: 'pip', text: 'The smallest things in a room can hold big secrets.', mood: 'thinking' },
    ],
    unlocked: [{ who: 'pip', text: 'The way is open…', mood: 'excited' }],
    lockdown: [{ who: 'pip', text: 'This place must have a way to keep people in.', mood: 'determined', pose: 'think' }],
    freeing: [{ who: 'pip', text: 'Click the ropes to untie Santa and Nicholas!', mood: 'determined', pose: 'point' }],
    rescue: null,
    caught: null,
  },
}

// 3D version: Level 6 crosses the factory to the security room and sorts the footage there;
// Level 7 looks the truck up in the same room.
const footageHints: Line[] = [
  { who: 'pip', text: 'The recordings are all jumbled up on the computer.', mood: 'thinking', pose: 'think' },
  { who: 'pip', text: 'A story only makes sense when it’s told in order.', mood: 'thinking' },
]
const CLAY_HINTS: Record<number, StageHints> = {
  6: {
    default: [
      { who: 'pip', text: 'Someone has been here recently. Look around.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'That computer is hooked up to the security camera.', mood: 'thinking' },
    ],
    room: footageHints,
    footage: footageHints,
    done: solved,
  },
  7: {
    default: [
      { who: 'pip', text: 'The big screen shows the truck now. Every truck carries its name somewhere.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Details like that could be looked up on the computer.', mood: 'thinking' },
    ],
    done: solved,
  },
}

// Alternate puzzles (Flow 2).
const ALT_HINTS: Record<number, StageHints> = {
  1: {
    default: [
      { who: 'pip', text: 'Santa always keeps his travel plans close at hand.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'The tag got smudged, but some of it survived. Maybe something on the wall can fill in the rest.', mood: 'thinking' },
      { who: 'pip', text: 'More than one train fits the code. Check the departure time too.', mood: 'determined' },
    ],
    done: solved,
  },
  2: {
    default: [
      { who: 'pip', text: 'No address… but a stamp and a postmark show where a letter was posted.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Try Google Lens on the stamp, or search the number on the postmark.', mood: 'thinking' },
      { who: 'pip', text: 'That number looks like a postcode. Search it with the country on the stamp.', mood: 'determined' },
    ],
    done: solved,
  },
  3: {
    default: [
      { who: 'pip', text: 'The radio caught a message, but it came through in pieces. Listen to each one.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Three words. Which order sounds like a place to meet?', mood: 'thinking' },
      { who: 'pip', text: 'Once the message plays clearly, type exactly what the voice says.', mood: 'determined' },
    ],
    done: solved,
  },
  5: {
    default: [
      { who: 'pip', text: 'Nicholas wanted only the right person to read this.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'One word fits all three gaps in each row.', mood: 'thinking' },
      { who: 'pip', text: 'Row 1 looks like something that rhymes with “soy”, and row 2 is where things get made.', mood: 'determined' },
    ],
    done: solved,
  },
}

// Flow 3 puzzles.
const ALT3_HINTS: Record<number, StageHints> = {
  1: {
    default: [
      { who: 'pip', text: 'The laptop is locked. Maybe Santa left himself a reminder somewhere close.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'A sticky note on the laptop. Read it carefully.', mood: 'thinking' },
      { who: 'pip', text: 'Who guided the sleigh when it was too foggy to see? Search for it if you need to.', mood: 'determined' },
    ],
    done: solved,
  },
  2: {
    default: [
      { who: 'pip', text: 'What is that language? We should translate it.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Copy the letter into a translator, then read it slowly. Some places are warnings.', mood: 'thinking' },
      { who: 'pip', text: 'Only one place in the letter is where Nicholas is asking Santa to come.', mood: 'determined' },
    ],
    done: solved,
  },
  3: {
    default: [
      { who: 'pip', text: "The computer is still on. Let’s see what he was doing.", mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'He had three tabs open. Look through each one.', mood: 'thinking' },
      { who: 'pip', text: 'The map shows where he was heading. Type that place.', mood: 'determined' },
    ],
    done: solved,
  },
  5: {
    default: [
      { who: 'pip', text: 'Elina said he was typing something before he left.', mood: 'thinking', pose: 'think' },
      { who: 'pip', text: 'Some of the letters on the typewriter are broken. Look at which keys are gone.', mood: 'thinking' },
      { who: 'pip', text: 'Match the broken keys to the gaps on the paper, and the sentence will make sense.', mood: 'determined' },
    ],
    done: solved,
  },
}

export function hintFor(level: number, phase: string | undefined, alt = false, alt3 = false): Line[] | null {
  const stage = (alt3 && ALT3_HINTS[level]) || (alt && ALT_HINTS[level]) || CLAY_HINTS[level] || HINTS[level]
  if (!stage) return null
  if (phase && phase in stage) return stage[phase]
  return stage.default
}
