import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { sfx } from './game/audio'
import { selectAllSolved, useGame } from './game/store'
import { Scene } from './scene/Scene'
import { Hud } from './ui/Hud'
import { IntroScreen } from './ui/IntroScreen'
import { WinScreen } from './ui/WinScreen'

/** Camera swing + door-slide time before the win overlay appears. */
const WIN_DELAY_MS = 3400

export default function App() {
  const phase = useGame((s) => s.phase)
  const runId = useGame((s) => s.runId)
  const allSolved = useGame(selectAllSolved)

  // ESC steps back out of a focused station.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { focus, setFocus } = useGame.getState()
      if (e.key === 'Escape' && focus && focus !== 'door') setFocus(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // All four solved → camera turns to the airlock, hiss, door slides (Room.tsx),
  // then the win screen.
  useEffect(() => {
    if (!allSolved || phase !== 'playing') return
    useGame.getState().setFocus('door')
    sfx.door()
    const timer = setTimeout(() => useGame.getState().win(), WIN_DELAY_MS)
    return () => clearTimeout(timer)
  }, [allSolved, phase])

  return (
    <div className="app">
      {/* Scene keyed by runId: restart remounts every scene component (resetting
          puzzle-local state) without tearing down the WebGL context. */}
      <Canvas camera={{ fov: 60, position: [1.45, 1.7, 2.1], near: 0.1, far: 40 }} dpr={[1, 2]}>
        <Scene key={runId} />
      </Canvas>
      {phase === 'playing' && <Hud />}
      {phase === 'intro' && <IntroScreen />}
      {phase === 'won' && <WinScreen />}
    </div>
  )
}
