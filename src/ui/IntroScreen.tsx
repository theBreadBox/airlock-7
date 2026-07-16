import { initAudio } from '../game/audio'
import { useGame } from '../game/store'

export function IntroScreen() {
  const start = useGame((s) => s.start)

  const begin = () => {
    initAudio() // must happen inside a user gesture
    start()
  }

  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="overlay-kicker">MAINTENANCE BAY · DECK 4</div>
        <h1 className="overlay-title">AIRLOCK 7</h1>
        <p className="overlay-body">
          The ship is dead and the bay is sealed. Restore main power, override the lock, and get out.
        </p>
        <p className="overlay-controls">
          DRAG or ARROWS to look · SCROLL to zoom · CLICK things that glow · ESC to step back
        </p>
        <button className="overlay-button" onClick={begin}>
          BEGIN
        </button>
      </div>
    </div>
  )
}
