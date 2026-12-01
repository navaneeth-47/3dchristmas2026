import { useEffect } from 'react'

const COLORS = ['#E23B3B', '#FFFFFF', '#F9C846', '#E23B3B', '#FFFFFF', '#F9C846']

/**
 * Pops a small red, white and gold burst wherever the player clicks. Plain DOM nodes (no React
 * re-render), removed after the animation. Skipped for people who prefer reduced motion.
 */
export function ClickSparkles() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      const burst = document.createElement('div')
      burst.className = 'click-burst'
      burst.style.left = `${e.clientX}px`
      burst.style.top = `${e.clientY}px`
      const turn = Math.random() * 60
      COLORS.forEach((c, i) => {
        const dot = document.createElement('span')
        dot.style.background = c
        dot.style.setProperty('--a', `${turn + i * 60}deg`)
        if (c === '#FFFFFF') dot.style.boxShadow = '0 0 0 1px rgb(58 20 20 / 0.35)'
        burst.appendChild(dot)
      })
      document.body.appendChild(burst)
      window.setTimeout(() => burst.remove(), 650)
    }
    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])
  return null
}
