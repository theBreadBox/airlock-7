/** Core domain types shared across game state, scene, and UI. */

export const PUZZLE_IDS = [
  // Deck 4 — maintenance bay
  'keypad',
  'fuse',
  'dials',
  'sequence',
  // Deck 3 — pressure control
  'valves',
  // Deck 2 — reactor spine
  'turbine',
  // Deck 1 — sensor gallery
  'mirrors',
  // Pod bay
  'launch',
] as const
export type PuzzleId = (typeof PUZZLE_IDS)[number]

export type ItemId = 'fuse'

/**
 * Camera focus targets. Keys are level-scoped (each level supplies its own
 * view map); 'door' is the shared end-of-level cinematic anchor.
 */
export type FocusId = string

export type ButtonColor = 'red' | 'blue' | 'green' | 'yellow' | 'white'

export type Phase = 'intro' | 'playing' | 'transition' | 'won'
