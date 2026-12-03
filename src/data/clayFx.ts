import type { Light, Radar, SnowArea } from '../components/ClayFX'

// Animated touches for each clay room, in room-render units (1536×864).
type Fx = { lights?: Light[]; snow?: SnowArea[]; radar?: Radar[] }

const twinkle = (pts: [number, number][], colors: string[], r = 22): Light[] =>
  pts.map(([x, y], i) => ({ x, y, r, color: colors[i % colors.length], kind: 'twinkle', speed: 2.4, phase: i * 0.37 }))

export const CLAY_FX: Record<string, Fx> = {
  'l1-room': {
    snow: [{ x: 58, y: 112, w: 242, h: 250, count: 60, size: 4 }],
    lights: [
      ...twinkle(
        [
          [375, 45],
          [560, 52],
          [752, 30],
          [933, 48],
          [1117, 52],
          [1328, 30],
        ],
        ['#ff5a4a', '#5cff9a', '#ffd36a'],
        42,
      ),
      { x: 565, y: 300, r: 90, color: '#ffcf7a', kind: 'pulse', speed: 4, strength: 0.45 },
      ...twinkle(
        [
          [1445, 385],
          [1515, 440],
          [1408, 460],
          [1440, 518],
          [1385, 577],
          [1500, 605],
        ],
        ['#ffd36a', '#ff6a5a'],
        16,
      ),
    ],
  },
  'l2-room': {
    snow: [{ x: 35, y: 125, w: 290, h: 300, count: 70, size: 4 }],
    lights: [{ x: 78, y: 205, r: 40, color: '#ffd27a', kind: 'pulse', speed: 3, strength: 0.6 }],
  },
  'l3-room': {
    radar: [{ x: 133, y: 368, r: 58 }],
    lights: [
      ...[225, 268, 311, 350, 390, 430, 468].flatMap((y, i) => [
        { x: 1284, y, r: 14, color: '#4dff9a', kind: 'blink' as const, speed: 1.1 + (i % 3) * 0.4, phase: i * 0.23 },
        { x: 1383, y, r: 14, color: i % 2 ? '#8f7bff' : '#4dc8ff', kind: 'blink' as const, speed: 0.8 + (i % 4) * 0.3, phase: i * 0.41 },
      ]),
      { x: 360, y: 405, r: 46, color: '#3dffe0', kind: 'pulse', speed: 3.2, strength: 0.5 },
      { x: 420, y: 408, r: 46, color: '#b57bff', kind: 'pulse', speed: 2.6, phase: 0.4, strength: 0.5 },
      { x: 473, y: 418, r: 36, color: '#4dc8ff', kind: 'pulse', speed: 3.6, phase: 0.7, strength: 0.45 },
      { x: 87, y: 438, r: 14, color: '#5dff9a', kind: 'blink', speed: 1.4 },
    ],
  },
  'l3-signal': { lights: [{ x: 817, y: 382, r: 140, color: '#3dff9a', kind: 'pulse', speed: 1.8, strength: 0.35 }] },
  'l4-room': {
    snow: [{ x: 310, y: 80, w: 440, h: 315, count: 50, size: 3 }],
    lights: [{ x: 180, y: 440, r: 80, color: '#ff8a3a', kind: 'flicker', strength: 0.6 }],
  },
  'l5-room': {
    lights: [
      { x: 190, y: 430, r: 150, color: '#ff8a3a', kind: 'flicker', strength: 0.55 },
      { x: 198, y: 92, r: 20, color: '#ffd27a', kind: 'flicker', phase: 0.3 },
      { x: 236, y: 107, r: 20, color: '#ffd27a', kind: 'flicker', phase: 0.8 },
      { x: 325, y: 125, r: 26, color: '#ffc46a', kind: 'flicker', phase: 0.5, strength: 0.6 },
      { x: 1165, y: 85, r: 80, color: '#ffd9a0', kind: 'pulse', speed: 5, strength: 0.35 },
      ...twinkle(
        [
          [1290, 240],
          [1335, 232],
          [1380, 225],
          [1430, 215],
          [1300, 330],
          [1360, 320],
          [1420, 312],
          [1480, 300],
          [1300, 435],
          [1370, 430],
          [1440, 420],
        ],
        ['#ffd36a', '#fff0b0'],
        16,
      ),
    ],
  },
  // Flow 3's redrawn Level 5 living room
  'l5-room-f3': {
    lights: [
      { x: 130, y: 570, r: 150, color: '#ff8a3a', kind: 'flicker', strength: 0.55 },
      { x: 158, y: 98, r: 20, color: '#ffd27a', kind: 'flicker', phase: 0.3 },
      { x: 203, y: 108, r: 20, color: '#ffd27a', kind: 'flicker', phase: 0.8 },
      { x: 282, y: 195, r: 26, color: '#ffc46a', kind: 'flicker', phase: 0.5, strength: 0.6 },
      { x: 1077, y: 145, r: 80, color: '#ffd9a0', kind: 'pulse', speed: 5, strength: 0.35 },
      ...twinkle(
        [
          [1455, 152],
          [1420, 340],
          [1476, 322],
          [1398, 452],
          [1466, 408],
          [1300, 540],
          [1295, 432],
          [1437, 572],
        ],
        ['#ffd36a', '#fff0b0'],
        16,
      ),
    ],
  },
  'l6-room': {
    snow: [
      { x: 1125, y: 330, w: 285, h: 190, count: 70, size: 4 },
      { x: 165, y: 15, w: 280, h: 105, count: 25, size: 3 },
      { x: 600, y: 15, w: 300, h: 105, count: 25, size: 3 },
      { x: 1035, y: 15, w: 265, h: 105, count: 25, size: 3 },
    ],
    lights: [
      { x: 765, y: 108, r: 120, color: '#ffcf7a', kind: 'pulse', speed: 5, strength: 0.35 },
      { x: 830, y: 610, r: 90, color: '#7aa8ff', kind: 'flicker', strength: 0.45 },
      ...twinkle(
        [
          [186, 482],
          [246, 482],
          [303, 482],
        ],
        ['#5dff7a', '#ffd04a', '#ff5a4a'],
        26,
      ),
    ],
  },
  'l7-room': {
    lights: [
      ...[145, 315, 480].map((x, i) => ({ x, y: 422, r: 12, color: '#6ab8ff', kind: 'blink' as const, speed: 1.2 + i * 0.3, phase: i * 0.3 })),
      { x: 710, y: 352, r: 80, color: '#ffcf7a', kind: 'pulse', speed: 5, strength: 0.4 },
      { x: 870, y: 370, r: 120, color: '#5a9bff', kind: 'flicker', strength: 0.3 },
      { x: 300, y: 160, r: 220, color: '#c8d8ff', kind: 'flicker', phase: 0.4, strength: 0.12 },
    ],
  },
  'l8-warehouse': {
    snow: [{ x: 0, y: 120, w: 235, h: 450, count: 90, size: 4 }],
    lights: [
      { x: 168, y: 292, r: 40, color: '#ffd27a', kind: 'pulse', speed: 3, strength: 0.6 },
      { x: 480, y: 60, r: 120, color: '#ffe2a0', kind: 'pulse', speed: 6, strength: 0.3 },
      { x: 1175, y: 55, r: 120, color: '#ffe2a0', kind: 'pulse', speed: 6, phase: 0.5, strength: 0.3 },
      { x: 1492, y: 338, r: 12, color: '#5dff9a', kind: 'blink', speed: 1.3 },
    ],
  },
  'l8-office': { lights: [{ x: 770, y: 62, r: 120, color: '#ffe2a0', kind: 'pulse', speed: 6, strength: 0.3 }] },
}
