import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { sfx } from './game/audio'
import { selectLevelComplete, useGame } from './game/store'
import { Scene } from './scene/Scene'
import { Hud } from './ui/Hud'
import { IntroScreen } from './ui/IntroScreen'
import { TransitionScreen } from './ui/TransitionScreen'
import { WinScreen } from './ui/WinScreen'

/** Camera swing + door-slide time before the transition card / win overlay. */
const LEVEL_END_DELAY_MS = 3400

export default function App() {
  const phase = useGame((s) => s.phase)
  const runId = useGame((s) => s.runId)
  const levelComplete = useGame(selectLevelComplete)

  // ESC steps back out of a focused station (never out of the door cinematic).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { focus, setFocus } = useGame.getState()
      if (e.key === 'Escape' && focus && focus !== 'door') setFocus(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Deck cleared → camera turns to the exit, hiss, door slides (ExitDoor),
  // then either the next-deck card or — on the last deck — the win screen.
  useEffect(() => {
    if (!levelComplete || phase !== 'playing') return
    useGame.getState().setFocus('door')
    sfx.door()
    const timer = setTimeout(() => useGame.getState().finishLevel(), LEVEL_END_DELAY_MS)
    return () => clearTimeout(timer)
  }, [levelComplete, phase])

  return (
    <div className="app">
      {/* Scene keyed by runId: restart remounts every scene component (resetting
          puzzle-local state) without tearing down the WebGL context. */}
      <Canvas camera={{ fov: 60, position: [1.45, 1.7, 2.1], near: 0.1, far: 40 }} dpr={[1, 2]}>
        <Scene key={runId} />
      </Canvas>
      {phase === 'playing' && <Hud />}
      {phase === 'intro' && <IntroScreen />}
      {phase === 'transition' && <TransitionScreen />}
      {phase === 'won' && <WinScreen />}
    </div>
  )
}
