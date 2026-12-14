# Camera, scroll and picking

Use when the camera moves with scroll, the visitor orbits an object, or
a click must find a part. Three decisions: who owns the camera, how
scroll maps to it, and how a click finds a part fast.

Verified: 2026-12-13. The rail, the damping and the raycast tests were
built and run on 2026-12-13 in Chrome for Testing 158 (Playwright,
SwiftShader software GL) with three 0.187.0 and three-mesh-bvh 0.10.1
(MIT). [judgment, measured here]

## Who owns the camera

- Product or part viewer: the visitor owns it; orbit with limits, no
  scroll hijack.
- Story, menu, tour: the page owns it through scroll; no controls, or a
  gentle drag offset.
- Mixed, story then explore: scroll first, handed to the visitor at one
  marked moment.

Decision rule: one owner at a time, and say which in the build file.
Trap: scroll and orbit both moving the camera; the visitor fights it.
Depart from scroll-owned cameras on a page where users read long
copy: tie only the hero section to the camera and let the rest scroll
normally. [judgment]

## Scroll to camera rail (ran)

Two Catmull-Rom curves, one for the camera position and one for the
point it looks at, indexed by scroll progress 0 to 1; the eased value
chases the target with a frame-rate independent damping term
`1 - exp(-k * dt)`, which feels the same at 60 and 120 Hz. A reduced
motion visitor gets no easing: the camera jumps to the progress
position. Use `getPointAt` (arc-length parameterised) so speed is even
along the path. Result read from the page: start (-6, 2, 8); 120 ms
after an instant scroll to the end the camera was mid-path (1.14, 1.48,
1.38); after 2.5 s it was at the end (6, 1.2, -2); with reduced motion
it was at the end immediately. [judgment, measured here]

```js
import * as THREE from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast }
  from 'three-mesh-bvh';
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x101216);
const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, .1, 100);
scene.add(new THREE.HemisphereLight(0xffffff, 0x223, 2));
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(3, 5, 2);
scene.add(sun);
for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(
  new THREE.TorusKnotGeometry(.8, .25, 700, 64),
  new THREE.MeshStandardMaterial({ color: [0xd9a441, 0xe8d9b5, 0xb8691f][i] }));
  m.position.set(i * 6 - 6, 0, i * -4); scene.add(m); }

// Camera rail: scroll 0..1 -> position and look-at along two curves.
const rail = new THREE.CatmullRomCurve3([[-6, 2, 8], [-6, 1.2, 4], [0, 1.5, 2],
  [6, 1.2, -2]].map((p) => new THREE.Vector3(...p)));
const look = new THREE.CatmullRomCurve3([[-6, 0, 0], [0, 0, -4], [6, 0, -8]]
  .map((p) => new THREE.Vector3(...p)));
let target = 0, eased = 0;
const p = new THREE.Vector3(), l = new THREE.Vector3();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
addEventListener('scroll', () => { const m = document.documentElement
  .scrollHeight - innerHeight; target = m > 0 ? scrollY / m : 0; },
{ passive: true });
renderer.setAnimationLoop((t) => {
  // frame-rate independent damping: same feel at 60 and 120 Hz
  const dt = Math.min(0.05, (t - (renderer.__t ?? t)) / 1000); renderer.__t = t;
  eased += (target - eased) * (reduced ? 1 : 1 - Math.exp(-6 * dt));
  rail.getPointAt(eased, p); look.getPointAt(eased, l);
  cam.position.copy(p); cam.lookAt(l); renderer.render(scene, cam);
});

// Picking: BVH makes a 250k-triangle raycast cheap.
const ray = new THREE.Raycaster();
const meshes = scene.children.filter((o) => o.isMesh);
const time = (f, n = 50) => { const t0 = performance.now();
  for (let i = 0; i < n; i++) f();
  return +((performance.now() - t0) / n).toFixed(3); };
scene.updateMatrixWorld(); // raycast uses matrixWorld
const sweep = () => { let h = 0; for (let i = 0; i < 20; i++) {
  ray.set(new THREE.Vector3(-7.2 + i * .12, 0.1, 10),
    new THREE.Vector3(0, 0, -1));
  h += ray.intersectObjects(meshes).length; } return h; };
const slow = time(sweep, 5) / 20;
meshes.forEach((m) => m.geometry.computeBoundsTree());
const fast = time(sweep, 5) / 20; const hits = sweep();
await new Promise((r) => setTimeout(r, 500));
const tris = meshes.reduce((a, m) => a + m.geometry.index.count / 3, 0);
window.__report = { tris,
  msNoBvh: slow, msBvh: fast, hits };
window.__ready = true; window.__cam = () => cam.position.toArray();
```

Scroll smoothing libraries (Lenis) are optional: use one when the
camera must feel continuous with wheel steps, keep native scroll
position, and switch it off for reduced motion
([open motion stack](../../frameworks/open-motion-stack.md)).

## Selective rendering, from a studio write-up

A studio site with several 3D sections stores each section's start and
length, derives each section's scroll progress every frame, and skips
every render pass of a section that is out of range, draw calls
included; the sections that are active render last-to-first so each can
use the next one's texture for a transition, and a section may declare a
render offset so its target exists just before it is needed. [S522]
Default: pause the loop of any canvas off screen
(`IntersectionObserver`), and for multi-scene pages follow the
section-range pattern. Trap: several canvases rendering at once; every
extra WebGL context also costs memory, and browsers drop old contexts
beyond a limit. [S522][judgment]

## Picking

Decision rule by triangle count under the pointer:

- up to about 20,000 triangles: `Raycaster.intersectObjects` as it is;
- more, or many calls per frame (hover): `three-mesh-bvh` builds a
  bounding volume hierarchy once and makes ray tests cheap. [S520]
- a heavy scene where parts are known: pick on proxy meshes, simple
  boxes named for the parts, invisible, in a layer the ray uses.

Measured with three torus knots, 268,800 triangles: 3.8 ms a ray without
a BVH, 0.05 ms with one (20 rays swept across the knots, 18 hits).
[judgment, measured here] Build the BVH once after load
(`geometry.computeBoundsTree()`), dispose it with the geometry.

Trap, found here: a raycast before the first rendered frame found
nothing, because world matrices are identity until the first render; call
`scene.updateMatrixWorld()` first. [judgment, measured here]

Touch: pointer events, no hover; a tap selects, a long press is not
used, targets at least 44 px in screen space (a proxy mesh larger than
the visible part helps).

## Framing a screen or card exactly

To fly the camera to a flat surface (a menu board, a screen in the
scene) place the camera along the surface normal at the distance where
the frustum just covers it: `distance = half-height / tan(fov / 2)` for
a tall surface, using the aspect for a wide one, then back off by about
10 per cent so the border is not cut. [S522][judgment]

## Quality gate

- Camera owner stated; no two owners at once.
- Rail verified at progress 0, 0.5, 1 and with reduced motion.
- Picking tested with the BVH on the heaviest model, touch included.
- Off-screen canvases are paused; one canvas per page unless justified.

## Choosing

- **Page-owned camera on a scroll rail**: a short story, a menu or a
  tour. Wrong on a long reading page; tie only the hero to the rail.
- **Visitor-owned orbit**: a product or part viewer, with limits.
- **Plain raycaster**: up to about 20,000 triangles under the pointer.
- **BVH picking**: heavy models or hover. **Proxy meshes**: when parts
  are known and the model is heavy; also gives larger touch targets.
- Decide by who owns the camera and the triangle count. [judgment]

## Fits and does not fit

Fits: a scroll rail for a short story; orbit for a product; BVH for
heavy models. Does not fit: a scroll-owned camera on a long reading
page, or a BVH on a 5,000-triangle model where plain raycasting is
enough.
