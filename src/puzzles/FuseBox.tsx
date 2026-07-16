import { useRef } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { selectPowerOn, useGame } from '../game/store'
import { darkMetalMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const SLOT_XS = [-0.2, 0, 0.2]
const EMPTY_SLOT = 1

/**
 * Puzzle 2 — the fuse box. Two sockets are populated; the middle one is empty.
 * Seating the fuse from the locker restores main power, which gates the two
 * remaining stations. Solving this IS the power flag (see selectPowerOn).
 */
export function FuseBox() {
  const focused = useGame((s) => s.focus === 'fuse')
  const powerOn = useGame(selectPowerOn)
  const setFocus = useGame((s) => s.setFocus)

  return (
    <group position={[3.94, 0, -0.8]} rotation={[0, -Math.PI / 2, 0]}>
      <Interactable onActivate={() => setFocus('fuse')} disabled={focused}>
        {(hovered) => (
          <group>
            {/* Cabinet */}
            <mesh position={[0, 1.5, 0.12]} material={darkMetalMat}>
              <boxGeometry args={[0.72, 0.92, 0.24]} />
            </mesh>
            <Text position={[0, 1.86, 0.25]} fontSize={0.05} color="#c8d6e0">
              MAIN POWER
            </Text>
            {/* Hover glow frame */}
            <mesh position={[0, 1.5, 0.245]}>
              <boxGeometry args={[0.66, 0.86, 0.005]} />
              <meshStandardMaterial
                color="#141519"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 0.35 : 0.05}
              />
            </mesh>
            {SLOT_XS.map((x, i) => (
              <FuseSlot key={x} x={x} empty={i === EMPTY_SLOT} focused={focused} />
            ))}
            <StatusLamp />
            <Lever />
            {/* Hanging service cables */}
            <mesh position={[-0.18, 0.72, 0.18]} rotation={[0.35, 0, 0.2]} material={trimMat}>
              <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
            </mesh>
            <mesh position={[0.02, 0.68, 0.2]} rotation={[0.5, 0, -0.15]} material={trimMat}>
              <cylinderGeometry args={[0.015, 0.015, 0.6, 8]} />
            </mesh>
            {!powerOn && (
              <Text position={[0, 1.14, 0.25]} fontSize={0.045} color="#e5484d">
                FAULT: F2
              </Text>
            )}
          </group>
        )}
      </Interactable>
    </group>
  )
}

function FuseSlot({ x, empty, focused }: { x: number; empty: boolean; focused: boolean }) {
  const powerOn = useGame(selectPowerOn)
  const consumeItem = useGame((s) => s.consumeItem)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  const filled = !empty || powerOn

  const seat = () => {
    if (consumeItem('fuse')) {
      sfx.power()
      markSolved('fuse')
      say('Fuse seated. Main power restored.')
    } else {
      sfx.error()
      say('An empty 30A socket. Something fuse-shaped would fit.')
    }
  }

  return (
    <group position={[x, 1.55, 0.245]}>
      {/* Socket housing */}
      <mesh material={trimMat}>
        <boxGeometry args={[0.15, 0.36, 0.05]} />
      </mesh>
      {filled ? (
        <mesh position={[0, 0, 0.03]}>
          <cylinderGeometry args={[0.04, 0.04, 0.26, 10]} />
          <meshStandardMaterial
            color="#ffb454"
            emissive="#ff8c1a"
            emissiveIntensity={powerOn ? 1.2 : 0.25}
          />
        </mesh>
      ) : (
        <Interactable onActivate={seat} disabled={!focused}>
          {(hovered) => (
            <mesh position={[0, 0, 0.015]}>
              <boxGeometry args={[0.09, 0.28, 0.04]} />
              <meshStandardMaterial
                color="#0b0d10"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 0.8 : 0.1}
              />
            </mesh>
          )}
        </Interactable>
      )}
    </group>
  )
}

function StatusLamp() {
  const powerOn = useGame(selectPowerOn)
  return (
    <mesh position={[0.26, 1.86, 0.25]}>
      <sphereGeometry args={[0.035, 12, 12]} />
      <meshStandardMaterial
        color={powerOn ? '#46c47a' : '#e5484d'}
        emissive={powerOn ? '#46c47a' : '#e5484d'}
        emissiveIntensity={2}
      />
    </mesh>
  )
}

/** Side breaker lever that throws itself when power comes back. */
function Lever() {
  const powerOn = useGame(selectPowerOn)
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (ref.current) damp(ref.current.rotation, 'x', powerOn ? -0.7 : 0.7, 0.4, dt)
  })
  return (
    <group ref={ref} position={[0.42, 1.5, 0.12]}>
      <mesh position={[0, 0.09, 0]} material={trimMat}>
        <boxGeometry args={[0.05, 0.24, 0.05]} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshStandardMaterial color="#e5484d" />
      </mesh>
    </group>
  )
}
