import { useRef } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { BUTTON_HEX, KEYPAD_CLUES, SEQUENCE_SOLUTION } from '../game/puzzles'
import { selectPowerOn, useGame } from '../game/store'
import type { ButtonColor } from '../game/types'
import { Interactable } from './Interactable'

/**
 * In-world clue props. Everything here renders FROM the constants in
 * puzzles.ts, so clues can never disagree with the actual checks.
 */
export function Clues() {
  return (
    <group>
      {/* Keypad code plates: position numeral + digit, scattered on all four sides */}
      <CluePlate clue={KEYPAD_CLUES[0]} position={[-3.94, 1.9, 1.4]} rotationY={Math.PI / 2} />
      <CluePlate clue={KEYPAD_CLUES[1]} position={[-2.3, 0.83, 1.68]} rotationY={0.0} onCrate />
      <CluePlate clue={KEYPAD_CLUES[2]} position={[1.7, 2.05, 2.77]} rotationY={Math.PI} />
      <CluePlate clue={KEYPAD_CLUES[3]} position={[3.1, 1.75, -2.94]} rotationY={0} />
      <WiringDiagram />
    </group>
  )
}

function CluePlate({
  clue,
  position,
  rotationY,
  onCrate = false,
}: {
  clue: (typeof KEYPAD_CLUES)[number]
  position: [number, number, number]
  rotationY: number
  onCrate?: boolean
}) {
  const say = useGame((s) => s.say)
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactable onActivate={() => say(`Stamped plate — position ${clue.numeral}, digit ${clue.digit}.`)}>
        {(hovered) => (
          <group>
            <mesh>
              <boxGeometry args={[0.34, 0.2, 0.02]} />
              <meshStandardMaterial
                color={onCrate ? '#565d66' : '#4a525c'}
                metalness={0.7}
                roughness={0.35}
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 0.5 : 0.18}
              />
            </mesh>
            <Text position={[-0.06, 0, 0.015]} fontSize={0.09} color="#c8d6e0" anchorX="center">
              {clue.numeral}
            </Text>
            <Text position={[0.09, 0, 0.015]} fontSize={0.12} color="#ffb454" anchorX="center">
              {clue.digit}
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}

/**
 * Airlock override wiring diagram (east wall). Dead until power is restored;
 * then wires 1–4 glow in solution order and the burned 5th says SEE GAUGE.
 */
function WiringDiagram() {
  const powerOn = useGame(selectPowerOn)
  const setFocus = useGame((s) => s.setFocus)
  const focused = useGame((s) => s.focus === 'wiring')

  return (
    <group position={[3.96, 1.5, 0.9]} rotation={[0, -Math.PI / 2, 0]}>
      <Interactable onActivate={() => setFocus('wiring')} disabled={focused}>
        {(hovered) => (
          <group>
            <mesh>
              <boxGeometry args={[0.95, 0.85, 0.04]} />
              <meshStandardMaterial
                color="#1d2127"
                metalness={0.5}
                roughness={0.5}
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 0.25 : 0}
              />
            </mesh>
            <Text position={[0, 0.33, 0.025]} fontSize={0.06} color={powerOn ? '#9be8ff' : '#3a414a'}>
              AIRLOCK OVERRIDE
            </Text>
            {powerOn ? (
              SEQUENCE_SOLUTION.map((color, i) => <WireRow key={i} index={i} color={color} />)
            ) : (
              <Text position={[0, -0.05, 0.025]} fontSize={0.07} color="#3a414a">
                NO SIGNAL
              </Text>
            )}
          </group>
        )}
      </Interactable>
    </group>
  )
}

function WireRow({ index, color }: { index: number; color: ButtonColor }) {
  const burned = index === SEQUENCE_SOLUTION.length - 1
  const y = 0.18 - index * 0.11
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  // Wires fade in when the diagram first powers up.
  useFrame((_, dt) => {
    if (glow.current) damp(glow.current, 'emissiveIntensity', burned ? 0 : 1.6, 0.8, dt)
  })
  return (
    <group position={[0, y, 0.025]}>
      <Text position={[-0.36, 0, 0]} fontSize={0.07} color="#c8d6e0">
        {String(index + 1)}
      </Text>
      <mesh position={[0.02, 0, 0]}>
        <boxGeometry args={[0.52, 0.03, 0.01]} />
        <meshStandardMaterial
          ref={glow}
          color={burned ? '#15181c' : BUTTON_HEX[color]}
          emissive={burned ? '#000000' : BUTTON_HEX[color]}
          emissiveIntensity={0}
        />
      </mesh>
      {burned && (
        <Text position={[0.02, 0, 0.01]} fontSize={0.055} color="#ffb454">
          ✕ SEE GAUGE
        </Text>
      )}
    </group>
  )
}
