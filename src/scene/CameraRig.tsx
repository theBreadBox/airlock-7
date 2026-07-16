import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { damp3 } from 'maath/easing'
import * as THREE from 'three'
import { useGame } from '../game/store'
import type { FocusId } from '../game/types'

interface View {
  pos: [number, number, number]
  target: [number, number, number]
}

/**
 * Camera anchor per focusable station, plus the default room orbit.
 * NOTE: the default pos must sit within OrbitControls' min/max distance of its
 * target, or the post-focus return damp fights the controls' radius clamp and
 * never converges (leaving the controls disabled).
 */
const VIEWS: Record<FocusId | 'default', View> = {
  default: { pos: [1.45, 1.7, 2.1], target: [0, 1.3, 0] },
  keypad: { pos: [-2.2, 1.35, -0.6], target: [-3.6, 1.15, -0.6] },
  fuse: { pos: [2.35, 1.5, -0.8], target: [3.8, 1.5, -0.8] },
  wiring: { pos: [2.75, 1.5, 0.9], target: [3.95, 1.5, 0.9] },
  // Pulled back far enough that the etched reference plate above stays in frame.
  dials: { pos: [0.6, 1.55, 0.8], target: [0.6, 1.35, 2.6] },
  sequence: { pos: [1.9, 1.5, -1.7], target: [1.9, 1.5, -2.92] },
  // End-game cinematic: face the airlock while it slides open.
  door: { pos: [0, 1.5, 0.6], target: [0, 1.3, -3] },
}

/**
 * Constrained room orbit + focus transitions. While a station is focused (or
 * the camera is returning), OrbitControls are disabled and the camera damps
 * toward the view anchor; free orbit is clamped so you can never leave the room.
 */
const POLAR_MIN = 0.85
const POLAR_MAX = 1.75
/** Radians applied per arrow-key press (OS auto-repeat makes holding smooth). */
const KEY_ORBIT_STEP = 0.14

export function CameraRig() {
  const focus = useGame((s) => s.focus)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const returning = useRef(false)
  const prevFocus = useRef<FocusId | null>(null)
  const pending = useRef({ theta: 0, phi: 0 })
  const spherical = useRef(new THREE.Spherical())

  // Arrow keys orbit too — trackpad-friendly and keeps the room navigable
  // without drag gestures.
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const p = pending.current
      if (e.key === 'ArrowLeft') p.theta += KEY_ORBIT_STEP
      else if (e.key === 'ArrowRight') p.theta -= KEY_ORBIT_STEP
      else if (e.key === 'ArrowUp') p.phi -= KEY_ORBIT_STEP * 0.7
      else if (e.key === 'ArrowDown') p.phi += KEY_ORBIT_STEP * 0.7
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onDown)
    return () => window.removeEventListener('keydown', onDown)
  }, [])

  useFrame((state, dt) => {
    const controls = controlsRef.current
    if (!controls) return

    if (focus !== prevFocus.current) {
      returning.current = focus === null
      prevFocus.current = focus
    }

    if (focus || returning.current) {
      const view = focus ? VIEWS[focus] : VIEWS.default
      const camMoving = damp3(state.camera.position, view.pos, 0.28, dt)
      const targetMoving = damp3(controls.target, view.target, 0.28, dt)
      if (!focus && !camMoving && !targetMoving) returning.current = false
    } else {
      const p = pending.current
      if (p.theta !== 0 || p.phi !== 0) {
        const s = spherical.current
        s.setFromVector3(state.camera.position.clone().sub(controls.target))
        s.theta += p.theta
        s.phi = THREE.MathUtils.clamp(s.phi + p.phi, POLAR_MIN, POLAR_MAX)
        state.camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s))
        p.theta = 0
        p.phi = 0
      }
    }

    controls.enabled = !focus && !returning.current
    controls.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      target={VIEWS.default.target}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={1.2}
      maxDistance={2.7}
      minPolarAngle={POLAR_MIN}
      maxPolarAngle={POLAR_MAX}
      rotateSpeed={0.6}
    />
  )
}
