# Physics on the web: when, which engine, what it costs

Verified: 2026-12-14 (Rapier 0.21.0 run in Node here; guide read).

Use when: a brief wants objects that fall, stack, bounce or collide,
or a character that cannot walk through a wall. Picking and raycasts
(which object is under the pointer) are held in
`../w1/3d-camera-and-picking.md`; this file is only for simulation.

Map: the decision from "Do you need it"; the engine from "Rapier";
the choice from "Choosing".

## Do you need it

- Rule: ask what the visitor does. If the motion is fixed (a bounce on
  load, a drop-in), animate it with keyframes or a Motion spring and
  bake the result; physics is for motion that depends on the visitor.
  [judgment]
- Rule: real physics only where objects collide with each other or with
  a visitor-moved thing. A cursor that pushes 40 modelled objects is
  physics; objects that float are noise.
- Depart: for a "toy" feel with few objects, a spring plus a distance
  check beats an engine and a 1.6 MB script. [judgment]

## Rapier

- Rapier (Apache-2.0, version 0.21.0 on npm) has a JavaScript build
  for 2D and 3D. Use the `-compat` package when the bundler cannot load
  WASM files: it embeds the WASM as base64 and needs `await
  RAPIER.init()` first. [S11212]
- Ran here: `@dimforge/rapier3d-compat` 0.21.0 in Node 22: 200 dynamic
  boxes over a floor, 300 steps at 1/60 s, average step 0.89 ms on
  this machine (server CPU, no GPU; a phone is slower, so measure
  there). A box came to rest at y 0.199 (floor top 0.1 plus half height
  0.1), so contacts worked. After 5 s none of the 200 had gone to sleep.
- Weight: `rapier.mjs` is 4,340,292 bytes raw and 1,655,409 gzip,
  because it carries the WASM. Load it by `import()` when the scene
  first needs it, behind the still image. [judgment]
- Starting point: fixed timestep of 1/60 s in an accumulator, render
  with interpolation; at most 3 steps per frame so a slow tab does not
  spiral. Cap bodies (a few hundred) and use primitive colliders (box,
  ball, capsule), never the full mesh. [judgment]
- Sleeping: let resting bodies sleep so the cost falls when nothing
  moves; measure it on your scene rather than assume.

## Traps

- Trap: stepping with the frame delta. A 30 fps phone then simulates
  differently from a 120 Hz screen; use the fixed step.
- Trap: mesh colliders for scenery. Use boxes and simple hulls.
- Trap: a physics scene with no reduced-motion path. Offer a static
  pose or a short settled state.
- Trap: loading the engine on every page of the site.
- Trap: forgetting free: remove bodies and colliders you add on
  unmount, as for three.js disposal (`../w1/3d-three-core.md`).

## Choosing

- A cursor that scatters a pile of objects in a hero: Rapier, few
  hundred bodies. Not keyframes: the pile must react.
- A ball that drops once on load: a spring or keyframes. Not an engine.
- A product spinning on a drag: orbit controls and damping
  (`../w1/3d-camera-and-picking.md`). Not physics.
- A game with a character and a map: Rapier with a kinematic
  character controller; a larger scope than a marketing site, say so
  before payment.
- Cloth, fluids and soft bodies: not in a web build; prebake in
  Blender (the Blender pack, named here in plain text) and play the
  frames.

## Quality gate

- The need is written: what the visitor does that fixed motion cannot.
- Fixed timestep, body cap and sleeping set; step time measured on a
  phone or the gap stated.
- Engine loads late; fallback and reduced-motion path exist.
