import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { selectPowerOn, useGame } from '../../game/store'
import { KeypadLock } from '../../puzzles/KeypadLock'
import { FuseBox } from '../../puzzles/FuseBox'
import { RotaryDials } from '../../puzzles/RotaryDials'
import { SequencePanel } from '../../puzzles/SequencePanel'
import { Clues } from '../Clues'
import { ExitDoor } from '../ExitDoor'
import { pipeMat } from '../materials'
import { ROOM } from '../dimensions'
import { Crate, Shell } from '../Shell'

/** Deck 4 — the original airlock room: four puzzles, power-gated lighting arc. */
export function MaintenanceBay() {
  const powerOn = useGame(selectPowerOn)
  return (
    <group>
      <Shell stripsOn={powerOn} />
      <Lights />
      <ExitDoor />
      <Clues />
      <KeypadLock />
      <FuseBox />
      <RotaryDials />
      <SequencePanel />
      {/* Set dressing */}
      <Crate position={[-2.3, 0, 2.1]} size={[0.9, 0.8, 0.9]} />
      <Crate position={[-1.35, 0, 2.3]} size={[0.7, 0.55, 0.7]} rotationY={0.35} />
      <Crate position={[2.6, 0, 1.9]} size={[0.8, 0.65, 0.8]} rotationY={-0.2} />
      <Pipes />
    </group>
  )
}

/**
 * Two lighting states driven by the power flag:
 *  - emergency: near-black ambient + flickering red service lights
 *  - powered:   cool white ceiling lights, red drops to a pilot glow
 */
function Lights() {
  const powerOn = useGame(selectPowerOn)
  const ambient = useRef<THREE.AmbientLight>(null)
  const emergency = useRef<THREE.PointLight>(null)
  const emergencyB = useRef<THREE.PointLight>(null)
  const mainA = useRef<THREE.PointLight>(null)
  const mainB = useRef<THREE.PointLight>(null)

  useFrame((state, dt) => {
    if (!ambient.current || !emergency.current || !emergencyB.current || !mainA.current || !mainB.current) return
    damp(ambient.current, 'intensity', powerOn ? 0.5 : 0.3, 0.6, dt)
    damp(mainA.current, 'intensity', powerOn ? 14 : 0, 0.6, dt)
    damp(mainB.current, 'intensity', powerOn ? 12 : 0, 0.6, dt)
    const flicker = 0.82 + 0.18 * Math.sin(state.clock.elapsedTime * 2.1) * Math.sin(state.clock.elapsedTime * 5.7)
    damp(emergency.current, 'intensity', (powerOn ? 1.2 : 13) * flicker, 0.5, dt)
    damp(emergencyB.current, 'intensity', (powerOn ? 0.6 : 7) * flicker, 0.5, dt)
  })

  return (
    <>
      <ambientLight ref={ambient} intensity={0.3} color="#93a7bd" />
      <pointLight ref={emergency} position={[0, 2.85, 0.4]} color="#ff3226" intensity={13} distance={14} decay={1.8} />
      <pointLight ref={emergencyB} position={[3.2, 2.6, 0.2]} color="#ff5a3c" intensity={7} distance={10} decay={1.8} />
      <pointLight ref={mainA} position={[-1.8, 2.85, -1.2]} color="#cfe6ff" intensity={0} distance={16} decay={1.9} />
      <pointLight ref={mainB} position={[1.8, 2.85, 1.2]} color="#d8ecff" intensity={0} distance={16} decay={1.9} />
    </>
  )
}

/** Pipe run along the south wall, above the valve console. */
function Pipes() {
  return (
    <group position={[0, 0, ROOM.d / 2 - 0.18]}>
      {[2.35, 2.6].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} material={pipeMat}>
          <cylinderGeometry args={[i === 0 ? 0.09 : 0.06, i === 0 ? 0.09 : 0.06, 7.6, 16]} />
        </mesh>
      ))}
      <mesh position={[1.85, 1.55, 0.02]} material={pipeMat}>
        <cylinderGeometry args={[0.06, 0.06, 1.7, 16]} />
      </mesh>
    </group>
  )
}
