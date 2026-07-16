import { useGame } from '../game/store'
import { formatElapsed } from './format'

export function WinScreen() {
  const { startedAt, wonAt, interactions, hintsUsed, restart } = useGame()

  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="overlay-kicker">PRESSURE EQUALIZED</div>
        <h1 className="overlay-title overlay-title-win">AIRLOCK RELEASED</h1>
        <div className="win-stats">
          <div>
            <span className="hud-label">TIME</span> {formatElapsed(wonAt - startedAt)}
          </div>
          <div>
            <span className="hud-label">INTERACTIONS</span> {interactions}
          </div>
          <div>
            <span className="hud-label">HINTS</span> {hintsUsed}
          </div>
        </div>
        <button className="overlay-button" onClick={restart}>
          PLAY AGAIN
        </button>
      </div>
    </div>
  )
}
