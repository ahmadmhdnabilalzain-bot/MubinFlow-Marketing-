# Physics and tactile interaction: Rapier pile, pointer field, cards

Verified: 2026-12-14

When you need X, read from the line of Y: the loop is under "Minimal
code"; the numbers are under "Settings"; one section per use follows.

## Technique

Run a Rapier world on a fixed 1/60 s step, draw it with interpolated
poses, push bodies with impulses inside the step, and stop stepping and
drawing when everything sleeps. Uses, with code in the starter
`templates/cap-physics-starter/` (copy it with `site_workspace` act
`seed`, then `install`, `build`, `preview`; the items in a pile are
supplied models you load yourself; the build refuses our stand-in
model until one takes its place, or the pile example is removed).
The parts are:
a pile you can throw (01), a pointer-repelled cluster (02), magnetic
buttons with a custom cursor (03), cards that fall into their layout
slots (04), plus no-engine inertia. The starter ships pages for 01, 03
and 04; 02 and inertia are library code only (`src/lib/field.js`,
`motion.js`), so you write their page. Each has a phone path and a still
or no-motion path.

## Who uses it

Subject matter is a real asset, never primitives: the pile and the
cluster use Poly Haven Camera_01 (CC0, glTF) with a convex-hull
collider; the lab's accessories were lathe parts built in code, which
the build refuses, so accessories are supplied models too.
Lusion's home page shows a pile of glossy jack shapes in a rounded
panel; its bundle holds a custom sphere solver (mouse radius 0.025,
push 0.12, restitution 0.8, pull to the centre), not a physics engine
[S39380]. Endless Tools has no physics library in its scripts; its
scatter of cards is DOM, springs and drawn annotations [S39381]. So
the look is the target and the engine is a choice: Rapier gives
walls, stacking, sleep and real collision shapes for free [S39382].

## Decision: main thread, not a worker

Measured on this lab's container (4 cores, headless Chromium),
`world.step()` median, 240 steps, mixed shapes: 20 bodies 0.1 ms,
50 bodies 0.2, 100 bodies 0.5, 200 bodies 1.3, 400 bodies 3.2 (p95
5.1). Pages ship 24 to 46 bodies, so the step costs under 0.5 ms on
desktop; budget 3x to 6x for a mid phone [judgment, not measured on
a device]. A worker needs a message per frame and a second copy of
the poses; it pays off only above about 250 bodies (median over 2 ms
on desktop). Rule: main thread up to 150 bodies; above, move the
`Sim` class into a worker and post a `Float32Array` of poses.
To re-measure, wrap `world.step()` in `performance.now()` for 240
steps on the real pile and read the median and p95.

## Minimal code

Fixed step with interpolation (`src/lib/physics.js`):

```js
const STEP = 1 / 60, MAX_SUBSTEPS = 5;
update(dt) {
  this.acc += Math.min(dt, 0.1);          // tab was hidden: clamp
  let n = 0;
  while (this.acc >= STEP && n < MAX_SUBSTEPS) {
    this.stepOnce(); this.acc -= STEP; n += 1;
  }
  if (n === MAX_SUBSTEPS) this.acc = 0;   // never spiral
  return this.acc / STEP;                 // alpha for the renderer
}
stepOnce() {
  for (const h of this.hooks) h(STEP);    // forces go here
  for (const it of this.items) { it.prev.copy(it.cur); it.pq.copy(it.cq); }
  this.world.step();
  for (const it of this.items) this.read(it);
}
sync(alpha) { /* lerp prev to cur, slerp pq to cq, write to meshes */ }
```

Demand loop: draw only while something moves
(`src/lib/util.js`): `const wake = demandLoop((dt) => { ...; return
sim.awake > 0 || held; })`. Pointer, resize and button handlers call
`wake()`. At rest the page runs zero frames.

Each item is a supplied model loaded from its file; its collider is a
box, a round cylinder or a convex hull of the model's own vertices,
sized from the same bounds as the mesh.

## Pile you can throw

- Camera at z 24, fov 30. Walls sit at 0.97 of the visible half width
  on the z = 0 plane, the floor at the bottom edge, and two thin slab
  walls at z = +/-1.5 unit keep it near 2.5D. No ceiling: tall side
  walls, gravity returns throws.
- Spawn above the view in a staggered column (y + 0.75 unit per
  body) with a seeded random rotation: it pours in. Seed makes the
  still repeatable.
- Drag (`src/lib/grab.js`): raycast to a mesh, remember the grab
  point in body space, then every fixed step apply
  `a = K (target - p) - C v` as an impulse at that point
  (`applyImpulseAtPoint`, mass-scaled). K 110, C 17, acceleration
  clamp 520, release speed cap 32. Release keeps the velocity: the
  throw is plain physics. Drag in the plane the grab hit.
- Two thirds of the bodies are the camera model (strap removed, longest
  side 2.1 unit, collider = hull of every sixth body vertex), one third
  coin, pill and ring accessories. The model is loaded with
  `GLTFLoader` behind the physics import; on the low tier its lens
  `transmission` is set to 0.
- Lit like the studio look: HDRI, key and rim light and one key shadow
  map [see 3d-studio-look.md]. No `ShadowMaterial` catcher plane: the
  build refuses a flat panel with no picture (5ad).
  `shadowMap.autoUpdate = false`, set `needsUpdate` per drawn frame.
- Sleep: see Settings. Idle cost is zero frames.
- Keyboard and AT: a real "Shake the pile" button applies an upward
  impulse to every body; the canvas has `role="img"` and a label.

## Pointer-repelled cluster

- 54 cameras (28 on phone): one `InstancedMesh` per model part, each
  instance matrix = body pose x the part's local matrix; a ball
  collider of 0.46 of the camera size; gravity 0, a random fixed
  orientation per body with rotations locked, linear damping 0.4.
  Homes come from a
  dart-throwing fill of an ellipsoid (best of 120 tries, spacing
  2.15 radius); the ball is slightly smaller than the spacing so homes never
  start in contact.
- Per step and body (`src/lib/field.js`): spring home
  `K 26, C 7.5`; inside radius R (28% of the larger half-view) add
  `PUSH 70 * (1 - d / R)^2` away from the pointer, plus the smoothed
  pointer speed times 0.9, plus a small +/-z kick so balls pass each
  other. Pointer = ray hit on z = 0.
- Settle: when top speed is under 0.03 for 0.5 s with no pointer,
  sleep every body and skip the hook, otherwise the force impulses
  wake them again every step.
- Touch has no hover: one scripted sweep at load shows the effect;
  touch drag then repels while the finger is down.

## Magnetic buttons and custom cursor

- Magnetic (`src/lib/magnetic.js`): inside `0.5 + 0.8` of the larger
  side from the centre, target = 0.32 x pointer offset, capped at
  10 px; label moves 0.45 of that. Transform only, on a critically
  damped `Spring` (0.16 s), so layout, focus and hit area are native.
  Leaving, blur and pointer-leave return it to 0.
- Cursor (`src/lib/cursor.js`): an exact dot plus a ring on a 0.09 s
  spring. `html.has-cursor` is added only after the first real mouse
  move; it hides the native cursor except on text fields. Ring grows
  over `a, button, [data-cursor]` and can show a label.
- Accessibility: keyboard focus keeps the native `:focus-visible`
  outline (3 px) and gets the same "pulled" look as a scale and
  shadow, no motion. Never created for touch, `(hover: none)`,
  forced-colors; reduced motion switches the pull off and the ring
  lag to zero. Both layers are `aria-hidden` with no pointer events.

## Cards that fall into place

- The grid is uneven, never rows of equal cards (the first and last
  run the full width).
- The cards are real list items in the real grid and never leave
  flow. The physics only adds a `transform` offset from the slot
  (`src/lib/dropper.js`, `cards.js`). 1 unit = 100 px.
- Colliders: card size, padded by half the CSS gap in y so stacks land
  on the grid; no x padding, so a tilted card cannot wedge between
  lane walls (this jammed two columns at first). Floor at the lowest
  slot, a lane wall between columns. Rotation about z only,
  translation in x and y only.
- Lowest row spawns first (80 ms apart), 360 px above its slot, with
  a 0.5 degree style tilt. Gravity -26, restitution 0.25.
- Rest: every card spawned and slower than 0.08 for 0.35 s, then a
  0.25 s glide of the leftover offset to zero, then `world.free()`
  and the transforms are cleared. After that the page is plain CSS.
- Trigger: `IntersectionObserver`, threshold 0.35, once.
- Keyboard and AT: `focusin` anywhere in the section lands every card
  at once. Reduced motion or no JS: cards are simply there. An inline
  head script adds the `drop` class (cards start transparent) only
  when motion is allowed, so there is no flash.

## Weight without an engine (no physics library)

One rAF loop in your page script (`src/lib/motion.js` maths) drives a
cursor follower with momentum, plates that trail the scroll and a
headline skewed by scroll speed. Three pieces of maths:

1. Frame-rate-independent lerp: `a = b + (a - b) * exp(-rate * dt)`.
   The remaining distance shrinks by the same fraction per second at
   30, 60 or 144 fps (`a += (b - a) * 0.1` per frame does not).
   Half-life = ln 2 / rate. Follower rate 11 (about 63 ms half-life);
   velocity smoothing rate 12.
2. Damped spring `x'' = w^2 (target - x) - 2 z w v`, sub-stepped at
   1/120 s (semi-implicit Euler is stable while w * h < 0.5).
   z = 1 settles with no overshoot (`spring.js` uses the closed-form
   SmoothDamp variant for UI values). z < 1 overshoots by
   `exp(-pi z / sqrt(1 - z^2))`: z 0.42 gives about 23 percent.
   Plates: `w = 9 / weight`, weights 0.45 to 0.9 (heavier = lower
   frequency = later and longer), z 0.42. Each plate's spring chases
   `scrollY`; its offset is `spring.x - scrollY` as a translate.
3. Scroll velocity: `(scrollY - last) / dt`, smoothed with the lerp
   above. Skew = clamp(v * 0.004 deg per px/s, +/-9 deg) applied as
   `skewY` on headline lines, origin left, so a 2250 px/s flick leans
   9 degrees and a still page is straight.

Follower: position lerps to the pointer (rate 11); its speed stretches
it along the direction of travel (`scale(1 + speed / 1600, ...)`, cap
1.9) and a perpendicular squash keeps the area. Created only for a
fine pointer, after the first real mouse move.

Rules kept: transform only (no width, height, top, left, margin or
padding animated); `dt` clamped to 50 ms; the loop stops on
`visibilitychange` when hidden and restarts with a fresh clock (tested
by dispatching the event); reduced motion starts no loop at all.

## Settings that matter

- Step 1/60, solver iterations 6 (4 for the sphere field, 8 for
  stacked cards), substep cap 5, `dt` clamp 0.1 s [judgment].
- Gravity -24 in the pile (objects 1 to 1.5 unit feel heavy at -9.8
  scaled up; the lab used -24 so a 1 unit object falls 5 units in
  0.65 s) [judgment].
- Pile materials: friction 0.7, restitution 0.3; walls 0.8 and 0.2.
- Sleep (the hard part): Rapier sleeps an island only when every
  body is slow for 2 s, and capsules and balls creep for a long
  time. Two fixes in `restDamping`: damp (angular 4, linear 1) only
  when the body's linear plus angular speed is under 1.5, and force
  `sleep()` on all bodies once the top speed has stayed under 0.9
  for 0.8 s (reset only on a spike over 1.8: a resting pile jitters
  to 0.8). Result: all bodies asleep after about 4 s.
- Counts: 30 bodies desktop, 17 phone (cameras are about 14k
  triangles each); unit size = view width / 18
  (desktop) or / 8 (phone) so objects stay chunky.
- DPR and tier: reuse `tier.js` (`?tier=` forces); shadow map 1024
  high, 256 low. Software GL is detected and served the poster.
- Bundle: `@dimforge/rapier3d-compat` inlines the wasm: 2.4 MB raw,
  0.9 MB gzip. Import it dynamically after first paint; the physics
  page here loads it behind the poster.

## Phone and low-tier versions

- Pile: 17 to 24 bodies, unit width/8, shadow 256, no MSAA. Touch drag works
  (`touch-action: none` on a full-screen stage). Embedded in a
  scrolling page, use `touch-action: pan-y` and start a drag only
  after a 150 ms hold, or the stage steals scroll.
- Poster tier (no WebGL, software GL): `<picture>` with desktop and
  phone jpgs baked from the settled scene (`site_look` or `web_capture` of
  the page with copy hidden, brought in with `site_workspace` import),
  106 and 61 KB. Reduced motion on a GL device: the same pile is
  pre-settled with `advance(7)` and drawn once, no loop, no drag.
- Cluster: 28 instances, same field. Reduced motion or poster: cluster at
  rest, still.
- Buttons: nothing is created for touch; buttons are plain.
- Cards: two columns, three rows, same code; `rowGap` is read from CSS.
- Inertia: scroll skew and trailing plates stay on touch; the follower is
  not created. Reduced motion: no loop, plain layout.

## Pitfalls hit

- Bodies never slept (capsule and ring creep): see Sleep above.
- Spring forces applied with `wakeUp = true` every step wake a field
  that was put to sleep: return early from the hook while asleep.
- A convex hull fills holes: a ring collider is a puck; use several
  capsules if something must pass through the hole.
- Cards wedged in their lanes: x padding equal to the lane width.
- Manual stepping for tests (`advance(s)`) and a real rAF loop
  together double-step: in test mode schedule no rAF at all.
- `world.free()` then any `step()` throws; cancel the frame first.
- Quaternion passed to `setRotation` must be unit length.

## Never-list check

Page chrome was built to the owner's never list: warm bone ground with
a vignette and film grain (`public/grain.svg`), ink, orange and brass
palette, real photographic art (the camera model and stills baked from
it) and no placeholder shapes. Cards (04) are six different surfaces
(three photo crops, ink, orange, outlined), not an icon grid; hovers
are a lift and tilt or a clip-path change, never a fade alone; only
transform, opacity and clip-path animate.

## Verify

Check the page at every width of the list (320, 390, 768, 1024, 1440, 1920 px
and a phone held sideways) with `site_check`, look at the settled and mid-motion
frames with `site_look`, and confirm after a throw that the loop goes idle (no
frames while everything sleeps). Test with the tab hidden, reduced motion on,
and a touch device.

## Sources

[S39380] Lusion. [S39381] Endless Tools. [S39382] Rapier package.
