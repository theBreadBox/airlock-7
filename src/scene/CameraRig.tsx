import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { damp3 } from 'maath/easing'
import * as THREE from 'three'
import { selectLevel, useGame } from '../game/store'
import type { FocusId } from '../game/types'

const POLAR_MIN = 0.85
const POLAR_MAX = 1.75
/** Radians applied per arrow-key press (OS auto-repeat makes holding smooth). */
const KEY_ORBIT_STEP = 0.14

/**
 * Constrained room orbit + focus transitions, driven by the current level's
 * view map (levels.ts). While a station is focused (or the camera is
 * returning/changing decks), OrbitControls are disabled and the camera damps
 * toward the anchor; free orbit is clamped so you can never leave the room.
 *
 * NOTE: each level's 'default' pos must sit within min/maxDistance of its
 * target, or the return damp fights the controls' radius clamp forever.
 */
export function CameraRig() {
  const focus = useGame((s) => s.focus)
  const level = useGame(selectLevel)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const returning = useRef(false)
  const prevFocus = useRef<FocusId | null>(null)
  const prevLevelId = useRef(level.id)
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
    // Entering a new deck: glide to its home view.
    if (level.id !== prevLevelId.current) {
      returning.current = true
      prevLevelId.current = level.id
    }

    const view = (focus && level.views[focus]) || level.views.default

    if (focus || returning.current) {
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
      target={LEVEL_ZERO_TARGET}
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

const LEVEL_ZERO_TARGET: [number, number, number] = [0, 1.3, 0]
