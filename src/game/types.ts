/** Core domain types shared across game state, scene, and UI. */

export const PUZZLE_IDS = ['keypad', 'fuse', 'dials', 'sequence'] as const
export type PuzzleId = (typeof PUZZLE_IDS)[number]

export type ItemId = 'fuse'

/** Camera focus targets: puzzle stations, readable props, and the end-game door cinematic. */
export type FocusId = PuzzleId | 'wiring' | 'door'

export type ButtonColor = 'red' | 'blue' | 'green' | 'yellow' | 'white'

export type Phase = 'intro' | 'playing' | 'won'
