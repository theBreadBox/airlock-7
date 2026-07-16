import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { PUZZLE_IDS } from '../game/types'
import { selectAllSolved, selectPowerOn, useGame } from '../game/store'
import { crateMat, darkMetalMat, floorMat, pipeMat, trimMat, wallMat } from './materials'

/** Room interior: 8m (x) × 6m (z) × 3.2m (y), centered on the origin. */
const ROOM = { w: 8, d: 6, h: 3.2 }

export function Room() {
  return (
    <group>
      <Shell />
      <CeilingStrips />
      <ExitDoor />
      {/* Static set dressing */}
      <Crate position={[-2.3, 0, 2.1]} size={[0.9, 0.8, 0.9]} />
      <Crate position={[-1.35, 0, 2.3]} size={[0.7, 0.55, 0.7]} rotationY={0.35} />
      <Crate position={[2.6, 0, 1.9]} size={[0.8, 0.65, 0.8]} rotationY={-0.2} />
      <Pipes />
    </group>
  )
}

function Shell() {
  const { w, d, h } = ROOM
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floorMat}>
        <planeGeometry args={[w, d]} />
      </mesh>
      <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkMetalMat}>
        <planeGeometry args={[w, d]} />
      </mesh>
      {/* North wall is three segments leaving a doorway hole, so the exit's
          light burst shows through once the airlock panels slide apart. */}
      <mesh position={[-(w / 4 + 0.36), h / 2, -d / 2]} material={wallMat}>
        <planeGeometry args={[w / 2 - 0.72, h]} />
      </mesh>
      <mesh position={[w / 4 + 0.36, h / 2, -d / 2]} material={wallMat}>
        <planeGeometry args={[w / 2 - 0.72, h]} />
      </mesh>
      <mesh position={[0, 2.38 + (h - 2.38) / 2, -d / 2]} material={wallMat}>
        <planeGeometry args={[1.44, h - 2.38]} />
      </mesh>
      {/* South, west, east */}
      <mesh position={[0, h / 2, d / 2]} rotation={[0, Math.PI, 0]} material={wallMat}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={wallMat}>
        <planeGeometry args={[d, h]} />
      </mesh>
      <mesh position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={wallMat}>
        <planeGeometry args={[d, h]} />
      </mesh>
      {/* Kick trim along each wall base */}
      <mesh position={[0, 0.09, -d / 2 + 0.05]} material={trimMat}>
        <boxGeometry args={[w, 0.18, 0.1]} />
      </mesh>
      <mesh position={[0, 0.09, d / 2 - 0.05]} material={trimMat}>
        <boxGeometry args={[w, 0.18, 0.1]} />
      </mesh>
      <mesh position={[-w / 2 + 0.05, 0.09, 0]} material={trimMat}>
        <boxGeometry args={[0.1, 0.18, d]} />
      </mesh>
      <mesh position={[w / 2 - 0.05, 0.09, 0]} material={trimMat}>
        <boxGeometry args={[0.1, 0.18, d]} />
      </mesh>
    </group>
  )
}

/** Ceiling light strips whose glow tracks main power (real light comes from Lighting.tsx). */
function CeilingStrips() {
  return (
    <group>
      <CeilingStrip x={-1.8} />
      <CeilingStrip x={1.8} />
    </group>
  )
}

function CeilingStrip({ x }: { x: number }) {
  const powerOn = useGame(selectPowerOn)
  const matRef = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((_, dt) => {
    if (matRef.current) damp(matRef.current, 'emissiveIntensity', powerOn ? 2.6 : 0.02, 0.6, dt)
  })
  return (
    <mesh position={[x, ROOM.h - 0.04, 0]}>
      <boxGeometry args={[0.25, 0.08, 4.6]} />
      <meshStandardMaterial ref={matRef} color="#dfe9f2" emissive="#cfe6ff" emissiveIntensity={0.02} />
    </mesh>
  )
}

function Crate({
  position,
  size,
  rotationY = 0,
}: {
  position: [number, number, number]
  size: [number, number, number]
  rotationY?: number
}) {
  const [w, h, d] = size
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, h / 2, 0]} material={crateMat}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      <mesh position={[0, h - 0.03, 0]} material={trimMat}>
        <boxGeometry args={[w + 0.04, 0.06, d + 0.04]} />
      </mesh>
    </group>
  )
}

/** Pipe run along the south wall, above the valve console. */
function Pipes() {
  const { d } = ROOM
  return (
    <group position={[0, 0, d / 2 - 0.18]}>
      {[2.35, 2.6].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} material={pipeMat}>
          <cylinderGeometry args={[i === 0 ? 0.09 : 0.06, i === 0 ? 0.09 : 0.06, 7.6, 16]} />
        </mesh>
      ))}
      {/* Vertical feed dropping beside the valve console (kept clear of its sightline) */}
      <mesh position={[1.85, 1.55, 0.02]} material={pipeMat}>
        <cylinderGeometry args={[0.06, 0.06, 1.7, 16]} />
      </mesh>
    </group>
  )
}

/**
 * Airlock exit. Four status lamps (one per puzzle) sit above the door; panels
 * slide apart once everything is solved, revealing a blown-out bright exit.
 */
function ExitDoor() {
  const allSolved = useGame(selectAllSolved)
  const solved = useGame((s) => s.solved)
  const leftRef = useRef<THREE.Mesh>(null)
  const rightRef = useRef<THREE.Mesh>(null)

  useFrame((_, dt) => {
    if (!leftRef.current || !rightRef.current) return
    damp(leftRef.current.position, 'x', allSolved ? -1.16 : -0.36, 0.9, dt)
    damp(rightRef.current.position, 'x', allSolved ? 1.16 : 0.36, 0.9, dt)
  })

  const z = -ROOM.d / 2
  return (
    <group position={[0, 0, z]}>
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
      {/* One status lamp per puzzle, red → green as each is solved */}
      {PUZZLE_IDS.map((id, i) => (
        <mesh key={id} position={[-0.45 + i * 0.3, 2.5, 0.26]}>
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
