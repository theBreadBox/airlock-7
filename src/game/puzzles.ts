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
}
