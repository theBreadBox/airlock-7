import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { ROOM } from './dimensions'
import { darkMetalMat, floorMat, trimMat, wallMat } from './materials'

/**
 * Generic deck shell: floor, ceiling, kick trim, ceiling light strips, and a
 * north wall built as three segments around the doorway hole (so the exit's
 * light burst shows through once the door opens).
 */
export function Shell({ stripsOn = true, stripColor = '#cfe6ff' }: { stripsOn?: boolean; stripColor?: string }) {
  const { w, d, h } = ROOM
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floorMat}>
        <planeGeometry args={[w, d]} />
      </mesh>
      <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkMetalMat}>
        <planeGeometry args={[w, d]} />
      </mesh>
      {/* North wall segments leaving the doorway hole */}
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
      <CeilingStrip x={-1.8} on={stripsOn} color={stripColor} />
      <CeilingStrip x={1.8} on={stripsOn} color={stripColor} />
    </group>
  )
}

function CeilingStrip({ x, on, color }: { x: number; on: boolean; color: string }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((_, dt) => {
    if (matRef.current) damp(matRef.current, 'emissiveIntensity', on ? 2.6 : 0.02, 0.6, dt)
  })
  return (
    <mesh position={[x, ROOM.h - 0.04, 0]}>
      <boxGeometry args={[0.25, 0.08, 4.6]} />
      <meshStandardMaterial ref={matRef} color="#dfe9f2" emissive={color} emissiveIntensity={0.02} />
    </mesh>
  )
}

export function Crate({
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
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#41474e" metalness={0.3} roughness={0.8} />
      </mesh>
      <mesh position={[0, h - 0.03, 0]} material={trimMat}>
        <boxGeometry args={[w + 0.04, 0.06, d + 0.04]} />
      </mesh>
    </group>
  )
}
