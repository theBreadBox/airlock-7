import { create } from 'zustand'
import { PUZZLE_IDS } from './types'
import type { FocusId, ItemId, Phase, PuzzleId } from './types'

/**
 * Single source of truth for game progress. Scene objects and HUD both read
 * from here; puzzle availability and the exit door are DERIVED from `solved`
 * via the selectors below — there are no separate imperative flags to drift.
 */
interface GameStore {
  phase: Phase
  /** Bumped on restart; used as a React key to remount the scene fresh. */
  runId: number
  solved: Record<PuzzleId, boolean>
  inventory: ItemId[]
  focus: FocusId | null
  /** Transient HUD toast; `id` keys the CSS fade animation. */
  message: { id: number; text: string } | null
  startedAt: number
  wonAt: number
  interactions: number
  hintsUsed: number

  start: () => void
  restart: () => void
  setFocus: (focus: FocusId | null) => void
  markSolved: (id: PuzzleId) => void
  addItem: (item: ItemId) => void
  /** Removes the item if held; returns whether it was held. */
  consumeItem: (item: ItemId) => boolean
  say: (text: string) => void
  bumpInteractions: () => void
  bumpHints: () => void
  win: () => void
}

const freshProgress = () => ({
  solved: { keypad: false, fuse: false, dials: false, sequence: false },
  inventory: [] as ItemId[],
  focus: null,
  message: null,
  startedAt: 0,
  wonAt: 0,
  interactions: 0,
  hintsUsed: 0,
})

let messageId = 0

export const useGame = create<GameStore>()((set, get) => ({
  phase: 'intro',
  runId: 0,
  ...freshProgress(),

  start: () => set({ phase: 'playing', startedAt: Date.now() }),
  restart: () =>
    set((s) => ({ ...freshProgress(), phase: 'playing', runId: s.runId + 1, startedAt: Date.now() })),
  setFocus: (focus) => set({ focus }),
  markSolved: (id) => set((s) => ({ solved: { ...s.solved, [id]: true } })),
  addItem: (item) =>
    set((s) => (s.inventory.includes(item) ? s : { inventory: [...s.inventory, item] })),
  consumeItem: (item) => {
    if (!get().inventory.includes(item)) return false
    set((s) => ({ inventory: s.inventory.filter((i) => i !== item) }))
    return true
  },
  say: (text) => set({ message: { id: ++messageId, text } }),
  bumpInteractions: () => set((s) => ({ interactions: s.interactions + 1 })),
  bumpHints: () => set((s) => ({ hintsUsed: s.hintsUsed + 1 })),
  win: () => set({ phase: 'won', wonAt: Date.now() }),
}))

// Dev-only handle for driving game state from the console / E2E checks.
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).__game = useGame
}

// ── Derived state ────────────────────────────────────────────────────────────

/** Main power is literally "the fuse puzzle is solved". */
export const selectPowerOn = (s: GameStore) => s.solved.fuse

export const selectAllSolved = (s: GameStore) => PUZZLE_IDS.every((id) => s.solved[id])

export const selectHasFuse = (s: GameStore) => s.inventory.includes('fuse')
