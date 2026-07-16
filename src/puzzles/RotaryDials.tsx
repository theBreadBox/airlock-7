import { useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { BUTTON_HEX, DIAL_INITIAL, DIAL_STEPS, DIAL_TARGET, GAUGE_BANDS } from '../game/puzzles'
import { selectPowerOn, useGame } from '../game/store'
import { darkMetalMat, pipeMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const DIAL_XS = [-0.42, 0, 0.42]

/**
 * Angle of a dial arrow for a given position index. The etched reference
 * plate and the live dials both render through this, so the visual target
 * always matches the check even if the convention changes.
 */
const dialAngle = (position: number) => -position * ((Math.PI * 2) / DIAL_STEPS)

/**
 * Puzzle 3 — valve console. Each click advances a dial one step clockwise;
 * match all three arrows to the etched maintenance plate above. Solving
 * drives the pressure gauge needle onto the white band — the missing 5th
 * color for the sequence panel.
 */
export function RotaryDials() {
  const focused = useGame((s) => s.focus === 'dials')
  const solved = useGame((s) => s.solved.dials)
  const powerOn = useGame(selectPowerOn)
  const setFocus = useGame((s) => s.setFocus)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  /** Cumulative clicks per dial (not modulo) so the mesh spins monotonically. */
  const [clicks, setClicks] = useState<number[]>([...DIAL_INITIAL])

  const turn = (i: number) => {
    if (!powerOn) {
      sfx.error()
      say('Dead console. No power.')
      return
    }
    sfx.click()
    const next = clicks.map((c, j) => (j === i ? c + 1 : c))
    setClicks(next)
    if (next.every((c, j) => c % DIAL_STEPS === DIAL_TARGET[j])) {
      sfx.success()
      markSolved('dials')
      say('Valves aligned. Pressure gauge is live.')
    }
  }

  return (
    <group position={[0.6, 0, 2.72]} rotation={[0, Math.PI, 0]}>
      <Interactable onActivate={() => setFocus('dials')} disabled={focused}>
        {(hovered) => (
          <group>
            {/* Console body + riser */}
            <mesh position={[0, 0.65, 0]} material={darkMetalMat}>
              <boxGeometry args={[1.5, 1.3, 0.5]} />
            </mesh>
            <mesh position={[0, 1.5, -0.16]} material={darkMetalMat}>
              <boxGeometry args={[1.5, 0.44, 0.1]} />
            </mesh>
            <Text position={[0, 0.62, 0.26]} fontSize={0.05} color="#c8d6e0">
              VALVE CONTROL
            </Text>
            <mesh position={[0, 1.24, 0.252]}>
              <boxGeometry args={[1.44, 0.04, 0.005]} />
              <meshStandardMaterial
                color="#9be8ff"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 1.6 : powerOn ? 0.5 : 0.08}
              />
            </mesh>
            {DIAL_XS.map((x, i) => (
              <Dial
                key={x}
                x={x}
                clicks={clicks[i]}
                disabled={!focused || solved}
                onTurn={() => turn(i)}
              />
            ))}
            <Gauge solved={solved} powerOn={powerOn} />
          </group>
        )}
      </Interactable>
      <EtchedPlate />
    </group>
  )
}

function Dial({
  x,
  clicks,
  disabled,
  onTurn,
}: {
  x: number
  clicks: number
  disabled: boolean
  onTurn: () => void
}) {
  const spinner = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (spinner.current) damp(spinner.current.rotation, 'z', dialAngle(clicks), 0.18, dt)
  })
  return (
    <group position={[x, 0.95, 0.25]}>
      {/* Fixed 12-o'clock reference notch */}
      <mesh position={[0, 0.22, 0.01]} material={trimMat}>
        <boxGeometry args={[0.03, 0.05, 0.02]} />
      </mesh>
      <Interactable onActivate={onTurn} disabled={disabled}>
        {(hovered) => (
          <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.07, 24]} />
              <meshStandardMaterial
                color="#39414b"
                metalness={0.7}
                roughness={0.35}
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 0.4 : 0}
              />
            </mesh>
            <group ref={spinner} rotation={[0, 0, dialAngle(clicks)]}>
              <mesh position={[0, 0.09, 0.045]}>
                <boxGeometry args={[0.035, 0.13, 0.02]} />
                <meshStandardMaterial color="#ffb454" emissive="#ff8c1a" emissiveIntensity={0.7} />
              </mesh>
            </group>
          </group>
        )}
      </Interactable>
    </group>
  )
}

/** Etched maintenance plate on the wall above — the always-visible target. */
function EtchedPlate() {
  return (
    <group position={[0, 2.0, -0.26]}>
      <mesh material={pipeMat}>
        <boxGeometry args={[0.9, 0.34, 0.03]} />
      </mesh>
      <Text position={[0, 0.11, 0.02]} fontSize={0.045} color="#8b96a3">
        VALVE REF ⌁ MAINT
      </Text>
      {DIAL_TARGET.map((target, i) => (
        <group key={i} position={[(i - 1) * 0.26, -0.05, 0.02]}>
          <mesh>
            <torusGeometry args={[0.075, 0.008, 8, 32]} />
            <meshStandardMaterial color="#8b96a3" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Same angle formula as the live dials */}
          <group rotation={[0, 0, dialAngle(target)]}>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.014, 0.07, 0.01]} />
              <meshStandardMaterial color="#c8d6e0" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
          {/* 12-o'clock notch matching the consoles */}
          <mesh position={[0, 0.095, 0]}>
            <boxGeometry args={[0.012, 0.025, 0.01]} />
            <meshStandardMaterial color="#c8d6e0" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/**
 * Pressure gauge with five colored bands. When the dials are solved the
 * needle sweeps onto the final band — revealing the burned 5th wire's color.
 */
function Gauge({ solved, powerOn }: { solved: boolean; powerOn: boolean }) {
  const isSignal = (i: number) => i === GAUGE_BANDS.length - 1
  return (
    <group position={[0, 1.52, -0.1]}>
      {GAUGE_BANDS.map((color, i) => (
        <mesh key={color}>
          <ringGeometry
            args={[0.1, 0.15, 12, 1, Math.PI - (i + 1) * (Math.PI / GAUGE_BANDS.length), Math.PI / GAUGE_BANDS.length]}
          />
          <meshStandardMaterial
            color={BUTTON_HEX[color]}
            emissive={BUTTON_HEX[color]}
            // Once the valves align, only the signal band lights up — that
            // blaze of white IS the burned 5th wire's color.
            emissiveIntensity={solved ? (isSignal(i) ? 2.4 : 0.15) : powerOn ? 0.3 : 0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {/* Explicit readout once live, for players who don't parse the glow. */}
      <Text position={[0, -0.09, 0.02]} fontSize={0.038} color={solved ? '#e8ecef' : '#8b96a3'}>
        {solved ? `SIG-5 : ${GAUGE_BANDS[GAUGE_BANDS.length - 1].toUpperCase()}` : 'OVERRIDE SIG-5'}
      </Text>
    </group>
  )
}
