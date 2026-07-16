# AIRLOCK 7 — a browser-based 3D escape room

You're sealed in the maintenance bay of a dead ship. Restore main power, override the
lock, and get out. Four puzzles, one way out, ~5–10 minutes.

**Live:** _add your deployment URL here_

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
```

`npm run build` produces a fully static bundle in `dist/` (deployable anywhere);
`npm run preview` serves it.

**Controls:** drag or arrow keys to look · scroll to zoom · click things that glow ·
`ESC` to step back out of a station.

## The four puzzles

Each puzzle is a distinct mechanic, and they gate each other so the room teaches
itself:

| # | Station | Mechanic | Gates |
|---|---------|----------|-------|
| 1 | Supply locker keypad | Deduction — four stamped plates around the room each pair a position (I–IV) with a digit | Yields the spare fuse |
| 2 | Fuse box | Inventory + placement — seat the fuse in the empty socket | Restores main power; lights the dead stations |
| 3 | Valve console | Spatial alignment — click-rotate three dials to match the etched maintenance plate | Lights the pressure gauge → reveals the burned 5th signal |
| 4 | Airlock override | Ordered sequence — wiring diagram gives buttons 1–4, the gauge gives the 5th | Opens the airlock |

A progressive 3-tier hint system (vague → concrete → explicit answer) means the room
is always completable without reading source. Hints used, elapsed time, and
interaction count show on the win screen.

<details>
<summary><strong>Spoiler: full solve path</strong></summary>

1. Click the stamped plates to read them: I=4, II=2, III=0, IV=7 → locker code **4207**.
2. Enter 4207 on the locker keypad, press `E`, take the glowing fuse.
3. Click the fuse box (hanging cables, "FAULT: F2"), click the empty middle socket.
4. At the valve console, click the dials until each arrow matches the etched plate
   above (6, 4, 4 clicks from the start position).
5. The wiring diagram (east wall) now glows: 1 blue, 2 red, 3 yellow, 4 green, 5 burned
   → the gauge on the valve console reads **SIG-5 : WHITE**.
6. At the override panel press **blue, red, yellow, green, white**. The airlock opens.

</details>

## Architecture

```
src/
  game/          # framework-agnostic game logic
    types.ts     #   PuzzleId / FocusId / ItemId domain types
    puzzles.ts   #   SINGLE SOURCE OF TRUTH: solutions, clue data, hint tiers, registry
    store.ts     #   zustand store; power/exit are DERIVED selectors over `solved`
    audio.ts     #   WebAudio synth — all sfx are generated oscillators, no assets
  scene/         # the room itself
    Scene.tsx    #   composition root inside the Canvas
    CameraRig.tsx#   constrained orbit + damped focus transitions per station
    Interactable.tsx # THE one owner of hover/click/cursor/bubbling for every object
    Room.tsx     #   shell, exit door + status lamps, set dressing
    Clues.tsx    #   stamped plates + wiring diagram (render FROM puzzles.ts constants)
    Lighting.tsx #   emergency red ↔ powered white, damped by the power selector
    materials.ts #   shared procedural materials (no textures, no downloaded assets)
  puzzles/       # one component per station: KeypadLock, FuseBox, RotaryDials, SequencePanel
  ui/            # DOM overlay: HUD, hints, intro, win screen
```

Decisions worth knowing about:

- **Clues can't drift from checks.** Every in-scene clue (plates, wiring diagram,
  etched dial plate, gauge) renders from the same constants in `puzzles.ts` that the
  win checks use. Changing the keypad code is a one-line edit and the room updates.
- **Derived gating, no flags.** "Power is on" *is* `solved.fuse`; "door opens" *is*
  `every(solved)`. There is no imperative event wiring to get out of sync.
- **One interaction abstraction.** `Interactable` owns raycast events, hover cursor
  and highlight state, interaction counting, and the nesting rule (a disabled inner
  interactable lets clicks bubble to its station — so clicking a dead keypad key
  focuses the keypad instead). Scene objects never touch pointer events directly.
- **Restart without GL churn.** Restart bumps a `runId` that re-keys the *scene
  subtree* (resetting puzzle-local state) while keeping the same Canvas/WebGL context.
- **Procedural everything.** Materials, lighting states, and sound are generated at
  runtime — the repo has zero binary assets and zero licensing questions. (The only
  runtime fetch is drei's default SDF font.)
- **Adding a 5th puzzle** = one entry in `puzzles.ts`, one component in `puzzles/`,
  one camera anchor in `CameraRig.tsx`.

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
dressing, the zustand store plumbing, the WebAudio synth, CSS for the HUD, and the
first draft of most files. Also end-to-end playtesting: the agent drove the actual
game in a browser (clicking keys, turning dials, entering the sequence) and
screenshotted each step.

**What I kept:** the design brief (theme, point-and-click controls over WASD, four
mechanics and their gating chain), the architectural invariants (single source of
truth for solutions, derived gating, one interaction abstraction), scope cuts, and
review of every file.

**Where it helped most:** speed in unfamiliar API surface (R3F/drei idioms), and the
in-browser playtest loop — it caught three real bugs I doubt a code-read would have:
the camera's return-damp fighting OrbitControls' `maxDistance` clamp (controls froze
after the first focus), the fuse being invisible because the locker was a solid box,
and the exit "light burst" being occluded by a doorway-less wall.

**Where it fell short:** 3D spatial reasoning. It repeatedly mis-predicted how a
mirrored parent transform would affect a gauge needle's apparent rotation and burned
time on wrong explanations; the fix was a design change (make the gauge light its
signal band + print an explicit readout) rather than winning the transform argument.
Synthetic browser input also can't drive OrbitControls drags, so camera-drag feel was
verified by hand.
