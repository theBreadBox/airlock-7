import { useEffect, useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { TURBINE_LOCKS, TURBINE_SPEEDS, TURBINE_WINDOW } from '../game/puzzles'
import { useGame } from '../game/store'
import { darkMetalMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

/** Signed shortest angular distance a→b. */
const angDist = (a: number, b: number) => {
  const d = (b - a + Math.PI * 3) % (Math.PI * 2) - Math.PI
  return Math.abs(d)
}

/**
 * Deck 2 — timing puzzle. A sweep line spins around the rotor dial; press
 * ENGAGE while it crosses the green arc. Three locks, each faster than the
 * last. Misses buzz but never reset progress (tension without frustration).
 *
 * The sweep angle lives in a ref and is used for BOTH the visual rotation and
 * the hit test, so what you see is exactly what is checked. The arc is drawn
 * in the same local frame, so any parent mirroring affects both identically.
 */
export function TurbineSync() {
  const focused = useGame((s) => s.focus === 'turbine')
  const solved = useGame((s) => s.solved.turbine)
  const setFocus = useGame((s) => s.setFocus)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  const [locks, setLocks] = useState(0)
  const [missFlash, setMissFlash] = useState(false)
  const sweep = useRef(Math.PI) // start opposite the zone
  /** Ref mirror of `locks` so rapid presses inside one frame can't double-count. */
  const locksRef = useRef(0)
  const spinner = useRef<THREE.Group>(null)
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useFrame((_, dt) => {
    if (!solved) sweep.current = (sweep.current + TURBINE_SPEEDS[Math.min(locks, TURBINE_LOCKS - 1)] * dt) % (Math.PI * 2)
    if (spinner.current) spinner.current.rotation.z = sweep.current
  })

  const engage = () => {
    if (solved) return
    // Zone center is local angle 0: the sweep line rests inside the arc at rotation 0.
    if (angDist(sweep.current, 0) <= TURBINE_WINDOW) {
      const next = Math.min(locksRef.current + 1, TURBINE_LOCKS)
      locksRef.current = next
      setLocks(next)
      if (next >= TURBINE_LOCKS) {
        sfx.success()
        markSolved('turbine')
        say('Rotor stabilized. Bulkhead releasing.')
      } else {
        sfx.key(next + 4)
        say(`Stabilizer ${next}/${TURBINE_LOCKS} locked. Rotor accelerating.`)
      }
    } else {
      sfx.error()
      setMissFlash(true)
      clearTimeout(flashTimer.current)
      flashTimer.current = setTimeout(() => setMissFlash(false), 280)
    }
  }

  // SPACE/ENTER also fire while focused — kinder for a timing puzzle than
  // pixel-hunting the button, and it keeps the station keyboard-accessible.
  const engageRef = useRef(engage)
  engageRef.current = engage
  useEffect(() => {
    if (!focused) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        useGame.getState().bumpInteractions()
        engageRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(flashTimer.current)
    }
  }, [focused])

  return (
    <group position={[-0.2, 0, 2.78]} rotation={[0, Math.PI, 0]}>
      <Interactable onActivate={() => setFocus('turbine')} disabled={focused}>
        {(hovered) => (
          <group>
            {/* Console slab */}
            <mesh position={[0, 1.35, 0]} material={darkMetalMat}>
              <boxGeometry args={[1.9, 2.2, 0.24]} />
            </mesh>
            <Text position={[0, 2.28, 0.13]} fontSize={0.06} color="#c8d6e0">
              ROTOR SYNC
            </Text>
            <mesh position={[0, 2.16, 0.126]}>
              <boxGeometry args={[1.84, 0.035, 0.005]} />
              <meshStandardMaterial
                color="#9be8ff"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 1.6 : 0.5}
              />
            </mesh>
            {/* Dial */}
            <group position={[0, 1.55, 0.14]}>
              <mesh>
                <ringGeometry args={[0.5, 0.54, 48]} />
                <meshStandardMaterial
                  color={missFlash ? '#e5484d' : '#39414b'}
                  emissive="#e5484d"
                  emissiveIntensity={missFlash ? 1.6 : 0}
                  metalness={0.7}
                  roughness={0.35}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Green target arc, centered on local angle 0 (+x) */}
              <mesh>
                <ringGeometry args={[0.42, 0.5, 24, 1, -TURBINE_WINDOW, TURBINE_WINDOW * 2]} />
                <meshStandardMaterial
                  color="#46c47a"
                  emissive="#46c47a"
                  emissiveIntensity={solved ? 2.2 : 1.1}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Sweep line along local +x, rotated by the shared sweep angle */}
              <group ref={spinner}>
                <mesh position={[0.25, 0, 0.01]}>
                  <boxGeometry args={[0.5, 0.02, 0.01]} />
                  <meshStandardMaterial
                    color="#e8ecef"
                    emissive={solved ? '#46c47a' : '#e8ecef'}
                    emissiveIntensity={2}
                  />
                </mesh>
              </group>
              <mesh material={trimMat}>
                <cylinderGeometry args={[0.05, 0.05, 0.06, 12]} />
              </mesh>
            </group>
            {/* Lock LEDs */}
            {Array.from({ length: TURBINE_LOCKS }, (_, i) => (
              <mesh key={i} position={[-0.25 + i * 0.25, 0.82, 0.13]}>
                <sphereGeometry args={[0.04, 12, 12]} />
                <meshStandardMaterial
                  color={i < locks || solved ? '#46c47a' : '#20262d'}
                  emissive={i < locks || solved ? '#46c47a' : '#000000'}
                  emissiveIntensity={2}
                />
              </mesh>
            ))}
            <EngageButton disabled={!focused || solved} onPress={engage} />
          </group>
        )}
      </Interactable>
    </group>
  )
}

function EngageButton({ disabled, onPress }: { disabled: boolean; onPress: () => void }) {
  return (
    <group position={[0, 0.5, 0.14]}>
      <Interactable onActivate={onPress} disabled={disabled}>
        {(hovered) => (
          <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
              <meshStandardMaterial
                color="#e5484d"
                emissive="#e5484d"
                emissiveIntensity={hovered ? 1.8 : 0.5}
              />
            </mesh>
            <Text position={[0, -0.24, 0]} fontSize={0.05} color="#c8d6e0">
              ENGAGE
            </Text>
            <Text position={[0, -0.32, 0]} fontSize={0.035} color="#8b96a3">
              CLICK · SPACE
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}
