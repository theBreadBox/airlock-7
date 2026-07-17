# AIRLOCK 7 — a browser-based 3D escape game

You're sealed in the maintenance bay of a dead ship. Restore main power, clear **five
decks** — each locked behind its own puzzle mechanics — and launch the last escape
pod. ~15–25 minutes.

**Live:** _add your deployment URL here_

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
```

`npm run build` produces a fully static bundle in `dist/` (deployable anywhere);
`npm run preview` serves it.

**Controls:** drag or arrow keys to look · scroll to zoom · click things that glow ·
`ESC` to step back out of a station · SPACE works on the rotor console.

## The decks & puzzles

Eight puzzles across five decks — every one a distinct mechanic, and inside each deck
they gate each other so the game teaches itself:

| Deck | Room | Puzzle(s) | Mechanic |
|------|------|-----------|----------|
| 4 | Maintenance bay | Keypad · Fuse box · Valve dials · Override sequence | Deduction · item use · spatial alignment · ordered input |
| 3 | Pressure control | Manifold | Interlocked balancing (each wheel feeds two gauges) |
| 2 | Reactor spine | Rotor sync | Timing (hit the arc, three locks, speeds up) |
| 1 | Sensor gallery | Mirror array | Optics routing (beam extends per correct mirror) |
| — | Pod bay | Launch interlock | Toggle propagation (flipping a switch flips its neighbors) |

A progressive 3-tier hint system (vague → concrete → explicit answer) scoped to the
current deck means the game is always completable without reading source. Time,
interactions, and hints used show on the win screen.

<details>
<summary><strong>Spoiler: full solve path</strong></summary>

**Deck 4:** plates I=4 II=2 III=0 IV=7 → keypad **4207** → take fuse → click empty
socket in the MAIN POWER box → align three dials to the etched plate (6, 4, 4 clicks)
→ wiring diagram gives 1-blue 2-red 3-yellow 4-green, gauge reads SIG-5 : WHITE →
press **blue, red, yellow, green, white**.

**Deck 3:** turn wheels **3×, 2×, 5×** (left→right) — every gauge lands on the green
band.

**Deck 2:** press ENGAGE (or SPACE) as the sweep line crosses the green arc, three
times. Misses cost nothing.

**Deck 1:** click posts until each mirror's lamp turns green — **3, 4, 4** clicks —
the beam hops post to post into the collector.

**Pod bay:** flip switches **1, 3, 4** (all lamps green), press LAUNCH.

</details>

## Architecture

```
src/
  game/            # framework-agnostic game logic
    types.ts       #   PuzzleId / FocusId / Phase domain types
    puzzles.ts     #   SINGLE SOURCE OF TRUTH: solutions, clue data, hint tiers
    levels.ts      #   deck registry: puzzle membership, camera views, objectives
    store.ts       #   zustand store; power/doors/level-completion are DERIVED selectors
    audio.ts       #   WebAudio synth — all sfx are generated oscillators, no assets
  scene/
    Scene.tsx      #   renders the current deck's room (keyed by level id) + effects
    CameraRig.tsx  #   constrained orbit + damped focus transitions, views from levels.ts
    Interactable.tsx # THE one owner of hover/click/cursor/bubbling for every object
    Shell.tsx      #   shared deck shell (walls with doorway hole, trim, light strips)
    ExitDoor.tsx   #   per-deck exit: lamps per puzzle, slides open on completion
    Clues.tsx      #   deck-4 clue props (render FROM puzzles.ts constants)
    rooms/         #   one component per deck: MaintenanceBay, PressureControl,
                   #   ReactorSpine, SensorGallery, PodBay (registered in index.ts)
  puzzles/         # one component per station (KeypadLock, FuseBox, RotaryDials,
                   # SequencePanel, PressureValves, TurbineSync, MirrorArray, LaunchSwitches)
  ui/              # DOM overlay: HUD, hints, intro, deck transitions, win screen
```

Decisions worth knowing about:

- **Adding a deck = data + one component.** A `levels.ts` entry (puzzles, camera
  anchors, objective copy) plus a room component registered in `scene/rooms/index.ts`.
  The HUD, hints, exit door, camera rig, and transition flow all derive from the
  registry — none of them change.
- **Clues can't drift from checks.** Every in-scene clue (stamped plates, wiring
  diagram, etched dial plate, gauge bands, interlock lamps) renders from the same
  constants in `puzzles.ts` that the win checks use. Several start states are even
  *derived* by un-applying a known solution, so puzzles are solvable by construction.
- **Derived gating, no flags.** "Power is on" *is* `solved.fuse`; "this deck's door
  opens" *is* `level.puzzles.every(solved)`. No imperative event wiring to desync.
- **One interaction abstraction.** `Interactable` owns raycast events, hover cursor +
  highlight, interaction counting, and the nesting rule (a disabled inner interactable
  lets clicks bubble to its station — clicking a dead keypad key focuses the keypad).
- **What you see is what is checked.** The rotor's sweep angle lives in one ref used
  for both the visual rotation and the hit test; the mirror beam segments light
  exactly as far as the consecutive-correct prefix of mirrors.
- **Restart/deck-change without GL churn.** Remounts happen at the scene/room subtree
  level (React keys), never at the Canvas, so the WebGL context survives.
- **Procedural everything.** Materials, lighting states, geometry, and sound are
  generated at runtime — zero binary assets, zero licensing questions. (The only
  runtime fetch is drei's default SDF font.)

Out of scope on purpose: physics, save/load, mobile tuning (it runs, it isn't tuned),
GLTF models.

## Stack

Vite · React 19 · TypeScript (strict) · three.js via @react-three/fiber ·
drei (OrbitControls, Text) · @react-three/postprocessing (bloom, vignette) · zustand ·
maath (frame-rate-independent damping).

Chosen for reviewability: R3F keeps the scene declarative and diffable, zustand keeps
game state in one inspectable place, and static output deploys anywhere.

## Deploy

Static Vite build — on Vercel: import the repo, framework auto-detects, done.
(`vercel.json` pins the framework; no server, no env vars.)

## AI usage

Built with Claude Code (Opus 4.8) driving the implementation, with me directing.

**What I delegated:** scaffolding, authoring the R3F components and procedural set
dressing, the zustand store plumbing, the WebAudio synth, HUD CSS, the multi-level
refactor mechanics, and first drafts of most files. Also end-to-end playtesting: the
agent drove the actual game in a browser — entered the keypad code, seated the fuse,
turned dials and valve wheels, routed the mirror beam, armed the interlock — and
screenshotted every step.

**What I kept:** the design brief (theme, point-and-click over WASD, which mechanics
exist and how decks gate), the architectural invariants (single source of truth for
solutions, derived gating, one interaction abstraction, registry-driven levels),
scope cuts, and review of every file.

**Where it helped most:** speed in unfamiliar API surface (R3F/drei idioms) and the
in-browser playtest loop, which caught real bugs a code-read would miss: the camera's
return-damp fighting OrbitControls' `maxDistance` clamp (controls froze after the
first focus), a fuse hidden inside a solid locker mesh, an exit light-burst occluded
by a doorway-less wall, and a stale-closure lock counter on the rotor puzzle that
mis-counted rapid presses.

**Where it fell short:** 3D spatial reasoning — it repeatedly mis-predicted how a
mirrored parent transform affects apparent rotations and burned time on wrong
explanations; the fix was a design change (light the gauge's signal band + print an
explicit readout) rather than winning the transform argument. Browser-automation
limits also bit: synthetic drags can't drive OrbitControls, and rAF throttling in a
backgrounded tab froze the rotor sweep during automated testing, which masqueraded as
a game bug until isolated — the timing feel was verified by hand.
