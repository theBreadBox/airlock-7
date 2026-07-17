import { useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { MIRROR_INITIAL, MIRROR_STEPS, MIRROR_TARGET } from '../game/puzzles'
import { useGame } from '../game/store'
import { darkMetalMat, pipeMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const BEAM_COLOR = '#7ef0d4'
const BEAM_Y = 1.1

/** Collector post positions, in beam order. */
const POSTS: [number, number][] = [
  [-0.5, -1.2],
  [-0.5, 1.6],
  [2.2, 1.6],
]

/** Beam segments: [center, length, axis]. Segment i lights when mirrors 0..i-1 are set. */
const SEGMENTS: { center: [number, number, number]; length: number; axis: 'x' | 'z' }[] = [
  { center: [-2.175, BEAM_Y, -1.2], length: 3.35, axis: 'x' }, // emitter → post 1
  { center: [-0.5, BEAM_Y, 0.2], length: 2.8, axis: 'z' }, // post 1 → post 2
  { center: [0.85, BEAM_Y, 1.6], length: 2.7, axis: 'x' }, // post 2 → post 3
  { center: [2.2, BEAM_Y, -0.66], length: 4.52, axis: 'z' }, // post 3 → collector
]

/**
 * Deck 1 — optics puzzle. Click a post to rotate its mirror head 45°; the
 * emitter beam extends one hop for every consecutive mirror at its target
 * orientation, so progress is legible as light chasing across the room.
 * Clicking any post while unfocused focuses the array first.
 */
export function MirrorArray() {
  const focused = useGame((s) => s.focus === 'mirrors')
  const solved = useGame((s) => s.solved.mirrors)
  const setFocus = useGame((s) => s.setFocus)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  const [steps, setSteps] = useState<number[]>([...MIRROR_INITIAL])

  const isSet = (mirror: number, s: number[] = steps) => s[mirror] % MIRROR_STEPS === MIRROR_TARGET[mirror]
  /** How many beam segments are lit = consecutive correct mirrors from the emitter. */
  const litSegments = (s: number[] = steps) => {
    let lit = 1
    for (let i = 0; i < POSTS.length && isSet(i, s); i++) lit++
    return lit
  }

  const rotate = (mirror: number) => {
    if (!focused) {
      setFocus('mirrors')
      return
    }
    if (solved) return
    sfx.click()
    const next = steps.map((v, i) => (i === mirror ? v + 1 : v))
    setSteps(next)
    if (POSTS.every((_, i) => isSet(i, next))) {
      sfx.success()
      markSolved('mirrors')
      say('Beam locked on the collector. Gallery door releasing.')
    } else if (isSet(mirror, next)) {
      sfx.key(mirror + 3)
    }
  }

  const lit = solved ? SEGMENTS.length : litSegments()

  return (
    <group>
      <Emitter onActivate={() => setFocus('mirrors')} focused={focused} />
      <Collector lit={solved} onActivate={() => setFocus('mirrors')} focused={focused} />
      {POSTS.map(([x, z], i) => (
        <MirrorPost
          key={i}
          position={[x, 0, z]}
          index={i}
          steps={steps[i]}
          set={solved || isSet(i)}
          onActivate={() => rotate(i)}
        />
      ))}
      {SEGMENTS.slice(0, lit).map((seg, i) => (
        <mesh
          key={i}
          position={seg.center}
          rotation={seg.axis === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.012, 0.012, seg.length, 6]} />
          <meshStandardMaterial color={BEAM_COLOR} emissive={BEAM_COLOR} emissiveIntensity={2.6} />
        </mesh>
      ))}
    </group>
  )
}

function MirrorPost({
  position,
  index,
  steps,
  set,
  onActivate,
}: {
  position: [number, number, number]
  index: number
  steps: number
  set: boolean
  onActivate: () => void
}) {
  const head = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (head.current) damp(head.current.rotation, 'y', -steps * ((Math.PI * 2) / MIRROR_STEPS), 0.2, dt)
  })
  return (
    <group position={position}>
      <Interactable onActivate={onActivate}>
        {(hovered) => (
          <group>
            <mesh position={[0, 0.5, 0]} material={pipeMat}>
              <cylinderGeometry args={[0.07, 0.09, 1.0, 12]} />
            </mesh>
            {/* Rotating mirror head */}
            <group ref={head} position={[0, BEAM_Y, 0]}>
              <mesh>
                <boxGeometry args={[0.34, 0.3, 0.045]} />
                <meshStandardMaterial
                  color="#aebfcc"
                  metalness={1}
                  roughness={0.08}
                  emissive="#9be8ff"
                  emissiveIntensity={hovered ? 0.5 : 0.08}
                />
              </mesh>
              <mesh position={[0, 0, -0.035]} material={darkMetalMat}>
                <boxGeometry args={[0.38, 0.34, 0.03]} />
              </mesh>
            </group>
            {/* Alignment lamp */}
            <mesh position={[0, 0.14, 0]}>
              <sphereGeometry args={[0.035, 10, 10]} />
              <meshStandardMaterial
                color={set ? '#46c47a' : '#e5484d'}
                emissive={set ? '#46c47a' : '#e5484d'}
                emissiveIntensity={1.8}
              />
            </mesh>
            <Text position={[0, 0.28, 0]} fontSize={0.05} color="#8b96a3">
              {`P${index + 1}`}
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}

function Emitter({ onActivate, focused }: { onActivate: () => void; focused: boolean }) {
  return (
    <group position={[-3.85, 0, -1.2]}>
      <Interactable onActivate={onActivate} disabled={focused}>
        {(hovered) => (
          <group>
            <mesh position={[0, BEAM_Y, 0]} rotation={[0, 0, -Math.PI / 2]} material={darkMetalMat}>
              <cylinderGeometry args={[0.09, 0.12, 0.35, 12]} />
            </mesh>
            <mesh position={[0.18, BEAM_Y, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <cylinderGeometry args={[0.04, 0.04, 0.06, 10]} />
              <meshStandardMaterial color={BEAM_COLOR} emissive={BEAM_COLOR} emissiveIntensity={hovered ? 3 : 2.2} />
            </mesh>
            <mesh position={[0, 0.5, 0]} material={trimMat}>
              <boxGeometry args={[0.16, 1.0, 0.16]} />
            </mesh>
            <Text position={[0.1, 1.42, 0]} fontSize={0.05} color="#8b96a3" rotation={[0, Math.PI / 2, 0]}>
              EMITTER
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}

function Collector({ lit, onActivate, focused }: { lit: boolean; onActivate: () => void; focused: boolean }) {
  return (
    <group position={[2.2, 1.4, -2.9]}>
      <Interactable onActivate={onActivate} disabled={focused}>
        {(hovered) => (
          <group>
            <mesh material={darkMetalMat}>
              <boxGeometry args={[0.5, 0.7, 0.12]} />
            </mesh>
            {/* Aperture sits at beam height (y=1.1 world → -0.3 local) */}
            <mesh position={[0, BEAM_Y - 1.4, 0.07]}>
              <boxGeometry args={[0.16, 0.16, 0.02]} />
              <meshStandardMaterial
                color={lit ? BEAM_COLOR : '#101418'}
                emissive={lit ? BEAM_COLOR : '#9be8ff'}
                emissiveIntensity={lit ? 3 : hovered ? 0.5 : 0.1}
              />
            </mesh>
            <Text position={[0, 0.44, 0]} fontSize={0.05} color="#8b96a3">
              COLLECTOR
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}
