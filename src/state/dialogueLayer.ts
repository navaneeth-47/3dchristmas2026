import { useSyncExternalStore } from 'react'

// Tracks which dialogue is on screen so the hint button and the story dialogue never fight.
// `story` counts mounted story dialogues; `hint` is true while the hint dialogue is open.
let state = { story: 0, hint: false }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const dialogueLayer = {
  storyMounted() {
    state = { ...state, story: state.story + 1 }
    emit()
    return () => {
      state = { ...state, story: state.story - 1 }
      emit()
    }
  },
  setHint(hint: boolean) {
    state = { ...state, hint }
    emit()
  },
  get: () => state,
}

export function useDialogueLayer() {
  return useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, dialogueLayer.get)
}
