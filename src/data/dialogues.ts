import type { Line } from '../components/DialogueBox'

// Every line is short and plain. Pip never gives away a puzzle answer.
export const D = {
  title: [{ who: 'pip', text: 'Santa is missing! We need to find him before Christmas!', mood: 'worried' }],

  l1Intro: [
    { who: 'pip', text: "Santa has gone missing, and it's Christmas tomorrow!", mood: 'worried', pose: 'wave' },
    {
      who: 'pip',
      text: "We've got to save him before then. Let's search his workbench. Maybe we'll find something.",
      mood: 'determined',
      pose: 'hips',
    },
  ],
  l1Done: [
    { who: 'pip', text: 'Rovaniemi! Santa always visits the post office there before Christmas.', mood: 'excited', pose: 'cheer' },
    { who: 'pip', text: "Maybe someone there has seen him. Let's go!", mood: 'determined', pose: 'point' },
  ],

  l2Intro: [
    { who: 'pip', text: "We're looking for Santa. Have you seen him?", mood: 'worried', pose: 'wave' },
    { who: 'postmaster', text: 'Santa had a parcel waiting for him, but he never collected it.', mood: 'worried' },
    { who: 'pip', text: 'Can we take a look?', mood: 'happy', pose: 'point' },
  ],
  l2Done: [{ who: 'pip', text: "A research laboratory? Let's check it out.", mood: 'thinking', pose: 'think' }],

  // Alternate puzzles (Flow 2)
  l2AltIntro: [
    { who: 'pip', text: "We're looking for Santa. Have you seen him?", mood: 'worried', pose: 'wave' },
    { who: 'postmaster', text: 'Not today. But our postman has a letter for him.', mood: 'neutral' },
    { who: 'postman', text: "It's for Santa, but there's no address on it. Only a stamp!", mood: 'worried' },
    { who: 'pip', text: 'Can we take a look?', mood: 'happy', pose: 'point' },
  ],
  l2AltDone: [
    { who: 'pip', text: "Ny-Ålesund, way up in Svalbard! There's an Arctic research laboratory there.", mood: 'excited', pose: 'cheer' },
    { who: 'pip', text: "Let's check it out.", mood: 'determined', pose: 'point' },
  ],
  l3AltSignal: [{ who: 'pip', text: 'Wait. Is that the radio crackling?', mood: 'surprised', pose: 'point' }],

  // Flow 3 puzzles
  l2Alt3Intro: [
    { who: 'pip', text: "We're looking for Santa. Have you seen him?", mood: 'worried', pose: 'wave' },
    { who: 'postmaster', text: 'Not today. But our postman has a letter for him.', mood: 'neutral' },
    { who: 'postman', text: "It's for Santa, but I can't read a word of it!", mood: 'worried' },
    { who: 'pip', text: 'Can we take a look?', mood: 'happy', pose: 'point' },
  ],
  l2Alt3Look: [{ who: 'pip', text: 'What is that language? We should translate it.', mood: 'thinking', pose: 'think' }],
  l3Alt3Signal: [{ who: 'pip', text: "Look, the computer is still on. Let's see what he was doing.", mood: 'surprised', pose: 'point' }],
  l3Alt3Done: [{ who: 'pip', text: "I guess he went there. There's a monitoring station near the lake. Let's go!", mood: 'excited', pose: 'point' }],
  l5Alt3Intro: [
    { who: 'pip', text: 'We found this photograph at the research station.', mood: 'neutral' },
    { who: 'elina', text: "That's my husband, Nicholas. He's missing too.", mood: 'worried' },
    { who: 'elina', text: 'He was typing something on the old typewriter before he left.', mood: 'neutral' },
  ],
  l4Board: [
    { who: 'pip', text: 'Toys disappearing. Someone stole them?', mood: 'surprised', pose: 'point' },
    { who: 'pip', text: 'Nicholas was trying to work something out. Santa was following his messages.', mood: 'thinking', pose: 'think' },
  ],

  l3Intro: [{ who: 'pip', text: "There's nobody here.", mood: 'worried' }],
  l3Signal: [{ who: 'pip', text: "Wait. What's that signal?", mood: 'surprised', pose: 'point' }],
  l3Done: [{ who: 'pip', text: "Meet by lake? There's a monitoring station near the lake. Let's go!", mood: 'excited', pose: 'point' }],

  l4Photo: [
    { who: 'pip', text: 'Look, a family photo. This must be one of the researchers.', mood: 'surprised', pose: 'point' },
    { who: 'pip', text: 'I wonder what place that is in the background. Maybe his family lives there.', mood: 'thinking', pose: 'think' },
  ],
  l4Done: [{ who: 'pip', text: 'Santa Claus Village! Maybe we can find his family there.', mood: 'excited', pose: 'cheer' }],

  l5Intro: [
    { who: 'pip', text: 'We found this photograph at the research station.', mood: 'neutral' },
    { who: 'elina', text: "That's my husband, Nicholas. He's missing too.", mood: 'worried' },
    { who: 'elina', text: 'He left me a note to open if he disappeared.', mood: 'neutral' },
  ],
  l5Done: [{ who: 'pip', text: "A toy factory? Let's investigate.", mood: 'determined', pose: 'hips' }],

  l6Intro: [
    { who: 'pip', text: "Someone's been using this factory.", mood: 'thinking', pose: 'think' },
    { who: 'pip', text: "Look, there's a security camera.", mood: 'surprised', pose: 'point' },
  ],
  l6Done: [
    { who: 'pip', text: 'Santa and Nicholas sneaked into that truck!', mood: 'surprised' },
    { who: 'pip', text: 'I wonder what they were investigating.', mood: 'thinking', pose: 'think' },
    { who: 'pip', text: 'We need to find out where it went.', mood: 'determined', pose: 'hips' },
  ],

  // 3D version: after the footage, Pip points at the wall screen, which now shows the truck.
  l7ClayReveal: [
    { who: 'pip', text: 'Santa and Nicholas sneaked into that truck!', mood: 'surprised' },
    { who: 'pip', text: 'I wonder what they were investigating.', mood: 'thinking', pose: 'think' },
    { who: 'pip', text: 'We need to find out where the truck went. The big screen is showing it now!', mood: 'determined', pose: 'point' },
  ],

  // 3D version: the footage puzzle moves to the security room, so the factory ends at the camera.
  l6ClayDone: [
    { who: 'pip', text: 'This camera records everything that happens here.', mood: 'thinking', pose: 'think' },
    { who: 'pip', text: 'The recordings must be kept in the security room. Let’s find it!', mood: 'determined', pose: 'point' },
  ],
  l7ClayIntro: [
    { who: 'pip', text: 'The security room! All the camera recordings end up here.', mood: 'excited', pose: 'point' },
    { who: 'pip', text: 'Let’s check the computer and see what the cameras saw.', mood: 'determined', pose: 'hips' },
  ],
  l7Intro: [{ who: 'pip', text: "Maybe the truck's details can help us track it.", mood: 'thinking', pose: 'think' }],
  l7Done: [
    { who: 'pip', text: 'The truck went to this warehouse!', mood: 'excited', pose: 'point' },
    { who: 'pip', text: "Let's go. Santa might be there.", mood: 'determined', pose: 'hips' },
  ],

  l8Freeing: [
    { who: 'pip', text: 'Santa! Nicholas! You’re tied up!', mood: 'worried' },
    { who: 'pip', text: 'Hold still, I’ll untie the ropes!', mood: 'determined', pose: 'point' },
  ],
  l8Intro: [{ who: 'pip', text: 'Santa might be inside! We need to get this door open.', mood: 'determined', pose: 'point' }],
  // 3D version: no lockdown, the police Pip called arrive and arrest the thieves.
  l8ClayRescue: [
    { who: 'santa', text: 'You found us!', mood: 'excited' },
    { who: 'santa', text: 'The thieves stole the Christmas presents. We tried to stop them, but they caught us.', mood: 'worried' },
    { who: 'pip', text: 'Don’t worry, Santa. I called the police on the way. Here they come!', mood: 'excited', pose: 'point' },
  ],
  l8Rescue: [
    { who: 'santa', text: 'You found us!', mood: 'excited' },
    { who: 'santa', text: 'The thieves stole the Christmas presents. We tried to stop them, but they caught us.', mood: 'worried' },
  ],

  end1: [
    { who: 'santa', text: 'You found me, rescued my friend, and caught the thieves.', mood: 'happy' },
    { who: 'santa', text: "You've saved me and Christmas!", mood: 'excited' },
  ],
  end2: [{ who: 'pip', text: "We couldn't have done it without you, Detective!", mood: 'excited', pose: 'cheer' }],
  end3: [{ who: 'santa', text: 'The children are waiting! Merry Christmas!', mood: 'excited' }],
} satisfies Record<string, Line[]>
