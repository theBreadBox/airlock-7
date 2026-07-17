import { LEVELS } from '../game/levels'
import { useGame } from '../game/store'

/** Interstitial card between decks: where you're headed, and why it's locked. */
export function TransitionScreen() {
  const levelIndex = useGame((s) => s.levelIndex)
  const advanceLevel = useGame((s) => s.advanceLevel)
  const next = LEVELS[Math.min(levelIndex + 1, LEVELS.length - 1)]
  const cleared = LEVELS[levelIndex]

  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="overlay-kicker">{cleared.deck} CLEARED · {next.deck}</div>
        <h1 className="overlay-title">{next.title}</h1>
        <p className="overlay-body">{next.flavor}</p>
        <button className="overlay-button" onClick={advanceLevel}>
          PROCEED
        </button>
      </div>
    </div>
  )
}
