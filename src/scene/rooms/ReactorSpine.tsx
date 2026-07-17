import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TurbineSync } from '../../puzzles/TurbineSync'
import { useGame } from '../../game/store'
import { ExitDoor } from '../ExitDoor'
import { darkMetalMat, pipeMat, trimMat } from '../materials'
import { ROOM } from '../dimensions'
import { Shell } from '../Shell'

/** Deck 2 — reactor spine. Amber core-light from a floor pit; the rotor console rules the room. */
export function ReactorSpine() {
  return (
    <group>
      <Shell stripColor="#ffd9a0" />
      <ambientLight intensity={0.34} color="#c4b49a" />
      <pointLight position={[-1.8, 2.85, -1.0]} color="#ffe9cf" intensity={9} distance={16} decay={1.9} />
      <pointLight position={[2.2, 2.85, 1.0]} color="#ffe4c4" intensity={8} distance={16} decay={1.9} />
      <CorePit />
      <ExitDoor />
      <TurbineSync />
      {/* Conduit columns */}
      {(
        [
          [-3.6, -2.2],
          [-3.6, 1.8],
          [3.6, -2.0],
          [3.6, 2.0],
        ] as const
      ).map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, ROOM.h / 2, 0]} material={darkMetalMat}>
            <boxGeometry args={[0.4, ROOM.h, 0.4]} />
          </mesh>
          <mesh position={[0, 1.6, 0]} material={trimMat}>
            <boxGeometry args={[0.44, 0.1, 0.44]} />
          </mesh>
        </group>
      ))}
      {/* Spine duct across the ceiling */}
      <mesh position={[0, 2.9, -0.6]} rotation={[0, 0, Math.PI / 2]} material={pipeMat}>
        <cylinderGeometry args={[0.16, 0.16, 7.6, 18]} />
      </mesh>
    </group>
  )
}

/** Glowing reactor pit sunk into the floor — light source and centerpiece, below the orbit line. */
function CorePit() {
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const solved = useGame((s) => s.solved.turbine)
  useFrame((state) => {
    const pulse = solved ? 1 : 0.75 + 0.25 * Math.sin(state.clock.elapsedTime * 3.1)
    if (glow.current) glow.current.emissiveIntensity = 2.4 * pulse
    if (light.current) light.current.intensity = 7 * pulse
  })
  return (
    <group position={[-1.2, 0, -0.4]}>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 40]} />
        <meshStandardMaterial ref={glow} color="#ff9a3c" emissive="#ff8c1a" emissiveIntensity={2.4} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={trimMat}>
        <torusGeometry args={[1.0, 0.07, 10, 40]} />
      </mesh>
      {/* Guard rail */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4
        return (
          <mesh key={i} position={[Math.cos(a) * 1.15, 0.45, Math.sin(a) * 1.15]} material={pipeMat}>
            <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
          </mesh>
        )
      })}
      <mesh position={[0, 0.88, 0]} rotation={[-Math.PI / 2, 0, 0]} material={pipeMat}>
        <torusGeometry args={[1.15, 0.03, 8, 40]} />
      </mesh>
      <pointLight ref={light} position={[0, 0.5, 0]} color="#ff8c1a" intensity={7} distance={7} decay={1.7} />
    </group>
  )
}
