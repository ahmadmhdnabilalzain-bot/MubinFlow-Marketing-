# Real depth: layered plates, a camera in Z, and light that moves

Verified: 2026-12-14

When you need X, read from the line of Y. Start code: seed
`templates/cap-depth-starter/` with `site_workspace` (act `seed`).
It holds both scenes below, a phone path and a reduced-motion path.

**Objects are never drawn in code.** A thing a visitor would name
is a generated picture or film, the client's own picture, or a 3D model
that is generated, scanned or supplied. Ask the picture seat for it.
The plates of a depth scene are generated pictures or the client's
own, never renders of terrain or objects built by script. The sample
plates are not copied when the starter is seeded.

## Choose the technique

- Layers that only slide and scale: CSS perspective is enough, and
  works with no script (scroll-driven animation timelines [S39501]).
  Use it as the fallback when WebGL is absent.
- Blur that depends on distance, a camera that moves through space,
  light that moves over a surface: WebGL. This is the headline
  effect; a stack of divs is not depth a visitor believes.
- Tier-1 sites do this with rendered plates or depth maps, not
  vector art: Lusion ships a depth map per project tile and a single
  fixed canvas [S39216], and its first frame is lit objects at several
  depths [S39500]. Plan on made imagery, never drawn shapes.

## 1. Make the plates (do this before any code)

Use `media_render` (Blender). The aim is one image per depth band,
all from the same camera so they line up when stacked.

- Build the scene in bands by distance (mountains, far, mid, near,
  foreground). Terrain from height fields: sharp-crested dunes, a
  ridged far range, ripples as a bump texture on the sand.
- Sky from the Sky Texture node. Sun 8 to 12 degrees up and low on
  one side: a sun nearer 6 degrees flattened the sand to one tone;
  raking shadows need 8 to 12. AgX view transform, a little negative
  exposure.
- One render per band. In each, only that band is visible to the
  camera (turn camera visibility off on the others, so their shadows
  still fall), film transparent. Each plate then holds real content
  with real light, and stacking leaves no holes when the camera
  moves [S39504]. Add one huge low floor to the deepest plate so
  gaps show ground, never bright sky.
- Grade afterwards: warm grade, then haze by depth (about 60 percent
  toward the horizon colour for the far range, 40, 20, 8, 0 for the
  nearer plates). Export WebP, 1920x1080, 15 to 115 KB each.
- Second pass for light: the same camera, an emission shader that
  writes the camera-space normal (colour = n * 0.5 + 0.5), Standard
  view transform. Keep bump on ripples to a tenth of the dune
  normal, or the sand turns to noise.
- Real surface, not drawn shapes: sun discs, arches, waves and
  blobs are placeholder art and fail review.

## 2. Camera through Z (`stage.js` in the starter)

Planes at distinct depths in one three.js scene, one perspective
camera. Scroll moves the camera along Z, the pointer orbits it a
little, both damped.

```js
const p = smooth(progress(section));          // 0..1 through section
const z = restZ + (endZ - restZ) * p;          // 8 -> 4.2
cam.position.z = MathUtils.damp(cam.position.z, z, 5, dt);
cam.position.x = MathUtils.damp(cam.position.x, mouse.x * 0.55, 4, dt);
cam.lookAt(0, 0, -20);
```

- Size each plane from the camera, not by eye: height at distance d
  is `2 * d * tan(fov / 2)`; make the plate 22 percent larger than the
  frame and bottom-align it. Depths used: sky -42, range -32, far -23,
  mid -14, near -6.5, foreground -2.
- Section 320svh tall with a sticky 100svh stage. Use `svh`.
- Cut-out plates use `alphaTest 0.5` so they write depth.
- Camera near 1, far 70. A wide range wrecks depth precision.
- Pointer parallax is a camera move of 0.55 units: small by design.

### Depth of field that follows the scroll

Use the postprocessing library's `DepthOfFieldEffect` [S39502]:
world focus range 9, bokeh scale 3.2, half-resolution. Each frame
set `circleOfConfusionMaterial.worldFocusDistance = cam.z - focusZ`
with focusZ sliding from -23 (the far range) to -9 (the dunes) as
the page scrolls: the eye is pulled in as the camera walks forward.
Heavy blur turns tiny far points into large discs: keep bokeh low.

## 3. A lamp over a finished render (`light.js`)

One full-screen quad, two textures (the lit render and its normal
image), a fragment shader that lights the render again: ambient
0.42, diffuse `max(dot(n, l), 0)`, Blinn specular (power 48, warm),
falloff `1 / (1 + d * d * 5)`, lamp height 0.35 over the surface.
The lamp follows the pointer, damped at rate 6. Ripples flare under
the light and shadows stay. Cost: two textures, no geometry.

## Phone and low tier

- No gyroscope. Depth comes from scroll alone; the lamp follows the
  scroll position instead of a pointer.
- No depth-of-field pass, device pixel ratio 1, plate textures at
  1024 px instead of 2048 (six plates at 2048 cost about 55 MB).
- Without a multisample pass the cut-out edges are ragged: set
  antialias on for the phone renderer.
- Keep the poster (the flat stack of plates) under the canvas and
  fade the canvas in when ready, so first paint is never empty.

## Reduced motion

Do not start WebGL at all. Show the flat plates as a poster, a
single 100svh frame, with the headline in the dark ink. It must still
look designed.

## Text over the art

Pale sand under cream type is unreadable. Pick an ink per scene: dark
brown over the bright plates, cream over the lamp-lit dark one.
Headline 9vw and up, body 16px.

## Pitfalls hit

- Plates drawn in a vector tool read as placeholder: render them.
- Bands that do not overlap show bright gaps: add a deep floor.
- A cut-out plate without depth writes is invisible to the focus
  blur, which then treats it as empty sky.
- A wide camera depth range makes the blur step visibly.
- Cream headline on the bright plate fails contrast.
- Software rendering in a headless browser is slow: wait up to
  30 seconds for a still.

## Evidence and honest gap

Reference: a lit-object first frame at several depths with a moving
camera [S39500][S39216]. What this reaches: real parallax, a focal
plane that moves, and light that follows the pointer, all from real
renders. What it does not reach: modelled products or props, material
variety, scene changes. The terrain here is smooth and procedural,
with plasticky rock; for a client, build the plates around the
client's own subject.
