import { useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { damp } from 'maath/easing'
import * as THREE from 'three'
import { sfx } from '../game/audio'
import { KEYPAD_CODE } from '../game/puzzles'
import { selectHasFuse, useGame } from '../game/store'
import { accentMat, darkMetalMat, trimMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', 'E'],
] as const

/**
 * Puzzle 1 — supply locker with a 4-digit keypad. The code is assembled from
 * the stamped plates around the room (Clues.tsx). Solving swings the door
 * open and exposes the spare fuse, which feeds puzzle 2.
 */
export function KeypadLock() {
  const focused = useGame((s) => s.focus === 'keypad')
  const solved = useGame((s) => s.solved.keypad)
  const setFocus = useGame((s) => s.setFocus)
  const [entry, setEntry] = useState('')

  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)

  const press = (key: string, index: number) => {
    if (solved) return
    sfx.key(index)
    if (key === 'C') {
      setEntry('')
    } else if (key === 'E') {
      if (entry === KEYPAD_CODE) {
        sfx.success()
        markSolved('keypad')
        say('Locker unlocked.')
      } else {
        sfx.error()
        say('Keypad rejects the code.')
        setEntry('')
      }
    } else if (entry.length < KEYPAD_CODE.length) {
      setEntry(entry + key)
    }
  }

  return (
    <group position={[-3.75, 0, -0.6]} rotation={[0, Math.PI / 2, 0]}>
      <Interactable onActivate={() => setFocus('keypad')} disabled={focused}>
        {(hovered) => (
          <group>
            {/* Locker body — hollow so the fuse is visible when the door opens */}
            <mesh position={[0, 0.95, -0.19]} material={accentMat}>
              <boxGeometry args={[0.95, 1.9, 0.04]} />
            </mesh>
            {[-0.455, 0.455].map((x) => (
              <mesh key={x} position={[x, 0.95, 0]} material={accentMat}>
                <boxGeometry args={[0.04, 1.9, 0.42]} />
              </mesh>
            ))}
            <mesh position={[0, 1.88, 0]} material={accentMat}>
              <boxGeometry args={[0.95, 0.04, 0.42]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={accentMat}>
              <boxGeometry args={[0.95, 0.12, 0.42]} />
            </mesh>
            {/* Fixed front panel above the door (keypad zone) */}
            <mesh position={[0, 1.475, 0.19]} material={accentMat}>
              <boxGeometry args={[0.95, 0.85, 0.04]} />
            </mesh>
            <mesh position={[0, 1.93, 0]} material={trimMat}>
              <boxGeometry args={[0.99, 0.06, 0.46]} />
            </mesh>
            {/* Hover glow strip so the station reads as interactive from afar */}
            <mesh position={[0, 1.86, 0.215]}>
              <boxGeometry args={[0.9, 0.05, 0.01]} />
              <meshStandardMaterial
                color="#9be8ff"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 2 : 0.4}
              />
            </mesh>
            <KeypadPanel entry={entry} solved={solved} focused={focused} onPress={press} />
            <LockerDoor solved={solved} />
            <Fuse solved={solved} />
          </group>
        )}
      </Interactable>
    </group>
  )
}

function KeypadPanel({
  entry,
  solved,
  focused,
  onPress,
}: {
  entry: string
  solved: boolean
  focused: boolean
  onPress: (key: string, index: number) => void
}) {
  const display = solved ? 'OPEN' : entry.padEnd(KEYPAD_CODE.length, '·')
  return (
    <group position={[0, 0, 0.215]}>
      {/* Display */}
      <mesh position={[0, 1.66, 0.01]} material={darkMetalMat}>
        <boxGeometry args={[0.42, 0.14, 0.02]} />
      </mesh>
      <Text position={[0, 1.66, 0.025]} fontSize={0.08} color={solved ? '#46c47a' : '#9be8ff'} letterSpacing={0.2}>
        {display}
      </Text>
      {/* Keys */}
      {KEY_ROWS.map((row, r) =>
        row.map((key, c) => (
          <Key
            key={key}
            label={key}
            position={[(c - 1) * 0.14, 1.5 - r * 0.13, 0.01]}
            disabled={!focused || solved}
            onPress={() => onPress(key, r * 3 + c)}
          />
        )),
      )}
    </group>
  )
}

function Key({
  label,
  position,
  disabled,
  onPress,
}: {
  label: string
  position: [number, number, number]
  disabled: boolean
  onPress: () => void
}) {
  const special = label === 'C' || label === 'E'
  return (
    <group position={position}>
      <Interactable onActivate={onPress} disabled={disabled}>
        {(hovered) => (
          <group>
            <mesh>
              <boxGeometry args={[0.11, 0.1, 0.03]} />
              <meshStandardMaterial
                color={special ? '#5a3d20' : '#333a43'}
                metalness={0.4}
                roughness={0.5}
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 0.6 : 0}
              />
            </mesh>
            <Text position={[0, 0, 0.02]} fontSize={0.06} color="#dfe9f2">
              {label}
            </Text>
          </group>
        )}
      </Interactable>
    </group>
  )
}

/** Lower door, hinged on its left edge; swings open on solve. */
function LockerDoor({ solved }: { solved: boolean }) {
  const hinge = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (hinge.current) damp(hinge.current.rotation, 'y', solved ? -1.9 : 0, 0.5, dt)
  })
  return (
    <group ref={hinge} position={[-0.425, 0.575, 0.22]}>
      <mesh position={[0.425, 0, 0]} material={accentMat}>
        <boxGeometry args={[0.83, 0.85, 0.04]} />
      </mesh>
      <mesh position={[0.76, 0, 0.03]} material={trimMat}>
        <boxGeometry args={[0.05, 0.16, 0.03]} />
      </mesh>
    </group>
  )
}

/** The spare fuse on the locker shelf — pick it up once the door is open. */
function Fuse({ solved }: { solved: boolean }) {
  const hasFuse = useGame(selectHasFuse)
  const installed = useGame((s) => s.solved.fuse)
  const addItem = useGame((s) => s.addItem)
  const say = useGame((s) => s.say)
  const taken = hasFuse || installed
  if (taken) return null

  const take = () => {
    sfx.click()
    addItem('fuse')
    say('Picked up: 30A fuse.')
  }

  return (
    <group position={[0.05, 0.62, 0.05]}>
      <Interactable onActivate={take} disabled={!solved}>
        {(hovered) => (
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.22, 12]} />
            <meshStandardMaterial
              color="#ffb454"
              emissive="#ff8c1a"
              emissiveIntensity={hovered ? 2.4 : 1.2}
            />
          </mesh>
        )}
      </Interactable>
      {/* Shelf + a small cavity light once the door is open */}
      <mesh position={[0, -0.08, -0.02]} material={trimMat}>
        <boxGeometry args={[0.5, 0.03, 0.3]} />
      </mesh>
      {solved && <pointLight position={[0, 0.15, 0.15]} color="#ffb454" intensity={1.6} distance={1.2} />}
    </group>
  )
}
