import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { KeypadLock } from '../puzzles/KeypadLock'
import { FuseBox } from '../puzzles/FuseBox'
import { RotaryDials } from '../puzzles/RotaryDials'
import { SequencePanel } from '../puzzles/SequencePanel'
import { CameraRig } from './CameraRig'
import { Clues } from './Clues'
import { Lighting } from './Lighting'
import { Room } from './Room'

/** Everything inside the Canvas. Adding a puzzle = registry entry + one component here. */
export function Scene() {
  return (
    <>
      <color attach="background" args={['#04060a']} />
      <fog attach="fog" args={['#070a0f', 9, 22]} />
      <Lighting />
      <Room />
      <Clues />
      <KeypadLock />
      <FuseBox />
      <RotaryDials />
      <SequencePanel />
      <CameraRig />
      <EffectComposer>
        <Bloom mipmapBlur intensity={0.8} luminanceThreshold={1.0} />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </>
  )
}
