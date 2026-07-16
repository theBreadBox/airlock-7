import { useEffect, useState } from 'react'
import { PUZZLES } from '../game/puzzles'
import { selectHasFuse, useGame } from '../game/store'
import { formatElapsed } from './format'
import { HintButton } from './HintButton'

/** All 2D chrome over the canvas: objective, timer, toast, inventory, focus controls. */
export function Hud() {
  return (
    <div className="hud">
      <Objective />
      <Timer />
      <Toast />
      <Inventory />
      <BackButton />
      <HintButton />
    </div>
  )
}

function Objective() {
  const solved = useGame((s) => s.solved)
  const hasFuse = useGame(selectHasFuse)

  const text = !solved.keypad
    ? 'Emergency power only. The supply locker is sealed — four stamped plates (I–IV) hold its code.'
    : !solved.fuse
      ? hasFuse
        ? 'Seat the 30A fuse — the cabinet with the hanging cables.'
        : 'The locker is open. Take the spare fuse.'
      : !solved.dials
        ? 'Power restored. Align the valve dials to the etched reference plate.'
        : !solved.sequence
          ? 'Enter the override sequence at the panel beside the airlock.'
          : 'Airlock releasing…'

  return (
    <div className="hud-objective">
      <span className="hud-label">OBJECTIVE</span> {text}
    </div>
  )
}

function Timer() {
  const startedAt = useGame((s) => s.startedAt)
  const [, forceTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <div className="hud-timer">{formatElapsed(Date.now() - startedAt)}</div>
}

function Toast() {
  const message = useGame((s) => s.message)
  if (!message) return null
  // Keyed by id so each new message restarts the fade animation.
  return (
    <div key={message.id} className="hud-toast">
      {message.text}
    </div>
  )
}

function Inventory() {
  const inventory = useGame((s) => s.inventory)
  if (inventory.length === 0) return null
  return (
    <div className="hud-inventory">
      {inventory.map((item) => (
        <span key={item} className="hud-chip">
          ⚡ 30A FUSE
        </span>
      ))}
    </div>
  )
}

function BackButton() {
  const focus = useGame((s) => s.focus)
  const setFocus = useGame((s) => s.setFocus)
  if (!focus || focus === 'door') return null // door focus is the win cinematic
  const label = focus === 'wiring' ? 'Wiring diagram' : PUZZLES[focus].label
  return (
    <button className="hud-back" onClick={() => setFocus(null)}>
      ← BACK <span className="hud-dim">· {label} · ESC</span>
    </button>
  )
}
