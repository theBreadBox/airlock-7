import { useEffect, useRef, useState } from 'react'
import { Text } from '@react-three/drei'
import { sfx } from '../game/audio'
import { BUTTON_HEX, SEQUENCE_DISPLAY, SEQUENCE_SOLUTION } from '../game/puzzles'
import { selectPowerOn, useGame } from '../game/store'
import type { ButtonColor } from '../game/types'
import { darkMetalMat } from '../scene/materials'
import { Interactable } from '../scene/Interactable'

const ERROR_FLASH_MS = 450

/**
 * Puzzle 4 — the airlock override. Press the five buttons in the order given
 * by the wiring diagram (wires 1–4) plus the gauge (the 5th). A wrong press
 * flashes the progress LEDs red and resets.
 */
export function SequencePanel() {
  const focused = useGame((s) => s.focus === 'sequence')
  const solved = useGame((s) => s.solved.sequence)
  const powerOn = useGame(selectPowerOn)
  const setFocus = useGame((s) => s.setFocus)
  const markSolved = useGame((s) => s.markSolved)
  const say = useGame((s) => s.say)
  const [progress, setProgress] = useState(0)
  const [errorFlash, setErrorFlash] = useState(false)
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(flashTimer.current), [])

  const press = (color: ButtonColor, index: number) => {
    if (!powerOn) {
      sfx.error()
      say('Dead panel. No power.')
      return
    }
    if (color === SEQUENCE_SOLUTION[progress]) {
      sfx.key(index)
      const next = progress + 1
      setProgress(next)
      if (next === SEQUENCE_SOLUTION.length) {
        sfx.success()
        markSolved('sequence')
        say('Override accepted. Airlock bolts released.')
      }
    } else {
      sfx.error()
      setProgress(0)
      setErrorFlash(true)
      clearTimeout(flashTimer.current)
      flashTimer.current = setTimeout(() => setErrorFlash(false), ERROR_FLASH_MS)
    }
  }

  return (
    <group position={[1.9, 0, -2.94]}>
      <Interactable onActivate={() => setFocus('sequence')} disabled={focused}>
        {(hovered) => (
          <group>
            <mesh position={[0, 1.5, 0.04]} material={darkMetalMat}>
              <boxGeometry args={[1.15, 0.85, 0.08]} />
            </mesh>
            <Text position={[0, 1.82, 0.09]} fontSize={0.055} color={powerOn ? '#9be8ff' : '#3a414a'}>
              OVERRIDE
            </Text>
            <mesh position={[0, 1.13, 0.085]}>
              <boxGeometry args={[1.08, 0.03, 0.005]} />
              <meshStandardMaterial
                color="#9be8ff"
                emissive="#9be8ff"
                emissiveIntensity={hovered ? 1.6 : powerOn ? 0.5 : 0.08}
              />
            </mesh>
            {/* Progress LEDs */}
            {SEQUENCE_SOLUTION.map((_, i) => (
              <mesh key={i} position={[-0.44 + i * 0.22, 1.68, 0.09]}>
                <boxGeometry args={[0.06, 0.03, 0.01]} />
                <meshStandardMaterial
                  color={ledColor(i, progress, solved, errorFlash)}
                  emissive={ledColor(i, progress, solved, errorFlash)}
                  emissiveIntensity={1.8}
                />
              </mesh>
            ))}
            {/* Buttons in display order (not the answer order) */}
            {SEQUENCE_DISPLAY.map((color, i) => (
              <SequenceButton
                key={color}
                color={color}
                x={-0.44 + i * 0.22}
                disabled={!focused || solved}
                lit={powerOn}
                onPress={() => press(color, i)}
              />
            ))}
          </group>
        )}
      </Interactable>
    </group>
  )
}

function ledColor(index: number, progress: number, solved: boolean, errorFlash: boolean): string {
  if (errorFlash) return '#e5484d'
  if (solved || index < progress) return '#46c47a'
  return '#20262d'
}

function SequenceButton({
  color,
  x,
  disabled,
  lit,
  onPress,
}: {
  color: ButtonColor
  x: number
  disabled: boolean
  lit: boolean
  onPress: () => void
}) {
  return (
    <group position={[x, 1.42, 0.09]}>
      <Interactable onActivate={onPress} disabled={disabled}>
        {(hovered) => (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.05, 20]} />
            <meshStandardMaterial
              color={BUTTON_HEX[color]}
              emissive={BUTTON_HEX[color]}
              emissiveIntensity={hovered ? 1.6 : lit ? 0.45 : 0.06}
            />
          </mesh>
        )}
      </Interactable>
    </group>
  )
}
