# Websites: live 3D with three.js, part 2

Follows `make-3d-live.md` (D1-D9). Same version, same rule: all ran here
unless it says "not run".

## D10. Animation clips tied to the scroll

A GLB may carry clips in `gltf.animations` (doors, lids, parts). Play one
with a mixer and set its TIME from the scroll, so it runs both ways. No
model of ours had a usable clip, so what ran is a clip written in code:
```js
const clip = new THREE.AnimationClip('show', 2, [ // or gltf.animations[0]
  new THREE.NumberKeyframeTrack('.rotation[y]', [0,1,2], [-.6,.15,1.2])]);
const mixer = new THREE.AnimationMixer(holder);
const action = mixer.clipAction(clip);
action.setLoop(THREE.LoopOnce); action.clampWhenFinished = true;
action.play();
const p = () => { const r = track.getBoundingClientRect();
  return Math.min(1, Math.max(0, -r.top/(r.height - innerHeight || 1))); };
// in step(): mixer.setTime(p() * (clip.duration - .001));
addEventListener('scroll', ask, { passive: true });
```
Page: a tall `.track` (320vh) with the stage `position:sticky;top:0`
(H2). The scroll is the visitor's own (B26). Change the words by the same
number. Reduced motion: `p = 0` or the end state, and the track back to
`height:auto`; ran: one screen tall, nothing moves.

## D11. Picking and turning by hand

The turn with weight is M6; use it. In 3D it is
`holder.rotation.y += dx * .008`, with `touch-action:pan-y`, the same cap
and decay, and arrow keys on the focused canvas. Picking adds:
```js
const ray = new THREE.Raycaster(), at = new THREE.Vector2();
const names = { Camera_01: 'Body and lens', Camera_01_strap: 'Strap' };
function pick(e) {
  const r = canvas.getBoundingClientRect();
  at.set((e.clientX - r.left) / r.width * 2 - 1,
    -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(at, camera);
  let o = ray.intersectObject(holder, true)[0]?.object;
  while (o && !names[o.name]) o = o.parent;   // part has child meshes
  say(o ? names[o.name] : 'Drag to turn');
}
```
Offer the same parts as real buttons: hover is not on a phone (B29).

## D12. A label that stays on its part

Take a point on the part once, then place real HTML each frame:
```js
holder.worldToLocal(point);               // once
holder.localToWorld(v.copy(point)).project(camera);   // every frame
tag.style.transform = `translate(${(v.x+1)/2*canvas.clientWidth}px,
  ${(1-v.y)/2*canvas.clientHeight}px) translate(-50%,3.2rem)`;
```
A thin line from the tag to the point. A part's `Box3` centre may be far
from what you mean (our lens mesh includes the finder windows): take the
vertices nearest the camera and box those.

## D13. Shaders for light, air and transitions

Never to draw a picture (B14). Three that ran:

**A cut by light** (the thing turns into its own line drawing). Clip the
model with a plane, draw its own edges on the other side, ride a thin
additive blade on the cut:
```js
renderer.localClippingEnabled = true;
const plane = new THREE.Plane(new THREE.Vector3(1,0,0), 2);
mesh.material.clippingPlanes = [plane];          // keeps x > -constant
const lines = new THREE.LineSegments(
  new THREE.EdgesGeometry(mesh.geometry, 22), new THREE.LineBasicMaterial({
    color: ink, transparent: true, opacity: .28,
    clippingPlanes: [new THREE.Plane()] }));     // the other side
mesh.add(lines);
// per frame, x = the blade: plane.constant = -x;
// lines plane: set(new THREE.Vector3(-1,0,0), x)
```
The blade is a `PlaneGeometry(.05,.75)` with a `ShaderMaterial`
(`blending: AdditiveBlending`, `depthWrite:false`, brightness
`pow(1-abs(uv.x-.5)*2, 6)` faded to the ends by `sin(uv.y*PI)`), facing
the camera, on only while cutting. End a custom fragment shader with
`#include <colorspace_fragment>` or the colour is wrong.

**Air.** `scene.fog = new THREE.Fog(background, near, far)`, the fog
colour equal to the background. Set near and far from the camera's
distance on every resize, or a phone (camera further back) loses the
whole scene in fog; two of ours did.

**A transition by noise** (the thing arrives out of the dark): D14.

## D14. TSL and WebGPU, with WebGL fallback

`WebGPURenderer` uses WebGPU where there is one and WebGL 2 elsewhere.
TSL is JavaScript that becomes either shader, so write it once. Import
map: `"three"` and `"three/webgpu"` to `build/three.webgpu.js`,
`"three/tsl"` to `build/three.tsl.js`.
```js
const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
await renderer.init();                    // before anything else
const shown = uniform(0);                 // 0 to 1, you drive it
const n = mx_noise_float(positionWorld.mul(14)).mul(.5).add(.5);
const reach = shown.mul(1.2).sub(.1);
const edge = float(1).sub(smoothstep(0, .06, reach.sub(n)));
const m = new THREE.MeshStandardNodeMaterial(); // copy maps across
m.maskNode = n.lessThan(reach);           // not there yet: not drawn
m.emissiveNode = color(accent).mul(edge.mul(3));
const near = uniform(1), far = uniform(9);   // from camera distance
scene.fogNode = fog(color(ground), rangeFogFactor(near, far));
```
A rim light is `float(1).sub(normalWorld.dot(view).abs()).pow(4)`. With
this renderer set the HDR `mapping = EquirectangularReflectionMapping`
and give it to `scene.environment` (no PMREM code). Node materials and
GLSL `ShaderMaterial` do not mix: pick one renderer per page.
What ran: the WebGL 2 fallback (`forceWebGL: true`) at both sizes. The
WebGPU path started here but drew nothing in a headless browser, so test
it on a real device before using it. If the page needs no TSL, use
`WebGLRenderer`: it is the proven one.

## D15. Many copies: instancing

One model in many places for one draw call per material:
```js
const inst = new THREE.InstancedMesh(o.geometry, o.material, n);
places.forEach(([x,y,z,r], i) => {
  m4.compose(pos.set(x,y,z), q.setFromAxisAngle(up, r), one)
    .multiply(o.matrixWorld);             // keep the part's own place
  inst.setMatrixAt(i, m4);
});
```
Do this for every mesh of the model after `updateMatrixWorld(true)`.
Ran: 8 lanterns of 5 parts in 11 draw calls with shadows.

## D16. Effects after drawing, and their cost

`EffectComposer` with `RenderPass`, the effect, then `OutputPass` (it
applies tone mapping and colour; without it the picture is wrong).
`composer.setPixelRatio` and `setSize` in the resize step.
```js
new UnrealBloomPass(new THREE.Vector2(1,1), .22, .35, 1);
// strength, radius, threshold: only what is over 1 glows
```
Raise `emissiveIntensity` over 1 on lamps only (ours 1.7). Strength .35
with intensity 4 turned the whole night scene into fog: cheap.
Cost measured: 11 draw calls without bloom, 25 with. Time per frame on a
real chip was not measured. Order to drop on a slow phone: bloom first,
then shadow size, then pixel ratio. Depth of field (`BokehPass`) and
ambient occlusion (`GTAOPass`) add passes; not run. Fix light and
material first: an effect does not hide a weak model.

## D17. Budgets: phones, frame rate, weight

- 30 new frames a second or more while anything moves (B28). Measure on a
  real phone; software rendering here cannot.
- Aim: under 100,000 triangles, under 30 draw calls, textures 1k, pixel
  ratio 1.5 on phones. Ours ran 11 to 25 calls, about 54,000 triangles.
  Read `renderer.info.render`.
- Weight, unminified and gzipped: `three.core.js` 290 KB plus
  `three.module.js` 129 KB; model and light file on top. Words come
  first (H7).
- Idle means no drawing (D3). Stop any loop off screen with an
  `IntersectionObserver` and when `document.hidden`.
- Phone: recompose (D3 `frame` does it), fewer things, never a tiny wide
  view. Keep `touch-action:pan-y` so the page still scrolls.

## D18. No 3D, and lost context

```js
try { /* build the scene */ } catch (err) {
  console.error(err);                      // say it, never silent
  poster.textContent = '';  // then put the real picture and a sentence
}
canvas.addEventListener('webglcontextlost', () => {
  poster.hidden = false; /* words: reload to see it again */ });
```
Ran with WebGL switched off: the words stayed and the poster spoke. The
poster is a real photograph or a render of the same model, with `alt`.

## D19. Arabic beside 3D

H12 holds. Extra, ran with `IBM Plex Sans Arabic`:
- Never put text in the 3D scene or a canvas texture: shaping breaks.
  All words and labels are HTML (D12).
- `await document.fonts.load('600 1rem Plex', 'العدسة')` before placing.
- `dir="rtl" lang="ar"` on the section; words move to the right and the
  thing slides left with `setViewOffset(w,h,w*.14,0,w,h)`.
- Do not mirror the model: a product is not flipped. Drag stays natural:
  drag right turns right.

## D20. Clean up

```js
scene.traverse(o => { o.geometry?.dispose();
  for (const m of [o.material].flat().filter(Boolean)) {
    for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
    m.dispose(); } });
scene.environment?.dispose(); renderer.dispose();
```
Ran: `renderer.info.memory` went to 0 geometries and 0 textures. Also
remove listeners, observers and any composer (`composer.dispose()`), or
a single-page site leaks a scene at each visit.

## D21. What goes wrong

| You see | Cause and cure |
|---|---|
| Black or grey model | no environment (D4) |
| White burnt patches | exposure or emissive too high |
| Washed, pale colours | missing `OutputPass` or colorspace chunk |
| Flat white glass | no opaque background (H5) |
| Load error naming a decoder | set meshopt, KTX2 or Draco (D7) |
| Floating | no contact shadow, or base not at y = 0 |
| Speckled or striped shadow | `bias`, `normalBias`, tight shadow box |
| Thing tiny or cut off on phone | frame by maths (D3) |
| Scene vanishes on phone | fog distances fixed (D13) |
| Strap or cable ruins framing | box only the body (`skip`) |
| Page will not scroll | `touch-action` not set to `pan-y` |
| Smooth on desktop, jerky on phone | pixel ratio, bloom, shadow size |
| Text on glass unreadable | words beside, not over, or on a scrim |

Cheap looks to reject: one flat light, a default blue-grey background,
a floating thing, spinning for no reason (B29), glow on everything.

## D22. Which case shows it

| Need | Open (cases/) |
|---|---|
| One accurate model, one warm light | oryzo |
| Scroll moves the camera, drag turns | dior-dioriviera, hanwha-ocean |
| Cut by light into the inside | m2-clinic |
| Change of model, light through water | gucci-dive |
| Many instanced things | everswap, siena-film, dior-dioriviera |
| Drag to see all round | lightship, cartier-watches-and-wonders |
| Glow, light line through a scene | everswap |

## D23. Before saying done

1. Ran at 1440 and 390, screenshots looked at: true materials, shadow,
   framing, words clear.
2. Drag, tap, keys, scroll both ways, reduced motion, WebGL off.
3. Console clean; `renderer.info` within D17; dispose checked.
4. Frame rate seen on a real phone, or say it was not.
5. Model and HDRI licences kept with the files.
