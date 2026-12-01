import { usePuzzleEvent } from '../state/celebrate'

const COLORS = ['#E23B3B', '#F9C846', '#2E9E6A', '#FFFFFF', '#8BCDF2']

/**
 * A quick burst of confetti and snowflakes over everything when a puzzle is solved.
 * Plain DOM nodes with CSS animations, removed afterwards. Skipped for reduced motion.
 */
export function Celebration() {
  usePuzzleEvent('solved', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const layer = document.createElement('div')
    layer.className = 'celebration'
    for (let i = 0; i < 46; i++) {
      const snow = i % 4 === 0
      const p = document.createElement('span')
      p.className = snow ? 'confetti confetti-snow' : 'confetti'
      const size = snow ? 6 + Math.random() * 6 : 7 + Math.random() * 6
      p.style.left = `${15 + Math.random() * 70}vw`
      p.style.width = `${size}px`
      p.style.height = `${snow ? size : size * 0.45}px`
      if (!snow) p.style.background = COLORS[i % COLORS.length]
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 30}vw`)
      p.style.setProperty('--fall', `${70 + Math.random() * 35}vh`)
      p.style.setProperty('--spin', `${(Math.random() - 0.5) * 1080}deg`)
      p.style.animationDuration = `${1.3 + Math.random() * 0.9}s`
      p.style.animationDelay = `${Math.random() * 0.25}s`
      layer.appendChild(p)
    }
    document.body.appendChild(layer)
    window.setTimeout(() => layer.remove(), 2700)
  })
  return null
}
