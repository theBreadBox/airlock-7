import { useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { LAUNCH_INITIAL, LAUNCH_SWITCHES } from '../game/puzzles'
import { useGame } from '../game/store'
import { darkMetalMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const SWITCH_XS = Array.from({ length: LAUNCH_SWITCHES }, (_, i) => (i - (LAUNCH_SWITCHES - 1) / 2) * 0.32)

/**
 * Pod bay — interlock puzzle. Flipping a switch also flips its neighbors'
 * lamps (1D lights-out). All five green arms the board; LAUNCH fires the pod.
 */
export function LaunchSwitches() {
  const focused = useGame((s) => s.focus === 'launch')
  const solved = useGame((s) => s.solved.launch)
  const setFocus = useGame((s) => s.setFocus)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  const [lamps, setLamps] = useState<boolean[]>([...LAUNCH_INITIAL])
  const armed = lamps.every(Boolean)

  const flip = (idx: number) => {
    if (solved) return
    sfx.key(idx)
    const next = lamps.map((v, i) => (Math.abs(i - idx) <= 1 ? !v : v))
    setLamps(next)
    if (next.every(Boolean)) {
      sfx.click()
      say('Interlock armed. LAUNCH when ready.')
    }
  }

  const launch = () => {
    if (solved) return
    if (!armed) {
      sfx.error()
      say('Launch refused — interlock lamps must all read green.')
      return
    }
    sfx.power()
    sfx.success()
    markSolved('launch')
    say('Pod away. Go.')
  }

  return (
    <group position={[1.6, 0, 2.72]} rotation={[0, Math.PI, 0]}>
      <Interactable onActivate={() => setFocus('launch')} disabled={focused}>
        {(hovered) => (
          <group>
            <mesh position={[0, 1.3, 0]} material={darkMetalMat}>
              <boxGeometry args={[2.1, 1.3, 0.3]} />
            </mesh>
            <Text position={[0, 1.82, 0.16]} fontSize={0.06} color="#c8d6e0">
              LAUNCH INTERLOCK
            </Text>
            <mesh position={[0, 1.7, 0.156]}>
              <boxGeometry args={[2.04, 0.035, 0.005]} />
              <meshStandardMaterial
                color="#9be8ff"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 1.6 : 0.5}
              />
            </mesh>
            {SWITCH_XS.map((x, i) => (
              <group key={i} position={[x - 0.35, 0, 0]}>
                {/* Lamp */}
                <mesh position={[0, 1.52, 0.17]}>
                  <boxGeometry args={[0.09, 0.05, 0.02]} />
                  <meshStandardMaterial
                    color={lamps[i] ? '#46c47a' : '#e5484d'}
                    emissive={lamps[i] ? '#46c47a' : '#e5484d'}
                    emissiveIntensity={1.8}
                  />
                </mesh>
                <SwitchLever index={i} on={lamps[i]} disabled={!focused || solved} onFlip={() => flip(i)} />
              </group>
            ))}
            <LaunchButton armed={armed} solved={solved} disabled={!focused || solved} onPress={launch} />
          </group>
        )}
      </Interactable>
    </group>
  )
}

function SwitchLever({
  index,
  on,
  disabled,
  onFlip,
}: {
  index: number
  on: boolean
  disabled: boolean
  onFlip: () => void
}) {
  const lever = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (lever.current) damp(lever.current.rotation, 'x', on ? -0.55 : 0.55, 0.15, dt)
  })
  return (
    <group position={[0, 1.18, 0.16]}>
      <Interactable onActivate={onFlip} disabled={disabled}>
        {(hovered) => (
          <group>
            <mesh material={trimMat}>
              <boxGeometry args={[0.14, 0.3, 0.05]} />
            </mesh>
            <group ref={lever}>
              <mesh position={[0, 0.09, 0.04]}>
                <boxGeometry args={[0.05, 0.2, 0.05]} />
                <meshStandardMaterial
                  color="#8a939e"
                  metalness={0.7}
                  roughness={0.3}
                  emissive="#9be8ff"
                  emissiveIntensity={hovered ? 0.7 : 0}
                />
              </mesh>
            </group>
            <Text position={[0, -0.24, 0.01]} fontSize={0.045} color="#8b96a3">
              {String(index + 1)}
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}

function LaunchButton({
  armed,
  solved,
  disabled,
  onPress,
}: {
  armed: boolean
  solved: boolean
  disabled: boolean
  onPress: () => void
}) {
  return (
    <group position={[0.72, 1.3, 0.17]}>
      <Interactable onActivate={onPress} disabled={disabled}>
        {(hovered) => (
          <group>
            <mesh material={trimMat}>
              <boxGeometry args={[0.5, 0.5, 0.04]} />
            </mesh>
            <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.07, 24]} />
              <meshStandardMaterial
                color={solved ? '#46c47a' : armed ? '#e5484d' : '#552024'}
                emissive={solved ? '#46c47a' : '#e5484d'}
                emissiveIntensity={solved ? 2 : armed ? (hovered ? 2.4 : 1.4) : 0.15}
              />
            </mesh>
            <Text position={[0, -0.33, 0]} fontSize={0.055} color={armed ? '#e8ecef' : '#8b96a3'}>
              LAUNCH
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}
