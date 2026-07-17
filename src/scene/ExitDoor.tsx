import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { selectLevel, selectLevelComplete, useGame } from '../game/store'
import { ROOM } from './dimensions'
import { darkMetalMat, trimMat } from './materials'

/**
 * The current deck's exit (north wall). One status lamp per puzzle in the
 * level, red → green as each solves; panels slide apart when the level's
 * puzzle set is complete, revealing a blown-out bright exit.
 */
export function ExitDoor() {
  const level = useGame(selectLevel)
  const open = useGame(selectLevelComplete)
  const solved = useGame((s) => s.solved)
  const leftRef = useRef<THREE.Mesh>(null)
  const rightRef = useRef<THREE.Mesh>(null)

  useFrame((_, dt) => {
    if (!leftRef.current || !rightRef.current) return
    damp(leftRef.current.position, 'x', open ? -1.16 : -0.36, 0.9, dt)
    damp(rightRef.current.position, 'x', open ? 1.16 : 0.36, 0.9, dt)
  })

  const lampCount = level.puzzles.length
  return (
    <group position={[0, 0, -ROOM.d / 2]}>
      {/* Light burst behind the doorway */}
      <mesh position={[0, 1.3, -0.18]}>
        <planeGeometry args={[1.5, 2.5]} />
        <meshStandardMaterial color="#ffffff" emissive="#e8f4ff" emissiveIntensity={5} />
      </mesh>
      {/* Frame */}
      <mesh position={[0, 2.5, 0.09]} material={trimMat}>
        <boxGeometry args={[1.9, 0.24, 0.3]} />
      </mesh>
      {[-0.83, 0.83].map((x) => (
        <mesh key={x} position={[x, 1.2, 0.09]} material={trimMat}>
          <boxGeometry args={[0.24, 2.4, 0.3]} />
        </mesh>
      ))}
      {/* Sliding panels */}
      <mesh ref={leftRef} position={[-0.36, 1.19, 0.06]} material={darkMetalMat}>
        <boxGeometry args={[0.72, 2.38, 0.12]} />
      </mesh>
      <mesh ref={rightRef} position={[0.36, 1.19, 0.06]} material={darkMetalMat}>
        <boxGeometry args={[0.72, 2.38, 0.12]} />
      </mesh>
      {/* One status lamp per puzzle in this deck */}
      {level.puzzles.map((id, i) => (
        <mesh key={id} position={[(i - (lampCount - 1) / 2) * 0.3, 2.5, 0.26]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial
            color={solved[id] ? '#46c47a' : '#e5484d'}
            emissive={solved[id] ? '#46c47a' : '#e5484d'}
            emissiveIntensity={2.2}
          />
        </mesh>
      ))}
    </group>
  )
}
