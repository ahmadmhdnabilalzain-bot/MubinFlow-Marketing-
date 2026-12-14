# Multi-plane depth and parallax: CSS first, WebGL when blur is needed

Verified: 2026-12-14

When you need X, read from the line of Y. Lab: `lab/cap-depth/`
(Astro 5, three r187, R3F 9, drei 10, postprocessing 6.39). Pages:
`/css-depth`, `/r3f-depth`, `/relight`. Shots in `lab/cap-depth/shots/`.

## Choose: CSS or WebGL

- CSS is enough when planes only move and scale: layered art, text at
  different depths. Zero script for the base layout.
- WebGL is needed when depth must change the picture: blur by
  distance (depth of field), real lighting, 3D objects, shaders.
  Lusion's first frame is lit 3D objects overlapping at several
  depths [S39500]; no CSS stack can do that. Layered landscape
  parallax, the demo here, is the CSS case that WebGL only improves
  with focus blur.
- Rule: start in CSS. Move to WebGL only for a named effect CSS
  cannot draw, and keep the CSS stack as the poster.

## Make the art real first: Blender depth plates

Hand-drawn SVG shapes were tried first and rejected as placeholder
art. The plates are now Blender (bpy, `pip install bpy`) renders:

- `tools/blender/terrain.py`: numpy height fields (sharp-crested
  dunes, ridged range). `scene.py`: one mesh per depth band (mount,
  far, mid, near, fore), sky from the Sky Texture node (multiple
  scattering), sand with a wave-ripple bump, Cycles on CPU.
- Plates [S39504]: for each band only that mesh is visible to the camera
  (`visible_camera=False` on the rest keeps their shadows), film
  transparent. Each plate therefore holds real content and real
  light, and stacking them leaves no holes when the camera moves.
  A huge floor plane rides with the deepest plate so gaps show sand,
  never sky.
- `tools/compose.py` grades (warm) and adds depth haze per plate
  (mount 62 percent to fore 0), writes WebP: six plates 14-114 KB
  each at 1920x1080. Total render time on 4 CPUs: about 6 minutes at
  64 samples with the denoiser.
- Tuned: sun 8.5 degrees up, backlit from the left (rotation -25),
  exposure -0.55, AgX Punchy. A sun near 6 degrees flattened the
  sand to one tone: raking shadows need about 8-12 degrees.

## Technique 1: CSS-only multi-plane (`/css-depth`)

One sticky stage with `perspective: 900px`. Each layer sits at
`translateZ(-d * 100px)` and is scaled by `1 + d * 100/900` so it
still fills the frame. Scrolling dollies the whole `.world` toward
the camera with a scroll-driven animation, so near planes travel
further than far ones with no per-layer maths [S39501].

```css
.layer { --d: 0; position: absolute; inset: -10% -10% -4%;
  transform: translateZ(calc(var(--d) * -100px))
    scale(calc(1 + var(--d) * 0.1112)); }
.world { transform-style: preserve-3d; }
@supports (animation-timeline: scroll()) {
  .world { animation: dolly linear both;
    animation-timeline: scroll(root block); }
  @keyframes dolly { to { transform: translate3d(0, -4%, 430px); } }
}
```

Pointer: a 12-line script writes `--px`, `--py` (-1..1) on the rig;
CSS turns them into `rotateY(calc(var(--px) * 3deg))`. Real
perspective then separates the planes. Optional layer: the page is
complete without it. Text at its own `translateZ` (title +140px,
tags -380..+60px) gives type depth against the art.

Tuned: 6 planes, step 100px, perspective 900px, dolly 430px, pointer
3deg and 2.2deg, ease 0.35s, layers oversized 120% so edges never
show. Baked haze per plate (see above) is the cheapest depth cue.

## Technique 2: R3F in an Astro island (`/r3f-depth`)

Same plates, same table of depths (`components/layers.ts`). Mount with
`client:only="react"` (no server render for WebGL) [S39503]. The page
draws a flat poster of the same layers underneath, so first paint is
never empty; the canvas fades in on `onCreated`.

- Planes: each fills the frame at the rest camera, bottom aligned
  (`Plane.tsx`), 22 percent margin. Size from the camera fov, not
  magic numbers.
- Rig (`Rig.tsx`): scroll progress of the tall section drives camera z
  8 -> 4.2 (smoothstep), pointer orbits x/y; `MathUtils.damp`, never
  set raw.
- Depth of field (`Focus.tsx`): `DepthOfField` with `bokehScale 3.2`,
  focus range 9 world units; each frame set
  `circleOfConfusionMaterial.worldFocusDistance = cam.z - focusZ`,
  focusZ sliding -23 -> -9 (rack focus from range to dunes) [S39502].
- Cut-out planes use `alphaTest 0.5` so they write depth (DoF reads
  it); glow planes are `transparent`, `depthWrite=false`. Without
  depth writes the blur treats them as empty sky.
- Textures: WebP drawn to a canvas at 2048 px (desktop) or 1024 px
  (phone), `generateMipmaps=false`: 6 layers cost about 55 MB at
  2048, so pick the width by tier.
- Camera near 1, far 70: a wide near/far range wrecks depth precision
  and the blur steps.

## Technique 3: pointer-lit render with a normal map (`/relight`)

Owner rule 4jb bans rounded content cards, so the "dynamic light"
demo is a lit scene, not a card. Blender renders a second image from
the same camera: the camera-space normal of every pixel
(`scene.py normal`: emission shader, rgb = n * 0.5 + 0.5, Standard
view transform, bump at strength 0.1 so the dune shape dominates).
A 40-line fragment shader (`relightShader.ts`) lights the beauty
render again: ambient 0.42, diffuse `max(n . l, 0)`, Blinn specular
(power 48, warm), falloff `1 / (1 + d^2 * 5)`, lamp height 0.35.
The lamp follows the pointer, damped (rate 6). The result is
visibly dynamic: ripples flare under the lamp and dune shadows stay.

- Phone (`hover: none`): no pointer; scroll progress carries the lamp
  across the frame. Reduced motion: no canvas, the lit render stays
  as a poster and the text switches to the dark ink.
- Cost: one quad, two textures (143 KB and 99 KB), no geometry.
- Pitfall: a ripple bump at full strength turned the whole sand
  normal into noise: keep ripples at a tenth of the dune normal.

## Phone and reduced motion

- Phone (`hover: none`): no gyroscope, no pointer. Depth is scroll
  only: CSS dolly works as is; R3F skips DoF, uses dpr 1, 1024 px
  textures and `antialias: true` (no composer means no MSAA).
  The lamp is driven by scroll progress.
- Reduced motion: CSS stack flattens (`transform: none`, 100svh, no
  animation) and stays designed; R3F does not mount the canvas at
  all, the poster remains. 
- No `animation-timeline` support: the stage stays at its rest pose.

## Pitfalls hit

- Dark text on pale sand: the first cream title was unreadable on
  the render. Text over art takes an ink token (`--on-art`).
- Gaps between Blender bands showed bright sky: add a deep floor.
- Title at 12vw was cut at the left once `translateZ(140px)` scaled
  it 1.18x: size type for its scaled width.
- `alphaToCoverage` helps edges only with MSAA (composer
  `multisampling`); on the phone path it leaves a pale fringe.
- Heavy blur turns small far stars into large bokeh discs: lower
  `bokehScale` or keep point lights out of the far planes.
- `mix-blend-mode` inside `preserve-3d` is unreliable: use plain alpha
  for the sheen.
- Headless SwiftShader renders R3F slowly: allow 30 s per shot.

## Never-list notes

Grain overlay on every ground; no cards, pills or dashboards; motion
is transform and opacity only; hover is a moving light, not a fade.
Rule 4jb: only `/r3f-depth` and `/relight` are real spatial depth.
`/css-depth` is layered divs under a perspective camera: use it as
the no-WebGL fallback, not as the headline effect.

## Evidence and honest gap

Reference [S39500] shows lit 3D objects, a different class of image
from this layered landscape. What matches: overlapping planes at
distinct depths, a focal plane that changes, pointer response. What
is missing: modelled 3D objects, real-time lighting and material
variety, scene transitions. The renders are real but plain: smooth
procedural terrain, no vegetation or props, plasticky rock.
Tier-1 realism needs the
3D recipes (`3d-*.md`) on top of this rig.
