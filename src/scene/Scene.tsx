import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { selectLevel, useGame } from '../game/store'
import { CameraRig } from './CameraRig'
import { ROOMS } from './rooms'

/**
 * Everything inside the Canvas. The current deck's room component is keyed by
 * level id, so changing decks remounts the room (and resets puzzle-local
 * state) without touching the WebGL context.
 */
export function Scene() {
  const level = useGame(selectLevel)
  const Room = ROOMS[level.id]
  return (
    <>
      <color attach="background" args={['#04060a']} />
      <fog attach="fog" args={['#070a0f', 9, 22]} />
      <Room key={level.id} />
      <CameraRig />
      <EffectComposer>
        <Bloom mipmapBlur intensity={0.8} luminanceThreshold={1.0} />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </>
  )
}
