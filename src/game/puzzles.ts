import type { ButtonColor, PuzzleId } from './types'

/**
 * Single source of truth for every puzzle's solution and clue data.
 * The in-scene clue props (Clues.tsx, WiringDiagram, gauge) render FROM these
 * constants, so the room can never drift out of sync with the checks.
 */

// ── Puzzle 1: keypad ─────────────────────────────────────────────────────────
/** Four stamped plates around the room, each pairing a position (I–IV) with a digit. */
export const KEYPAD_CLUES = [
  { numeral: 'I', digit: '4' },
  { numeral: 'II', digit: '2' },
  { numeral: 'III', digit: '0' },
  { numeral: 'IV', digit: '7' },
] as const

export const KEYPAD_CODE = KEYPAD_CLUES.map((c) => c.digit).join('')

// ── Puzzle 3: rotary dials ───────────────────────────────────────────────────
export const DIAL_STEPS = 8
/** Target position index (0..DIAL_STEPS-1) per dial; 0 = arrow up, clockwise. */
export const DIAL_TARGET = [2, 5, 7] as const
/** Starting positions — chosen so no dial begins solved. */
export const DIAL_INITIAL = [4, 1, 3] as const

// ── Puzzle 4: sequence panel ─────────────────────────────────────────────────
export const BUTTON_HEX: Record<ButtonColor, string> = {
  red: '#e5484d',
  blue: '#3f8cff',
  green: '#46c47a',
  yellow: '#e8c840',
  white: '#e8ecef',
}

/** Physical left-to-right order of buttons on the panel (NOT the answer). */
export const SEQUENCE_DISPLAY: ButtonColor[] = ['red', 'blue', 'green', 'yellow', 'white']

/**
 * The answer. Wires 1–4 on the wiring diagram give the first four colors;
 * the burned 5th wire is revealed by the pressure gauge after the dials puzzle.
 */
export const SEQUENCE_SOLUTION: ButtonColor[] = ['blue', 'red', 'yellow', 'green', 'white']

/** Gauge band colors left→right; the needle lands on the last one when solved. */
export const GAUGE_BANDS: ButtonColor[] = ['red', 'green', 'blue', 'yellow', 'white']

// ── Puzzle 5 (Deck 3): pressure valves ───────────────────────────────────────
/** Gauge readings wrap 0..VALVE_STEPS-1; every wheel click adds its column of VALVE_MATRIX. */
export const VALVE_STEPS = 8
/** VALVE_MATRIX[gauge][wheel] — which wheels feed which gauges. */
export const VALVE_MATRIX: number[][] = [
  [1, 0, 1],
  [1, 1, 0],
  [0, 1, 1],
]
export const VALVE_TARGET = 4
/**
 * Start readings derived by "un-turning" a known wheel solution from the
 * target, so the puzzle is solvable by construction (turn wheels 3, 2, 5×).
 */
const VALVE_SOLUTION = [3, 2, 5]
export const VALVE_INITIAL = VALVE_MATRIX.map((row) => {
  const applied = row.reduce((sum, weight, wheel) => sum + weight * VALVE_SOLUTION[wheel], 0)
  return (((VALVE_TARGET - applied) % VALVE_STEPS) + VALVE_STEPS) % VALVE_STEPS
})

// ── Puzzle 6 (Deck 2): turbine sync ──────────────────────────────────────────
export const TURBINE_LOCKS = 3
/** Sweep speeds (rad/s) per lock stage, and the arc half-width that counts as a hit. */
export const TURBINE_SPEEDS = [1.4, 2.0, 2.7] as const
export const TURBINE_WINDOW = Math.PI / 7
/** Center angle of the green arc (radians, 0 = up, clockwise). */
export const TURBINE_ZONE = Math.PI * 0.5

// ── Puzzle 7 (Deck 1): mirror array ──────────────────────────────────────────
export const MIRROR_STEPS = 8
/** Required orientation index per mirror (click = +1 step of 45°). */
export const MIRROR_TARGET = [3, 6, 1] as const
export const MIRROR_INITIAL = [0, 2, 5] as const

// ── Puzzle 8 (Pod bay): launch interlock ─────────────────────────────────────
/** Flipping switch i toggles lamps i-1, i, i+1. All green = armed. */
export const LAUNCH_SWITCHES = 5
/**
 * Start pattern derived by pressing switches {0, 2, 3} from the all-green
 * state — guaranteed solvable (press those same switches to solve).
 */
export const LAUNCH_INITIAL = (() => {
  const lamps = Array<boolean>(LAUNCH_SWITCHES).fill(true)
  for (const press of [0, 2, 3]) {
    for (const i of [press - 1, press, press + 1]) {
      if (i >= 0 && i < LAUNCH_SWITCHES) lamps[i] = !lamps[i]
    }
  }
  return lamps
})()

// ── Registry ─────────────────────────────────────────────────────────────────
export interface PuzzleDefinition {
  id: PuzzleId
  label: string
  /** True if the station is dead until main power (fuse puzzle) is restored. */
  requiresPower: boolean
  /** Progressive hints, vague → explicit. */
  hints: [string, string, string]
}

export const PUZZLES: Record<PuzzleId, PuzzleDefinition> = {
  keypad: {
    id: 'keypad',
    label: 'Supply locker',
    requiresPower: false,
    hints: [
      'The locker keypad wants 4 digits. Maintenance crews stamp codes onto plates instead of memorizing them.',
      'Four stamped plates are scattered around the room. Each pairs a Roman numeral (digit position) with a number. Click a plate to read it.',
      `The code is ${KEYPAD_CODE}.`,
    ],
  },
  fuse: {
    id: 'fuse',
    label: 'Fuse box',
    requiresPower: false,
    hints: [
      'The consoles are dead. The fuse box with the hanging cables is missing something.',
      'The supply locker holds a spare 30A fuse. Open it with the keypad, take the fuse, then click the empty socket.',
      `Enter ${KEYPAD_CODE} at the locker, grab the fuse inside, and click the middle socket in the fuse box.`,
    ],
  },
  dials: {
    id: 'dials',
    label: 'Valve console',
    requiresPower: true,
    hints: [
      'The etched plate above the valve console is a maintenance reference, not decoration.',
      'Each click turns a dial one step clockwise. Match every dial’s arrow to the etched arrows, left to right.',
      `Click the dials until each matches its etched arrow — from start that is ${DIAL_TARGET.map(
        (t, i) => `${(t - DIAL_INITIAL[i] + DIAL_STEPS) % DIAL_STEPS} click${(t - DIAL_INITIAL[i] + DIAL_STEPS) % DIAL_STEPS === 1 ? '' : 's'}`,
      ).join(', ')} on dials 1, 2, 3.`,
    ],
  },
  sequence: {
    id: 'sequence',
    label: 'Airlock override',
    requiresPower: true,
    hints: [
      'The wiring diagram lights up once power is on. Wires are numbered.',
      'Wires 1–4 give the first four button colors. The burned 5th wire is what the pressure gauge reveals when the valves are aligned.',
      `Press: ${SEQUENCE_SOLUTION.join(' → ')}.`,
    ],
  },
  valves: {
    id: 'valves',
    label: 'Manifold valves',
    requiresPower: false,
    hints: [
      'Each wheel feeds TWO of the three gauges — watch which needles jump when you turn one.',
      `Every gauge must sit on the marked band (${VALVE_TARGET}). Readings wrap past ${VALVE_STEPS - 1} back to 0, so overshooting is fine — keep turning.`,
      `From the start: turn the left wheel ${VALVE_SOLUTION[0]}×, middle ${VALVE_SOLUTION[1]}×, right ${VALVE_SOLUTION[2]}×.`,
    ],
  },
  turbine: {
    id: 'turbine',
    label: 'Rotor sync',
    requiresPower: false,
    hints: [
      'The stabilizer only engages while the rotor sweep crosses the green arc.',
      `Press ENGAGE the moment the sweep line enters the arc. You need ${TURBINE_LOCKS} locks; the rotor speeds up after each.`,
      'A miss just buzzes — nothing resets. Watch a few revolutions to learn the rhythm, then click slightly early.',
    ],
  },
  mirrors: {
    id: 'mirrors',
    label: 'Sensor array',
    requiresPower: false,
    hints: [
      'The emitter is live but the beam dies at the first collector post.',
      'Click a post to rotate its mirror head. The beam extends one hop each time a mirror faces the right way — chase the light.',
      `From the start: click post 1 ×${(MIRROR_TARGET[0] - MIRROR_INITIAL[0] + MIRROR_STEPS) % MIRROR_STEPS}, post 2 ×${(MIRROR_TARGET[1] - MIRROR_INITIAL[1] + MIRROR_STEPS) % MIRROR_STEPS}, post 3 ×${(MIRROR_TARGET[2] - MIRROR_INITIAL[2] + MIRROR_STEPS) % MIRROR_STEPS}.`,
    ],
  },
  launch: {
    id: 'launch',
    label: 'Launch interlock',
    requiresPower: false,
    hints: [
      'All five interlock lamps must read green before the pod will take the LAUNCH command.',
      'Flipping a switch also flips its neighbors. Work from the red lamps outward.',
      'Flip switches 1, 3 and 4 (any order), then hit LAUNCH.',
    ],
  },
}
