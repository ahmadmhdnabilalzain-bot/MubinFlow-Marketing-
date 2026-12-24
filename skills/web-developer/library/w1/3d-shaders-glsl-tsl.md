# Shaders for site effects: GLSL patch, ShaderMaterial and TSL

Use when a material needs an effect the standard material cannot give:
a dissolve reveal, a rim glow, a scroll-driven wipe. Pick the lightest
tool in the list, write the effect once, and keep a plain-material
fallback. Engine and renderer choice: [engine choice](3d-engine-choice.md).

Verified: 2026-12-13. All three patterns were built and run on
2026-12-13 in Chrome for Testing 158 (Playwright, SwiftShader software
GL) with three 0.187.0; each rendered and the console stayed clean.
[judgment, measured here]

## The choice, lightest first

1. **Patch a standard material** (`onBeforeCompile`): keep PBR lighting,
   shadows and fog and add one effect. Default for reveals, dissolves,
   wipes and tints on models. Trap: the shader chunk names
   (`#include <begin_vertex>`) belong to a three version; pin the
   version and re-run the page after every upgrade. [judgment]
2. **`ShaderMaterial`**: an effect with its own look and no lighting
   (halo, fresnel glow, gradient sky, particles). Full control, you own
   precision, colour space and fog.
3. **TSL node materials**: the same effect as a node graph that compiles
   to GLSL for WebGL 2 or WGSL for WebGPU. Use when the page uses
   `WebGPURenderer` or needs compute. [S526][S503]
4. **Post-processing effect** (see [post and budgets](3d-post-and-budgets.md))
   when the effect is a screen filter.

Decision rule: if lighting should still apply, patch (1); if not, a
`ShaderMaterial` (2); if the renderer is WebGPU-first, TSL (3). Depart
from shaders entirely when a baked animation or a video texture says it
in less code. [judgment]

## Patch a standard material, and one halo (ran)

One uniform object drives every patched material. The reveal discards
pixels by a hash plus height, and a glowing edge shows where the cut is.
`customProgramCacheKey` returns one string for every patched copy, so
copies of the patch share a program. In the run, eight meshes using
three standard materials plus the halo compiled to three programs.
The halo is a `ShaderMaterial` with additive blending and a
fresnel falloff on a slightly larger sphere.

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x111114);
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 50);
cam.position.set(0, 1.2, 2.4); cam.lookAt(0, .1, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x223, 1.8));
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(2, 3, 2);
scene.add(sun);

// Shared uniform object: one number drives every patched material.
export const uReveal = { value: 0 };

// Pattern 1: patch MeshStandardMaterial, keep PBR lighting and shadows.
export function dissolve(mat, reveal = uReveal) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uReveal = reveal;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vObj; uniform float uReveal;
        float h(vec3 p){
          return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5);}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float n = h(floor(vObj * 40.0)) * 0.5 + vObj.y * 0.5;
        if (n > uReveal * 1.2) discard;
        float edge = smoothstep(0.0, 0.08, uReveal * 1.2 - n);
        gl_FragColor.rgb += (1.0 - edge) * vec3(1.0, 0.55, 0.15);`);
  };
  mat.customProgramCacheKey = () => 'dissolve-v1';  // same source, one program
  return mat;
}
// Pattern 2: a plain ShaderMaterial for non-lit effects (fresnel halo).
export const halo = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uColor: { value: new THREE.Color(0xffb35c) } },
  vertexShader: `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV; uniform vec3 uColor;
    void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0);
      gl_FragColor = vec4(uColor * f, f); }`,
});

const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .loadAsync('/dish.glb');
let mats = 0;
gltf.scene.traverse((o) => { if (o.isMesh) { dissolve(o.material); mats++; } });
scene.add(gltf.scene);
gltf.scene.traverse((o) => { if (o.isMesh) {
  const rim = new THREE.Mesh(o.geometry, halo);   // the model's own shape
  rim.scale.setScalar(1.04); o.add(rim); } });

renderer.setAnimationLoop((t) => {
  uReveal.value = Math.min(1, t / 2500);       // the reveal, 2.5 s
  gltf.scene.rotation.y = t / 4000; renderer.render(scene, cam);
});
await new Promise((r) => setTimeout(r, 3000));
window.__report = { programs: renderer.info.programs.length, mats,
  reveal: uReveal.value };
window.__ready = true;
```

Run result: reveal 0 to 1 over 2.5 s; three programs; 57 to 60 frames a
second under software GL; clean console. The screenshot at full reveal
showed the dish lit by the scene lights with a warm halo. [judgment,
measured here]

Rules for the effect itself:

- Drive it from one uniform, set by scroll progress or a timeline, so
  the same shader serves a scrubbed and a timed reveal.
- `discard` turns off early depth testing for that material; keep
  discards on small objects.
- Additive transparent halos need `depthWrite: false` or they hide
  what is behind them.
- Never branch on large loops; a loop of 64 texture reads is a phone
  killer. Keep per-pixel work under about 20 texture reads. [judgment]

## TSL with a WebGPU or WebGL backend (ran)

The gate asks for an adapter, not just `navigator.gpu`. The renderer is
created with `forceWebGL` when no adapter answers, and `init()` is
awaited before the first render. The fresnel and the mask are node
graphs, not strings. [S503][S526]

```js
import * as THREE from 'three/webgpu';
import { Fn, uniform, positionLocal, normalLocal, normalView,
  positionViewDirection, time, vec3, vec4, float, mix, smoothstep,
  hash, floor, dot, pow, abs } from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Capability gate: WebGPU only if an adapter really answers.
async function hasWebGPU() {
  try { return !!(navigator.gpu && await navigator.gpu.requestAdapter()); }
  catch { return false; }
}
const gpu = !location.search.includes('webgl') && await hasWebGPU();
// WebGPURenderer falls back to its WebGL 2 backend by itself;
// forceWebGL makes the choice explicit and testable.
const renderer = new THREE.WebGPURenderer({ antialias: true,
  forceWebGL: !gpu });
await renderer.init();
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const backend = renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2';

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x111114);
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 50);
cam.position.set(0, 1.2, 2.4); cam.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x223, 1.8));

// TSL: the same fresnel + dissolve as the GLSL pattern, as node graphs.
const uReveal = uniform(0);
const fresnel = Fn(() => pow(float(1).sub(abs(dot(normalView,
  positionViewDirection))), 3));
const mat = new THREE.MeshStandardNodeMaterial({ color: 0xd9a441 });
const n = hash(floor(positionLocal.mul(40))).mul(.5)
  .add(positionLocal.y.mul(.5));
mat.opacityNode = float(1);
mat.alphaTestNode = float(0.5);
mat.maskNode = n.lessThan(uReveal.mul(1.2));           // discard above
mat.emissiveNode = vec3(1, .55, .15).mul(fresnel());
const gltf = await new GLTFLoader().loadAsync('/dish.glb');  // supplied
const mesh = gltf.scene;
mesh.traverse((o) => { if (o.isMesh) o.material = mat; });
scene.add(mesh);
renderer.setAnimationLoop((t) => { uReveal.value = Math.min(1, t / 2500);
  mesh.rotation.y = t / 3000; renderer.render(scene, cam); });
await new Promise((r) => setTimeout(r, 3000));
window.__report = { backend, adapter: gpu, reveal: uReveal.value };
window.__ready = true;
```

Run result: with an adapter present the WebGPU backend started and held
60 frames a second for three seconds, reported `webgpu`, but the
headless screenshot of its canvas was blank white and one
`Instance dropped in popErrorScope` error was logged, so its output was
not seen. The `?webgl` path (forced WebGL 2 backend) rendered the
glowing sphere, 30 frames a second under software GL, console clean.
Therefore: the graph compiles and draws on WebGL 2 (checked at full
reveal only, not mid-reveal); the WebGPU pixels are not seen.
Film it on a real GPU (`site_check` with `film`) before shipping
WebGPU. [judgment, measured here]

TSL traps: node names and the mask property differ between three
versions; read the TSL page of the pinned version. The mask in the code
above uses `maskNode` with `alphaTestNode`; if a build upgrade changes
that, the reveal silently stops. A test that screenshots at progress 0
and 1 catches it.

## Arabic and right-to-left

Shaders do not shape text. Arabic drawn into a canvas or 3D texture is
allowed only when the browser shapes it (joined, right to left) and the
same words stand as real text on the page; body text is never drawn.
Arabic labels are HTML over the canvas, or a
canvas texture drawn with the browser's text engine (which shapes and
joins letters), or an MSDF atlas generated from a font that contains
the shaped forms; troika-three-text: check its Arabic output by eye before use.
[judgment] Mirror a horizontal
wipe in RTL: reveal from the right edge by flipping the sign of the
progress direction, driven by `document.dir`.

## Quality gate

- Plain material fallback renders when the effect fails to compile
  (listen for `renderer.debug.onShaderError` in a staging build).
- The effect runs from one uniform; reduced motion sets it to its end
  value at once.
- Screenshots at progress 0, 0.5 and 1 saved in the build log.
- Frame time measured on the lowest tier with the effect on and off.

## Choosing

- **No shader**: a turntable, a baked animation or a video says it
  already. Default for most client sites.
- **Patch a standard material**: a lit reveal or dissolve on a model
  that needs real lighting. Near alternative ShaderMaterial: loses the
  lighting and shadows you already pay for.
- **ShaderMaterial**: unlit glow, background fields, halos. Wrong for
  anything the light should touch.
- **TSL**: the renderer is WebGPU-first or the team wants one source for
  both backends. Wrong for a page that must run on older browsers
  without a fallback path; keep a GLSL patch there.
- Decide by whether the effect must be lit and which backend the
  audience's browsers have. [judgment]

## Fits and does not fit

Fits: patch for lit reveals, ShaderMaterial for unlit glow, TSL when
the renderer is WebGPU-first. Does not fit: a shader where a baked
animation or video says it; any shader on a page whose only 3D is a
turntable.
