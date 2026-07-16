import { useState } from 'react'
import { PUZZLES } from '../game/puzzles'
import { useGame } from '../game/store'
import { PUZZLE_IDS } from '../game/types'
import type { PuzzleId } from '../game/types'

const zeroTiers = (): Record<PuzzleId, number> => ({ keypad: 0, fuse: 0, dials: 0, sequence: 0 })

/**
 * Progressive hints for whichever puzzle is next unsolved (solve order is the
 * dependency order, so "first unsolved" is always the right thing to hint).
 * Revealed tiers are remembered per puzzle and counted in the win stats.
 */
export function HintButton() {
  const solved = useGame((s) => s.solved)
  const bumpHints = useGame((s) => s.bumpHints)
  const [open, setOpen] = useState(false)
  const [tiers, setTiers] = useState<Record<PuzzleId, number>>(zeroTiers)

  const current = PUZZLE_IDS.find((id) => !solved[id])
  if (!current) return null
  const puzzle = PUZZLES[current]
  const revealed = tiers[current]

  const revealNext = () => {
    setTiers({ ...tiers, [current]: revealed + 1 })
    bumpHints()
  }

  return (
    <div className="hud-hints">
      {open && (
        <div className="hint-panel">
          <div className="hint-title">{puzzle.label.toUpperCase()}</div>
          {puzzle.hints.slice(0, revealed).map((hint, i) => (
            <p key={i} className="hint-text">
              {hint}
            </p>
          ))}
          {revealed < puzzle.hints.length ? (
            <button className="hint-reveal" onClick={revealNext}>
              REVEAL HINT ({revealed + 1}/{puzzle.hints.length})
            </button>
          ) : (
            <p className="hint-text hud-dim">No more hints for this one.</p>
          )}
        </div>
      )}
      <button className="hint-toggle" onClick={() => setOpen(!open)}>
        {open ? '✕ CLOSE' : '? HINT'}
      </button>
    </div>
  )
}
