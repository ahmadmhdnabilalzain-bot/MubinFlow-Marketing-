# Writing a 3D shot

A shot is data. You describe what is in the frame, how it moves, how it
is lit and how it is filmed; the renderer returns a numbered image
sequence. Nothing is animated by hand: weight, bounce and settling come
from a physics simulation, light and shadow from a physically based
renderer, blur and depth of field from a camera model.

Units are **centimetres**, seconds and degrees. **Y is up**; the camera
looks down negative z by default. The same description renders with two
engines (see "Choosing an engine"). A `seed` and the description give
the same frames every time.

## The pieces

- `canvas`: `width`, `height` (even), `fps`, `seconds`.
- `objects`: what is in the shot; see below.
- `surface`: the table or floor: material, friction, bounce, and
  optional invisible `bounds` that keep a pile in frame.
- `lights`: `area` (soft box), `directional`, `point`. `intensity` is
  the linear value a white card facing the light reads. An optional
  `sweep` moves the light.
- `environment`: `studio` (soft panels for reflections and fill) or
  `color`.
- `camera`: `position`, `lookAt`, vertical `fov`; `push` (move to a
  second position), `orbit` (degrees round the target), `dof` (`focus`
  point and lens `aperture` radius in cm).
- `simulation`: `gravity` (cm/s², default -981), `substeps`, `seed`.
- `render`: `samples`, `shutter` (0 to 1 of a frame), `denoise`,
  `transparent`, `exposure`.

### Objects

`model` is one of `bean` (length, crease), `sphere`, `box`, `can`
(radius, height, bevel; the label band takes the object's `texture`, the
ends are brushed metal). A procedural model is generated, so it needs no
file.

- `count` above 1 needs a `scatter` box: `center`, `size`, `minGap`,
  `spin` (rad/s). Positions and orientations are drawn from the seed.
- `scaleJitter` and `material.colorJitter` vary each copy.
- `physics.mode`: `dynamic` (falls, collides, settles), `static`, or
  `none` (placed; `spinPerSecond` turns it at a set rate).
- `material`: `baseColor`, `roughness`, `metallic`, `clearcoat`,
  `clearcoatRoughness`, `bumpStrength`/`bumpScale` (procedural grain),
  `texture` (a file in the texture folder, wrapped round a `can`).

## Worked shot 1: coffee beans (`coffeeShot` in `src/shots.ts`)

About 150 beans fall into frame from a box above it, collide with each
other and a matte surface, bounce, roll and settle. A soft key light
from the left gives a visible shadow; a studio environment gives the
reflections; the lens is open enough to blur what is not at the landing
point; the camera pushes in slowly.

What makes it read as heavy rather than drawn:

1. `simulation.gravity` and the drop heights set the fall time. At
   -250 cm/s² a bean from 120 cm lands in about 1 s; use -981 for real
   time and drop from lower down.
2. Friction 0.9 and restitution 0.5 on the beans (the surface is 0.8
   and 0.25) multiply in both engines: bounce is about 0.12, enough to
   hop and roll, not enough to scatter.
3. `surface.bounds` keeps the pile in frame; without it beans roll away.
4. `render.shutter: 0.5` is a 180 degree shutter: the streak of a
   falling bean is as long as half a frame of its travel.
5. Every bean is a separate, slightly different copy (size, colour).

## Worked shot 2: a pack turning under a moving light (`packShot`)

A can turns at 90 degrees a second while a soft light sweeps across it
from the left to the right and a cool rim light holds still. The label
is a real texture (`assets/label-demo.png`, drawn by
`scripts/make-label.cjs`); the ends are metal and pick up the
environment; the floor is glossy black and shows a reflection. The
camera pushes in a little.

What it shows that the first shot does not: texture mapping, metal and
clear coat, a light that moves, a reflection, no physics at all.

## Run it

```
pnpm --filter @payroll/marketing-studio-three-d render coffee \
  --engine three --out /tmp/beans --textures packages/studio/three-d/assets
```

Options: `--from/--to/--step` (1-based frames), `--samples`, `--width`,
`--height`, `--seconds`, `--beans`, `--tracks file.json` (use the motion
of another run, so two engines draw identical motion). A JSON file with
a shot description can be given instead of `coffee` or `pack`. A
description that is wrong is refused with the field and the reason,
for example `objects.bean: count 150 needs a scatter box`.

## Choosing an engine

See `docs/research/s3-three-d.md` for timings. In short: Blender
(`--engine blender`) for the final, close, glossy, many-body frames
where light must be right; Three.js (`--engine three`) when the shot
must be fast, interactive to preview, or live in a page.
