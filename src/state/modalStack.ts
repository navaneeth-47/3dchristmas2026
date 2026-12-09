// The open popups, newest last. Only the top one answers keys (Esc closes just that one), and story
// dialogue behind a popup ignores Enter and Space.
const stack: symbol[] = []

export const modalStack = {
  /** Registers an open popup; the returned function removes it again. */
  push(id: symbol) {
    stack.push(id)
    return () => {
      const i = stack.indexOf(id)
      if (i >= 0) stack.splice(i, 1)
    }
  },
  isTop: (id: symbol) => stack[stack.length - 1] === id,
  anyOpen: () => stack.length > 0,
}
