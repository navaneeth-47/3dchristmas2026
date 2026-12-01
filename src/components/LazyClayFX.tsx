import { lazy, Suspense, type ComponentProps } from 'react'
import type { ClayFX as ClayFXImpl } from './ClayFX'

const load = () => import('./ClayFX')
const Impl = lazy(() => load().then((m) => ({ default: m.ClayFX })))

/** Fetches three.js and the effects ahead of time (e.g. while the title screen is showing). */
export const preloadClayFX = () => void load()

/**
 * The animated lights, snow and radar, loaded on demand: three.js is large, so the room and its
 * clickable objects show straight away and the small effects join a moment later.
 */
export function ClayFX(props: ComponentProps<typeof ClayFXImpl>) {
  return (
    <Suspense fallback={null}>
      <Impl {...props} />
    </Suspense>
  )
}
