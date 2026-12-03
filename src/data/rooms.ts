import type { ComponentProps } from 'react'
import type { HiddenBell } from '../components/HiddenBell'

type BellProps = ComponentProps<typeof HiddenBell>
type Decor = { name: string; x: number; y: number; h: number; aspect: number }

/**
 * Each level's room as it looks once its puzzle is solved: the room picture, its backdrop colour,
 * free-standing props that aren't part of the picture, and the hidden golden bell (if any).
 * Shared by the levels and by "revisit" mode, so a revisited room matches the level exactly.
 * Bell positions use room-render units (1536 wide); see HiddenBell.
 */
export const ROOMS: Record<number, { room: string; label: string; bg: string; decor?: Decor[]; bell?: BellProps }> = {
  1: {
    room: 'l1-room',
    label: "Santa's workshop",
    bg: '#a8693f',
    // tucked behind Santa's mug on the desk
    bell: {
      id: 'l1',
      x: 927,
      y: 414,
      size: 28,
      dim: 0.92,
      tint: '#7a4424',
      tintStrength: 0.3,
      cover: { name: 'l1-mug', box: { x: 910, y: 328, w: 124, h: 106 } },
    },
  },
  2: { room: 'l2-room', label: 'Santa Claus Post Office', bg: '#b27d52' },
  3: {
    room: 'l3-room',
    label: 'Arctic research laboratory',
    bg: '#27365a',
    decor: [
      { name: 'lab-crates', x: 1150, y: 880, h: 205, aspect: 350 / 407 },
      { name: 'lab-cart', x: 1385, y: 885, h: 290, aspect: 503 / 430 },
    ],
    // in the dark corner between the server rack and the plant
    bell: {
      id: 'l3',
      x: 1426,
      y: 594,
      size: 28,
      dim: 0.7,
      tint: '#24335e',
      tintStrength: 0.4,
      cover: { name: 'l3-server', box: { x: 1188, y: 158, w: 252, h: 448 } },
    },
  },
  4: { room: 'l4-room', label: 'Frozen lake monitoring station', bg: '#b98a63' },
  5: {
    room: 'l5-room',
    label: "Professor Nicholas's family home",
    bg: '#c79a6e',
    // among the gold baubles on the tree
    bell: { id: 'l5', x: 1411, y: 420, size: 25, tint: '#5a4a2c', tintStrength: 0.18 },
  },
  6: {
    room: 'l6-room',
    label: 'Abandoned toy factory',
    bg: '#3b4566',
    // behind the last box on the conveyor belt
    bell: {
      id: 'l6',
      x: 730,
      y: 420,
      size: 26,
      dim: 0.6,
      tint: '#2a3566',
      tintStrength: 0.42,
      cover: { name: 'l6-conveyor', box: { x: 312, y: 346, w: 530, h: 210 } },
    },
  },
  7: { room: 'l7-room', label: 'Toy factory security room', bg: '#33415f' },
  8: {
    room: 'l8-warehouse',
    label: 'North Star Warehouse',
    bg: '#4a5672',
    // half hidden behind the forklift's rear wheel
    bell: {
      id: 'l8',
      x: 1133,
      y: 553,
      size: 30,
      dim: 0.8,
      tint: '#2c3550',
      tintStrength: 0.35,
      cover: { name: 'l8-forklift', box: { x: 790, y: 264, w: 364, h: 336 } },
    },
  },
}

/** A prop added to a room by its alternate puzzle (Flow 2), in scene units (1600×900). */
export interface AltProp {
  name: string
  label: string
  x: number
  y: number
  w: number
  h: number
}

/** Flow 2 props per level: drawn by the level (clickable) and by revisits (scenery only). */
export const ALT_PROPS: Record<number, AltProp[]> = {
  1: [
    { name: 'l1-board', label: 'Departure board', x: 922, y: 104, w: 232, h: 172 },
    { name: 'l1-tag', label: 'Luggage tag', x: 520, y: 742, w: 84, h: 64 },
  ],
  2: [{ name: 'l2-postman', label: 'Elf postman with a letter', x: 971.7, y: 452, w: 180.6, h: 420 }],
  3: [{ name: 'l3-radio', label: 'Radio', x: 640, y: 380, w: 76, h: 81 }],
}

/** Flow 3 rooms that are redrawn (the Level 5 living room with the typewriter desk). */
export const ROOMS_F3: Record<number, (typeof ROOMS)[number]> = {
  5: {
    room: 'l5-room-f3',
    label: "Professor Nicholas's family home",
    bg: '#c79a6e',
    // among the dark boughs low on the tree
    bell: { id: 'l5', x: 1404, y: 606, size: 58, tint: '#5a4a2c', tintStrength: 0.04 },
  },
}

/** Where the logo on Elina's sweater is in the Flow 3 Level 5 picture (scene units). */
export const SHIRT_LOGO_F3 = { x: 1243, y: 328, w: 28, h: 32 }
