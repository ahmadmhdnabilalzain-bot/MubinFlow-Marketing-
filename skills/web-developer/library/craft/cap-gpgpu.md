# GPU particles: FBO state, curl noise, morph targets

Verified: 2026-12-14

When you need tens of thousands of moving points that morph between
shapes, read from "Technique". Sibling recipes:
[instanced field](cap-gpgpu-field.md) and
[assemble on scroll](cap-gpgpu-assemble.md). Starter:
`templates/cap-gpgpu-starter/`: `site_workspace` act `seed`, then
`install`, `build`, `preview`. It already holds the system below; edit
the shapes and the colour ramp (`colors` option) to the client's
palette, the default teal and coral is a placeholder, not a brand. Do
not change `src/lib/targets.js`: a changed copy is refused for its 2D
canvas.

## Technique

Particle state lives in two float textures (position, velocity), one
texel per particle. A fragment shader updates them (GPGPU, "FBO
particles"); a vertex shader reads the same texels to place one
`THREE.Points` draw call. The CPU only sets uniforms. Morph = two
target textures (from, to) and a progress uniform; each particle
springs to `mix(from, to, m)` with its own staggered `m`, while curl
noise swirls it in flight. Three shapes are baked once: a Fibonacci
sphere, text pixels from a 2D canvas, and a surface sample of a glTF
(a CC0 camera model).

## Who uses it

Lusion's about-hero simulation keeps position and life in float render
targets, 128 x 192 texels on desktop (24,576) and 128 x 128 on mobile
(16,384), seeded in a spherical shell, with curl noise uniforms
[S39321]. It draws lit instanced meshes, not points, sized by life
[S39321]. Its home hero is a lit instanced cluster [S39320]. Active
Theory could not be studied: the capture stopped at a loader
[S39322]. Our counts are higher (65,536 and 16,384) because the brief
asks for them; the points are unlit, so the look is lighter than
Lusion's meshes. Honest gap: no per-particle lighting here.

## Minimal code

Compute with three's addon [S39323]; two variables, each depends on
both:

```js
const gpu = new GPUComputationRenderer(size, size, renderer);
if (half) gpu.setDataType(HalfFloatType);       // phones
const posVar = gpu.addVariable('texturePosition', posFrag, dtPos);
const velVar = gpu.addVariable('textureVelocity', noise + velFrag, dtVel);
gpu.setVariableDependencies(posVar, [posVar, velVar]);
gpu.setVariableDependencies(velVar, [posVar, velVar]);
const err = gpu.init();                  // string on failure: throw it
// every frame
gpu.compute();
points.material.uniforms.tPos.value = gpu.getCurrentRenderTarget(posVar)
  .texture;
```

Velocity pass (`src/shaders/sim-velocity.glsl`), the whole idea:

```glsl
float seed = texture2D(tSeed, uv).x;
float m = smoothstep(seed * 0.45, seed * 0.45 + 0.55, uMix);
vec3 target = mix(a.xyz, b.xyz, m) * uScale + uOffset;
float travel = 4.0 * m * (1.0 - m);            // 0 at rest, 1 mid-flight
vec3 f = (target - p) * uSpring;
f += curl(p * uFreq + vec3(0.0, 0.0, uTime * 0.12))
  * (uNoise + uTravel * travel);
vec3 d = p - uPointer;
f += d * uPush * exp(-dot(d, d) / (uRadius * uRadius));
vec3 vel = (v.xyz + f * uDt) * exp(-uDrag * uDt);
gl_FragColor = vec4(vel, mix(a.w, b.w, m));   // w = tone for colour
```

`curl()` is forward differences of three offset simplex potentials: 12
noise calls per particle per frame (`src/shaders/noise.glsl`; simplex by
McEwan, Ashima Arts, MIT: LICENSE of stegu/webgl-noise, read
2026-12-24; keep its notice). Render pass: `aRef` attribute
holds each particle's texel; the vertex shader does
`texture2D(tPos, aRef)` and sets `gl_PointSize = uSize * uPx / -mv.z`
with `uPx = canvasPx / (2 * tan(fov / 2))`.

Targets (`src/lib/targets.js`) each return `n * 4` floats, xyz plus a
tone:

- Sphere: `y = 1 - 2 (i + .5) / n`, angle `i * 2.39996`, 3 percent shell
  jitter.
- Text: draw lines on a 2D canvas, collect pixels with alpha above 128,
  pick `n` at random with sub-pixel jitter, z jitter 0.12. Scale by the
  widest line so any word fits a given width.
- Mesh: clone every mesh geometry into world space, split `n` by area,
  `MeshSurfaceSampler` per mesh with a seeded generator [S39324], then
  rotate, centre and fit a `{w, h}` box. Mesh index becomes the tone, so
  body, lens and strap take different colours.
- Cloud: random points in a box, the start and "before" state.

Swap target textures, never copy data into them (see Pitfalls):

```js
sys.setTargets(tex[from], tex[to]);   // uniforms only, no upload
```

## Settings that matter

Values tuned on 1440 x 900 and 375 x 812 stills [judgment]:

- Counts: high 256 x 256 = 65,536; low 128 x 128 = 16,384. `?n=`
  overrides the side for tests.
- Spring 5, drag 3.4 (damping ratio about 0.76), hold noise 0.09, travel
  noise 3.2, noise frequency 0.55. Hold noise 0.35 blurred the letters;
  0.09 keeps them crisp with a shimmer.
- Morph 2.6 s, stagger `smoothstep(seed * .45, seed * .45 + .55, mix)`.
- Pointer push 5, radius 0.7 world units, in the same pass.
- Points: additive blending, opacity 0.6, size 0.018 world units on
  desktop; 0.024 x 1.9 on low (a quarter of the points, so bigger).
  At full opacity 65k additive points saturate to a pale blob.
- Colour ramp by tone: deep teal `#1f7a80`, sage `#5fb3a8`, pale
  green `#cfe3d9`; speed pushes toward coral `#f0a58a`. No pure
  white, no purple-blue.
- Layout: content box 6.8 x 3.6 desktop, 3.6 x 3.6 portrait; desktop
  scale 0.82 and offset (0.3, -0.45) keep shapes clear of the copy.
- Memory: 2 variables x 2 ping-pong targets x 256 x 256 x 16 bytes is
  4 MB; each target texture is 1 MB; low tier is a quarter of that.

## Tiers, DPR, pause

`src/lib/tier.js` (no three import): poster when there is no WebGL2 or
the renderer string says SwiftShader, llvmpipe or software; low when
the pointer is coarse, memory or cores are 4 or fewer, or width is
under 700; else high [judgment]. DPR = min(device, tier cap 1.5 high or
1.25 low, sqrt(pixel budget / area)); budget 2560 x 1440 high and
1.2 MP low, the same cap Lusion ships [S39216]. `startLoop()` sleeps
on `IntersectionObserver` and `visibilitychange`. Load three after LCP
([performance tier](3d-performance-tier.md)).

## Phone version and low tier

16,384 points, half-float state (iOS cannot render to full float
reliably [judgment]; half keeps three decimals below 2 units, enough
for a spring that returns to a target). Portrait changes the word to two
lines (FL / OW) with width 3.1 and the camera fits a 3.6 square, so the
shapes use the full width. Shape buttons are plain underline text,
44 px high. Not run on a physical phone: frame times are unmeasured.

## Reduced motion and poster

- `prefers-reduced-motion`: sim noise 0, button clicks snap (mix = 1),
  150 settle steps, one render, no loop. Still a designed frame.
- No GL or software GL: a `<picture>` poster (canvas only, 118 KB
  desktop, 59 KB phone) stays visible; shape buttons hidden. The poster is the
  LCP element and the canvas fades in over it (0.8 s).

## Pitfalls hit

- `Float32Array.set(texture)` does nothing and throws nothing: a first
  `setTargets` that copied into textures left every target at (0,0,0)
  and the whole cloud collapsed to a blob. Swap the texture objects.
- A `PerspectiveCamera` keeps aspect 1 until you set it: shapes were
  stretched. Set `camera.aspect` in the resize handler.
- Software GL is flagged as poster tier; force `?tier=high|low` in
  tests. A capture taken inside the 0.8 s fade shows the poster ghost.
- Additive blending at 65k points saturates; lower opacity and size
  before touching colours.

## Test

Step the simulation with fixed 1/60 s ticks so frames repeat: sphere, word,
camera and a mid-morph, at 390 and 1440 with `site_check` (every width of the
list: 320, 390, 768, 1024, 1440, 1920 px and a phone held sideways) and
`site_look`. Force the tier from the query string, because software GL is
classed as poster. Real GPU frame time is not measured here; check a mid-range
phone if one is held, else a throttled profile labelled as such.

## Failure it prevents

A CPU particle loop that drops to single-digit fps at 20k points; a
morph that teleports; a 65k scene on a phone; a blank page where WebGL
is missing.

## Sources

[S39320] [S39321] [S39322] Observed sites. [S39323] GPUComputation
Renderer. [S39324] MeshSurfaceSampler. [S39216] Lusion pixel cap.
