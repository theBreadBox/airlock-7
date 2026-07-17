import type { PuzzleId } from './types'

/**
 * Level registry — one entry per deck. Camera views, objectives, and puzzle
 * membership are data here; the matching room components are mapped in
 * scene/rooms/index.ts. Adding a deck = one entry + one room component.
 */

interface View {
  pos: [number, number, number]
  target: [number, number, number]
}

export interface LevelDefinition {
  id: string
  /** Interstitial card heading, e.g. "DECK 3". */
  deck: string
  title: string
  /** One-line flavor shown on the transition card. */
  flavor: string
  puzzles: PuzzleId[]
  /**
   * Camera anchors: 'default' is the free-orbit home, 'door' the end-of-level
   * cinematic; the rest are focusable stations.
   * NOTE: every pos must sit within OrbitControls' min/max distance of its
   * target when it is the 'default' view (see CameraRig).
   */
  views: Record<string, View>
  /** HUD objective line, given the global solved map + fuse possession. */
  objective: (solved: Record<PuzzleId, boolean>, hasFuse: boolean) => string
}

export const LEVELS: LevelDefinition[] = [
  {
    id: 'bay',
    deck: 'DECK 4',
    title: 'MAINTENANCE BAY',
    flavor: 'Emergency power only. The bay is sealed from the bridge.',
    puzzles: ['keypad', 'fuse', 'dials', 'sequence'],
    views: {
      default: { pos: [1.45, 1.7, 2.1], target: [0, 1.3, 0] },
      keypad: { pos: [-2.2, 1.35, -0.6], target: [-3.6, 1.15, -0.6] },
      fuse: { pos: [2.35, 1.5, -0.8], target: [3.8, 1.5, -0.8] },
      wiring: { pos: [2.75, 1.5, 0.9], target: [3.95, 1.5, 0.9] },
      dials: { pos: [0.6, 1.55, 0.8], target: [0.6, 1.35, 2.6] },
      sequence: { pos: [1.9, 1.5, -1.7], target: [1.9, 1.5, -2.92] },
      door: { pos: [0, 1.5, 0.6], target: [0, 1.3, -3] },
    },
    objective: (solved, hasFuse) =>
      !solved.keypad
        ? 'Emergency power only. The supply locker is sealed — four stamped plates (I–IV) hold its code.'
        : !solved.fuse
          ? hasFuse
            ? 'Seat the 30A fuse — the cabinet with the hanging cables.'
            : 'The locker is open. Take the spare fuse.'
          : !solved.dials
            ? 'Power restored. Align the valve dials to the etched reference plate.'
            : !solved.sequence
              ? 'Enter the override sequence at the panel beside the airlock.'
              : 'Airlock releasing…',
  },
  {
    id: 'pressure',
    deck: 'DECK 3',
    title: 'PRESSURE CONTROL',
    flavor: 'The manifold is holding the next bulkhead shut. Balance it.',
    puzzles: ['valves'],
    views: {
      default: { pos: [-1.4, 1.7, 2.1], target: [0, 1.3, 0] },
      valves: { pos: [0, 1.6, 0.7], target: [0, 1.35, 2.6] },
      door: { pos: [0, 1.5, 0.6], target: [0, 1.3, -3] },
    },
    objective: (solved) =>
      !solved.valves
        ? 'Bring all three manifold gauges onto the marked band. Each wheel feeds two gauges.'
        : 'Pressure equalized. Bulkhead releasing…',
  },
  {
    id: 'reactor',
    deck: 'DECK 2',
    title: 'REACTOR SPINE',
    flavor: 'The rotor is spinning free. Sync the stabilizers or the doors stay dead.',
    puzzles: ['turbine'],
    views: {
      default: { pos: [1.5, 1.7, 2.0], target: [0, 1.3, 0] },
      turbine: { pos: [-0.2, 1.5, 0.45], target: [-0.2, 1.32, 2.65] },
      door: { pos: [0, 1.5, 0.6], target: [0, 1.3, -3] },
    },
    objective: (solved) =>
      !solved.turbine
        ? 'Engage the stabilizer while the rotor sweep crosses the green arc — three locks.'
        : 'Rotor stable. Bulkhead releasing…',
  },
  {
    id: 'sensors',
    deck: 'DECK 1',
    title: 'SENSOR GALLERY',
    flavor: 'The door reads a clear-path signal from the array. The mirrors are scrambled.',
    puzzles: ['mirrors'],
    views: {
      default: { pos: [0, 1.9, 2.3], target: [0, 1.1, 0] },
      mirrors: { pos: [-2.4, 2.1, 1.6], target: [0.2, 1.0, 0.2] },
      door: { pos: [0, 1.5, 0.6], target: [0, 1.3, -3] },
    },
    objective: (solved) =>
      !solved.mirrors
        ? 'Route the emitter beam to the collector — click the mirror posts to rotate their heads.'
        : 'Signal locked. Gallery door releasing…',
  },
  {
    id: 'podbay',
    deck: 'POD BAY',
    title: 'ESCAPE POD',
    flavor: 'One pod left. The interlock board is scrambled from the surge.',
    puzzles: ['launch'],
    views: {
      default: { pos: [1.4, 1.7, 2.0], target: [0, 1.3, 0] },
      launch: { pos: [1.6, 1.5, 0.8], target: [1.6, 1.45, 2.6] },
      door: { pos: [0, 1.5, 1.2], target: [0, 1.3, -3] },
    },
    objective: (solved) =>
      !solved.launch
        ? 'Arm the launch interlock: all five lamps green. Flipping a switch flips its neighbors.'
        : 'Interlock armed. Pod away…',
  },
]

/** Puzzle → level lookup (used by hints to scope to the current deck). */
export const levelOf = (puzzle: PuzzleId) => LEVELS.find((l) => l.puzzles.includes(puzzle))
