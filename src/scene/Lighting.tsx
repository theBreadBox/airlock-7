import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { selectPowerOn, useGame } from '../game/store'

/**
 * Two lighting states driven by the power flag:
 *  - emergency: near-black ambient + a flickering red service light
 *  - powered:   cool white ceiling lights, red light drops to a pilot glow
 * Intensities damp between states so restoring power reads as an event.
 */
export function Lighting() {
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
    // Emergency lights keep a slow organic flicker while they're the only source.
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
