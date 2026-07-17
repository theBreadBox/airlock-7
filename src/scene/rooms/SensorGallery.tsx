import { MirrorArray } from '../../puzzles/MirrorArray'
import { ExitDoor } from '../ExitDoor'
import { darkMetalMat, trimMat } from '../materials'
import { Crate, Shell } from '../Shell'

/** Deck 1 — sensor gallery. Kept dim so the beam is the light show. */
export function SensorGallery() {
  return (
    <group>
      <Shell stripsOn={false} stripColor="#7ef0d4" />
      <ambientLight intensity={0.3} color="#8fa8b8" />
      <pointLight position={[-2.0, 2.85, -0.8]} color="#bcd4e6" intensity={5} distance={14} decay={1.9} />
      <pointLight position={[2.2, 2.85, 1.2]} color="#bcd4e6" intensity={4.5} distance={14} decay={1.9} />
      <ExitDoor />
      <MirrorArray />
      {/* Instrument benches along the south wall */}
      {[-1.6, 1.2].map((x) => (
        <group key={x} position={[x, 0, 2.6]}>
          <mesh position={[0, 0.45, 0]} material={darkMetalMat}>
            <boxGeometry args={[1.6, 0.9, 0.6]} />
          </mesh>
          <mesh position={[0, 0.93, 0]} material={trimMat}>
            <boxGeometry args={[1.64, 0.06, 0.64]} />
          </mesh>
          {/* Idle instrument lights */}
          {[-0.5, 0, 0.5].map((ix) => (
            <mesh key={ix} position={[ix, 0.7, -0.31]}>
              <boxGeometry args={[0.08, 0.03, 0.01]} />
              <meshStandardMaterial color="#7ef0d4" emissive="#7ef0d4" emissiveIntensity={0.8} />
            </mesh>
          ))}
        </group>
      ))}
      <Crate position={[-3.1, 0, 1.9]} size={[0.7, 0.5, 0.7]} rotationY={-0.3} />
    </group>
  )
}
