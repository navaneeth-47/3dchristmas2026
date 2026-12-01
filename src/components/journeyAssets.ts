import type { LevelMeta } from '../data/levels'
import { clayAsset } from './clayAsset'

export type Arrival = NonNullable<LevelMeta['arrival']>

/** Which clay panorama each journey uses. */
export const PANO: Record<Arrival['palette'], { img: string; dark: boolean }> = {
  day: { img: 'pano-day', dark: false },
  arctic: { img: 'pano-arctic', dark: false },
  dusk: { img: 'pano-dusk', dark: true },
  night: { img: 'pano-night', dark: true },
}

/**
 * How each vehicle sits in its panorama (percent of the screen). `spray` marks where the wheels,
 * tracks or skis touch the snow, as fractions of the drawn picture (after any flip), so snow can
 * kick up behind them. Flying vehicles have none.
 */
export const VEHICLE: Record<
  string,
  { img: string; h: number; bottom: number; aspect: number; scroll: number; flip?: boolean; spray?: [number, number, number][] }
> = {
  train: {
    img: 'v-train',
    h: 23,
    bottom: 13.6,
    aspect: 479 / 225,
    scroll: 7,
    flip: true,
    spray: [
      [0.08, 0.95, 0.8],
      [0.52, 0.95, 1],
    ],
  },
  plane: { img: 'v-plane', h: 22, bottom: 42, aspect: 387 / 248, scroll: 14 },
  snowmobile: {
    img: 'v-snowmobile',
    h: 27,
    bottom: 14,
    aspect: 527 / 349,
    scroll: 8,
    spray: [
      [0.03, 0.92, 1.3],
      [0.62, 0.95, 0.7],
    ],
  },
  van: {
    img: 'v-van',
    h: 22,
    bottom: 7,
    aspect: 536 / 378,
    scroll: 7,
    spray: [
      [0.16, 0.96, 1],
      [0.69, 0.96, 0.9],
    ],
  },
  sleigh: { img: 'v-sleigh', h: 26, bottom: 40, aspect: 426 / 321, scroll: 12 },
}

/** Every picture a journey screen shows. */
export function journeyImages(a: Arrival): string[] {
  return a.vehicle === 'walk' ? ['l6-room', 'pip-walk'] : [PANO[a.palette].img, VEHICLE[a.vehicle].img]
}

const loaded = new Map<string, Promise<void>>()

/** Fetches and decodes a clay picture once; later calls reuse the same promise. Never rejects. */
export function loadClayImage(name: string): Promise<void> {
  let p = loaded.get(name)
  if (!p) {
    const img = new Image()
    img.src = clayAsset(name)
    p = img.decode().catch(() => undefined)
    loaded.set(name, p)
  }
  return p
}

/** Warms up a journey's pictures so the screen can appear complete, all at once. */
export const preloadJourney = (a: Arrival) => Promise.all(journeyImages(a).map(loadClayImage)).then(() => undefined)
