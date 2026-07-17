import { useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { VALVE_INITIAL, VALVE_MATRIX, VALVE_STEPS, VALVE_TARGET } from '../game/puzzles'
import { useGame } from '../game/store'
import { darkMetalMat, pipeMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const WHEEL_XS = [-0.75, 0, 0.75]

/** Current reading of gauge j given cumulative wheel turns. */
const gaugeValue = (gauge: number, turns: number[]) =>
  (VALVE_INITIAL[gauge] +
    VALVE_MATRIX[gauge].reduce((sum, weight, wheel) => sum + weight * turns[wheel], 0)) %
  VALVE_STEPS

/**
 * Deck 3 — manifold puzzle. Three wheels, three gauges; every wheel feeds two
 * gauges (VALVE_MATRIX), so the player has to reason about the coupling, not
 * just line each one up. All gauges on the marked band = solved.
 */
export function PressureValves() {
  const focused = useGame((s) => s.focus === 'valves')
  const solved = useGame((s) => s.solved.valves)
  const setFocus = useGame((s) => s.setFocus)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  const [turns, setTurns] = useState<number[]>([0, 0, 0])

  const turn = (wheel: number) => {
    sfx.click()
    const next = turns.map((t, i) => (i === wheel ? t + 1 : t))
    setTurns(next)
    if ([0, 1, 2].every((g) => gaugeValue(g, next) === VALVE_TARGET)) {
      sfx.success()
      markSolved('valves')
      say('Manifold balanced. Bulkhead pressure releasing.')
    }
  }

  return (
    <group position={[0, 0, 2.72]} rotation={[0, Math.PI, 0]}>
      <Interactable onActivate={() => setFocus('valves')} disabled={focused}>
        {(hovered) => (
          <group>
            {/* Manifold body + gauge riser */}
            <mesh position={[0, 0.62, 0]} material={darkMetalMat}>
              <boxGeometry args={[2.3, 1.24, 0.5]} />
            </mesh>
            <mesh position={[0, 1.7, -0.12]} material={darkMetalMat}>
              <boxGeometry args={[2.3, 0.9, 0.12]} />
            </mesh>
            <Text position={[0, 0.35, 0.26]} fontSize={0.055} color="#c8d6e0">
              MANIFOLD CONTROL
            </Text>
            <mesh position={[0, 1.28, 0.252]}>
              <boxGeometry args={[2.24, 0.04, 0.005]} />
              <meshStandardMaterial
                color="#9be8ff"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 1.6 : 0.5}
              />
            </mesh>
            {WHEEL_XS.map((x, i) => (
              <Wheel key={x} x={x} turns={turns[i]} disabled={!focused || solved} onTurn={() => turn(i)} />
            ))}
            {WHEEL_XS.map((x, g) => (
              <Gauge key={x} x={x} value={gaugeValue(g, turns)} solved={solved} index={g} />
            ))}
          </group>
        )}
      </Interactable>
    </group>
  )
}

function Wheel({
  x,
  turns,
  disabled,
  onTurn,
}: {
  x: number
  turns: number
  disabled: boolean
  onTurn: () => void
}) {
  const spinner = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (spinner.current) damp(spinner.current.rotation, 'z', -turns * (Math.PI / 3), 0.2, dt)
  })
  return (
    <group position={[x, 0.85, 0.28]}>
      <Interactable onActivate={onTurn} disabled={disabled}>
        {(hovered) => (
          <group ref={spinner}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2, 0.035, 12, 24]} />
              <meshStandardMaterial
                color="#8a4a1f"
                metalness={0.6}
                roughness={0.4}
                emissive="#ffb454"
                emissiveIntensity={hovered ? 0.7 : 0.12}
              />
            </mesh>
            {/* Spokes — make rotation visible */}
            {[0, Math.PI / 2].map((r) => (
              <mesh key={r} rotation={[0, 0, r]}>
                <boxGeometry args={[0.38, 0.03, 0.03]} />
                <meshStandardMaterial color="#6b3a1a" metalness={0.6} roughness={0.4} />
              </mesh>
            ))}
            <mesh material={trimMat}>
              <cylinderGeometry args={[0.05, 0.05, 0.1, 10]} />
            </mesh>
          </group>
        )}
      </Interactable>
    </group>
  )
}

/** Vertical 8-segment gauge; the lit segment is the reading, the bracket is the target band. */
function Gauge({ x, value, solved, index }: { x: number; value: number; solved: boolean; index: number }) {
  const segH = 0.075
  return (
    <group position={[x, 1.42, -0.05]}>
      <mesh position={[0, (VALVE_STEPS * segH) / 2, 0]} material={pipeMat}>
        <boxGeometry args={[0.2, VALVE_STEPS * segH + 0.06, 0.04]} />
      </mesh>
      {Array.from({ length: VALVE_STEPS }, (_, i) => (
        <mesh key={i} position={[0, 0.06 + i * segH, 0.025]}>
          <boxGeometry args={[0.13, segH - 0.02, 0.01]} />
          <meshStandardMaterial
            color={i === value ? (solved ? '#46c47a' : '#e8ecef') : '#14171b'}
            emissive={i === value ? (solved ? '#46c47a' : '#e8ecef') : '#000000'}
            emissiveIntensity={i === value ? 1.8 : 0}
          />
        </mesh>
      ))}
      {/* Target band bracket */}
      <mesh position={[0.13, 0.06 + VALVE_TARGET * segH, 0.025]}>
        <boxGeometry args={[0.035, segH + 0.02, 0.012]} />
        <meshStandardMaterial color="#46c47a" emissive="#46c47a" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[-0.13, 0.06 + VALVE_TARGET * segH, 0.025]}>
        <boxGeometry args={[0.035, segH + 0.02, 0.012]} />
        <meshStandardMaterial color="#46c47a" emissive="#46c47a" emissiveIntensity={1.2} />
      </mesh>
      <Text position={[0, -0.09, 0.03]} fontSize={0.05} color="#8b96a3">
        {`G${index + 1}`}
      </Text>
    </group>
  )
}
