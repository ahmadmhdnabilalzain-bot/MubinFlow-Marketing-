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
- `lights`: `area` (soft box; `sizeY` makes it a strip),
  `directional`, `point`. `intensity` is the linear value a white card
  facing the light reads. An optional `sweep` moves the light, on any
  easing curve. `lighting` adds a named rig (see "Sets and light").
- `set`: the place the objects stand in (see "Sets and light").
- `environment`: `studio` (soft panels for reflections and fill) or
  `color`.
- `camera`: `position`, `lookAt`, vertical `fov`; `push` (move to a
  second position), `orbit` (degrees round the target), `dof` (`focus`
  point and lens `aperture` radius in cm), `frame` (hold named objects
  in a safe zone) and `focusPull` (focus keyed over time). Every move
  takes an easing: `linear`, `ease`, `in`, `out`, or a cubic bezier as
  four numbers `[x1, y1, x2, y2]`, the same four a studio
  `cubic-bezier()` takes, with x in 0 to 1.
- `simulation`: `gravity` (cm/s², default -981), `substeps`, `seed`.
- `render`: `samples`, `shutter` (0 to 1 of a frame), `denoise`,
  `transparent`, `exposure`, `contactShadow` (Three.js: `radius` in cm,
  `strength`, `samples`). A transparent render leaves the set out.

### Objects

`model` is one of `bean` (length, crease), `sphere`, `box`, `can`
(radius, height, bevel; the label band takes the object's `texture`, the
ends are brushed metal) or `panel` (see "The panel"). A procedural
model is generated, so it needs no file.

A can's label is a picture wrapped once round it. Only about a third of
the circumference faces the camera, so keep everything that must be read
inside the middle third of the texture and turn the can so that the
middle faces the camera at the moment you want it read
(`assets/label-demo.png`, `scripts/make-label.cjs`).

- `pour` (instead of `scatter`) lets `count` beans leave a narrow
  source over time: `source`, `radius`, `from`, `until`, `speed`. Give
  the beans `linearDamping` and `angularDamping` in `physics` so that
  they stop on a slope. Rapier simulates it once and both engines draw
  the same heap.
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

## Sets and light

A `set` is one of:

- `seamless`: floor, a curved sweep and a wall in one surface, its
  colour graded from `color` at the floor to `colorTop`; `radius`,
  `backDistance`, `height`, `roughness`. Use it when the object should
  stand in a place and not on a plane.
- `tabletop`: a plane with a named material, `paper`, `stone` or
  `darkGloss`, with a different `color` if wished. Each has a fine bump
  and variation in roughness and colour across the surface, so no patch
  of it is one flat value (`roughnessVariation`, `colorVariation`,
  `variationScale` in a `material` do the same for any surface).
- `void`: a dark glossy floor under a dark space with a soft glow at the
  horizon (`floor`, `horizon`, `horizonHeight`). The horizon sits at the
  height of the camera, so keep the glow low and soft.

`lighting` names a rig and the point it lights: `softbox` (a soft key, a
fill at a fifth of it, a rim), `darkEdge` (two narrow strips behind the
subject draw its edges, almost nothing from the front), `highKey`
(a large overhead box and two wide fills) and `top` (one light almost
overhead). `scale` moves the lights nearer or further, `intensity`
scales them all. Each rig is area lights plus panels that appear in
glossy reflections, in both engines. Explicit `lights` may be given as
well: a moving strip across a rig is the usual way to get a travelling
highlight.

## Framing

`camera.frame` holds the named objects in a safe zone of the canvas at a
share of it: `subjects`, `fill` (0.1 to 1; 0.8 means the subject spans
80 per cent of the safe zone in its tighter direction), `fillTo` (the
share at the end, on the push's easing) and `safe` (top, right, bottom,
left margins as fractions; the defaults keep clear of the areas a feed
covers with its own buttons). The camera's `position` gives only the
direction it looks from; distance and aim are solved from the objects'
bounds for every frame, so a push or an orbit keeps the subject framed.
A test projects the bounds in every frame. Leave headroom by raising
`safe.top`: the group then sits lower and the area above is clear for
text.

## The panel

`panel` is a slab for screens and cards: `width`, `height`, `depth`,
`corner` (radius), `bevel`, `image` (any PNG in the texture folder, laid
on the front face), `glow` (how strongly the picture shines, as a screen
does) and `finish`: `glass` (black, coated, a mirror-clear face),
`plastic` or `anodised` (metal with a fine brushed bump). Glass is a
coated, reflective surface, not a refracting one: Blender does not trace
refraction here and Three.js cannot. The pictures are drawn by
`scripts/make-interface.cjs` from a made-up interface for a fixture
client.

`camera.focusPull` keys the focus over time: `keys` of `{ at, focus }`
(a point or an object id), `easing` between keys. Hold a key for a
moment by repeating it. The depth of field itself comes from
`dof.aperture`, the lens radius in cm: 0.1 to 0.3 for beans close up,
about 1 for objects 10 to 40 cm apart seen from 50 cm.

## Which engine for which shot

| Shot | Three.js | Blender |
| --- | --- | --- |
| Final of a glossy or glass object, reflections, area-light glints | no | yes |
| Many bodies, heap, pour, motion blur | yes (about the same look) | yes |
| Screens and cards, dark floor | yes (mirror) | yes (true reflection) |
| Preview, rough cuts, a page that renders live | yes | no |

Three.js has a planar mirror for flat floors (`material.mirror`, set by
the `darkGloss` and `void` floors), contact shadow from a screen-space
pass, shadows from the lights and an environment for reflections. It
does not draw a strip light as a streak on glass: a point light gives a
point, and the clear-coat roughness is floored at 0.1 so that point does
not become a bright disc when out of focus. Blender does.

Liquids are not in this round. They wait for a render host with a GPU
(a fluid simulation and refraction are not workable on a few CPU
cores); until then a pour is beans, grains or other solids.

## Using a render in the studio

The render is a numbered PNG sequence (`frame_0001.png` ...), or the
video made from it with `--video out.mp4` (H.264). The studio reads
either as a source of kind `sequence`, and the `overlay` component puts
it in a composition. An example only; the studio package is not touched
here:

```
sources: [{ "id": "heap", "kind": "sequence",
  "path": "renders/heap/frame_%04d.png", "fps": 30, "alpha": false }]
clips: [{ "id": "heap-clip", "component": "overlay", "from": 0,
  "to": 119, "props": { "source": "heap", "x": 0.5, "y": 0.5,
  "width": 1 } }]
```

With `render.transparent: true` the frames carry the objects and their
shadows on alpha and no set, so the studio supplies the background and
`alpha: true` keeps it. Text and the call to action go in their own
clips above the overlay, never inside the render.

## Making a model for the web

A shot can leave as one 3D model file (GLB) instead of pictures. In
`media_render` use route `shot` and mode `model` (no `times`; a task
may make 3, a piece 9). The exporter, `engines/blender/export_glb.py`,
builds the shot's objects and materials with `scene_build.py`, with no
camera, animation or render, and writes `model.glb` and `model.json`.

- Units are metres, Y up; transforms are applied; PBR materials
  (base colour, metal, roughness) are kept. Procedural bumps and
  variation are not baked: give a part a texture or a plain colour
  if the page must show it.
- Textures are embedded and never larger than 2048 px a side.
- Meshes are Draco compressed where the Blender build has the Draco
  library. The pip `bpy` wheel does not, so there `model.json` says
  `"draco": false` and the file is plain; never claim compression
  from the settings, read the flag.
- `model.json` holds `triangles`, `materials`, `bytes`, `bounds`
  (min and max, metres) and `draco`. A model over 500,000 triangles
  or 20 MB is refused in words; lighten the shot (fewer objects or a smaller
  `count`) and ask again.
- Load it in a page with the plain `GLTFLoader` and, if `draco` is
  true, a `DRACOLoader` with its decoder files copied into the page.

Only what the shot holds is exported: the floor, the walls, the lights
and the backdrop stay behind. A model authored this way is real
authored 3D; a stock file or a generated one is not what this makes.

## Run it

```
pnpm --filter @payroll/marketing-studio-three-d render coffee \
  --engine three --out /tmp/beans --textures packages/studio/three-d/assets
```

The named shots are `coffee`, `pack`, `panel`, `depth` and `heap`.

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
