import { PressureValves } from '../../puzzles/PressureValves'
import { ExitDoor } from '../ExitDoor'
import { pipeMat, trimMat } from '../materials'
import { Crate, Shell } from '../Shell'

/** Deck 3 — pressure control. Cold teal service lighting, tanks and pipework. */
export function PressureControl() {
  return (
    <group>
      <Shell stripColor="#9fe8dc" />
      <ambientLight intensity={0.42} color="#9fc4bd" />
      <pointLight position={[-1.8, 2.85, -1.2]} color="#cfeee8" intensity={11} distance={16} decay={1.9} />
      <pointLight position={[1.8, 2.85, 1.4]} color="#d8f2ec" intensity={10} distance={16} decay={1.9} />
      <pointLight position={[0, 1.8, 2.4]} color="#ffb454" intensity={2.5} distance={6} decay={1.8} />
      <ExitDoor />
      <PressureValves />
      {/* Storage tanks along the west wall */}
      {[-1.0, 0.3].map((z, i) => (
        <group key={z} position={[-3.2, 0, z]}>
          <mesh position={[0, 1.05, 0]} material={pipeMat}>
            <cylinderGeometry args={[0.55, 0.55, 2.1, 20]} />
          </mesh>
          <mesh position={[0, 2.14, 0]} material={pipeMat}>
            <sphereGeometry args={[0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, 1.4 - i * 0.5, 0.56]} material={trimMat}>
            <boxGeometry args={[0.3, 0.12, 0.06]} />
          </mesh>
        </group>
      ))}
      {/* Overhead pipe runs feeding the manifold */}
      {[2.5, 2.72].map((y, i) => (
        <mesh key={y} position={[0, y, 1.2 - i * 0.4]} rotation={[0, 0, Math.PI / 2]} material={pipeMat}>
          <cylinderGeometry args={[0.07, 0.07, 7.6, 14]} />
        </mesh>
      ))}
      {[-2.4, 2.4].map((x) => (
        <mesh key={x} position={[x, 1.9, 2.6]} material={pipeMat}>
          <cylinderGeometry args={[0.06, 0.06, 1.6, 12]} />
        </mesh>
      ))}
      <Crate position={[2.9, 0, -1.6]} size={[0.8, 0.6, 0.8]} rotationY={0.25} />
    </group>
  )
}
