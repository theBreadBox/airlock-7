import { useState } from 'react'
import type { ReactNode } from 'react'
import { useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useGame } from '../game/store'

interface InteractableProps {
  onActivate: () => void
  /**
   * Disabled interactables neither highlight nor swallow events, so clicks
   * bubble up to an enclosing Interactable (e.g. keypad keys are disabled
   * until the station is focused — clicking them focuses the station instead).
   */
  disabled?: boolean
  /** Render-prop: children decide how to visualize their own hover state. */
  children: (hovered: boolean) => ReactNode
}

/**
 * The single owner of pointer interaction logic for every clickable object in
 * the room: hover cursor, hover state for highlights, interaction counting,
 * and event bubbling rules. Scene objects never wire raycast events directly.
 */
export function Interactable({ onActivate, disabled = false, children }: InteractableProps) {
  const [hovered, setHovered] = useState(false)
  const bumpInteractions = useGame((s) => s.bumpInteractions)
  const active = hovered && !disabled
  useCursor(active)

  const over = (e: ThreeEvent<PointerEvent>) => {
    if (disabled) return
    e.stopPropagation()
    setHovered(true)
  }
  const out = () => setHovered(false)
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (disabled) return
    e.stopPropagation()
    bumpInteractions()
    onActivate()
  }

  return (
    <group onPointerOver={over} onPointerOut={out} onClick={click}>
      {children(active)}
    </group>
  )
}
