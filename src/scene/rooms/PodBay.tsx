import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { LaunchSwitches } from '../../puzzles/LaunchSwitches'
import { useGame } from '../../game/store'
import { ExitDoor } from '../ExitDoor'
import { darkMetalMat, pipeMat, trimMat } from '../materials'
import { Crate, Shell } from '../Shell'

/** Pod bay — the last deck. The pod sits on its cradle; arming the interlock wakes it. */
export function PodBay() {
  return (
    <group>
      <Shell stripColor="#c8f0c0" />
      <ambientLight intensity={0.4} color="#a9bda9" />
      <pointLight position={[-1.6, 2.85, -0.8]} color="#e2f2dc" intensity={10} distance={16} decay={1.9} />
      <pointLight position={[2.0, 2.85, 1.2]} color="#e2f2dc" intensity={9} distance={16} decay={1.9} />
      <ExitDoor />
      <LaunchSwitches />
      <EscapePod />
      {/* Fuel lines to the cradle */}
      <mesh position={[-2.6, 2.7, 0.4]} rotation={[Math.PI / 2, 0, 0]} material={pipeMat}>
        <cylinderGeometry args={[0.08, 0.08, 4.4, 14]} />
      </mesh>
      <Crate position={[3.0, 0, 2.0]} size={[0.9, 0.7, 0.9]} rotationY={0.4} />
      <Crate position={[2.2, 0, 2.35]} size={[0.6, 0.5, 0.6]} rotationY={-0.15} />
    </group>
  )
}

/** The pod itself — thrusters glow once the interlock is armed (puzzle solved). */
function EscapePod() {
  const solved = useGame((s) => s.solved.launch)
  const thruster = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((state, dt) => {
    if (thruster.current) {
      const flicker = solved ? 2.6 + 0.8 * Math.sin(state.clock.elapsedTime * 21) : 0.15
      damp(thruster.current, 'emissiveIntensity', flicker, 0.3, dt)
    }
  })
  return (
    <group position={[-2.6, 0, -0.2]} rotation={[0, 0.25, 0]}>
      {/* Cradle */}
      {[-0.8, 0.8].map((z) => (
        <mesh key={z} position={[0, 0.3, z]} material={trimMat}>
          <boxGeometry args={[1.3, 0.6, 0.25]} />
        </mesh>
      ))}
      {/* Hull: cylinder + nose cone, lying along z */}
      <group position={[0, 1.05, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={darkMetalMat}>
          <cylinderGeometry args={[0.55, 0.55, 2.4, 20]} />
        </mesh>
        <mesh position={[0, 0, -1.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.55, 0.7, 20]} />
          <meshStandardMaterial color="#3c444f" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Viewport */}
        <mesh position={[0.42, 0.18, -0.7]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.05, 0.22, 0.32]} />
          <meshStandardMaterial color="#0d1216" emissive="#9be8ff" emissiveIntensity={0.6} />
        </mesh>
        {/* Hazard band */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.9]}>
          <cylinderGeometry args={[0.565, 0.565, 0.14, 20]} />
          <meshStandardMaterial color="#b4551e" metalness={0.4} roughness={0.6} />
        </mesh>
        {/* Thruster bell */}
        <mesh position={[0, 0, 1.35]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.4, 0.5, 18, 1, true]} />
          <meshStandardMaterial color="#22262c" metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 1.42]}>
          <sphereGeometry args={[0.22, 14, 14]} />
          <meshStandardMaterial ref={thruster} color="#ff9a3c" emissive="#ff8c1a" emissiveIntensity={0.15} />
        </mesh>
      </group>
    </group>
  )
}
