# 3D engine and renderer choice

Use when a site needs real-time 3D and you must pick the engine, the renderer
and the authoring route before any model is made. Read [3D asset
rules](../../frameworks/3d-asset-rules.md) for budgets and [scene fallbacks
and RTL](../../frameworks/scene-fallbacks-and-rtl.md) for the fallback.

Verified: 2026-12-13. Built and run on 2026-12-13 in Chrome for Testing
158 driven by Playwright, software GL (SwiftShader), 1280 by 720, device
scale factor 1, three 0.187.0, Babylon.js 9.39.0, PlayCanvas 2.24.4. A
software rasteriser gives no phone numbers: use its frame rates only to
compare two builds on the same machine. [judgment]

## Decision rule: does the page earn 3D?

3D earns its place only when the visitor can do something a photograph cannot:
turn an object, change a part, see a dish from above, walk a space. If a
12-second video or six photographs say the same thing, make no turn-it object;
the site still carries one
of the three depths (5bb), (see
[video-led pages](../../frameworks/video-led-pages.md)). Default: one hero
object and one interaction, never a full world. Depart when the client sells a
configurable product or a venue and the budget covers the model work. The
trap: a world built to impress other designers while the phone visitor waits
on a spinner. [judgment]

## The engine, by situation

- A site with content, SEO, forms and a few scenes: **three.js**
  (vanilla or R3F). Smallest core, largest ecosystem; the award-site
  write-ups use it. [S522][S524]
- A React or Next.js app with state, price and forms: **React Three
  Fiber with drei**; the scene is components and state is shared with
  the page. [S504]
- A game-like walk-through with physics or an editor team: **PlayCanvas
  or Babylon.js**; editor, asset pipeline and tools are built in.
  [S519][S517]
- One product on a shop page, no code wanted: **model-viewer** (a web
  component with an AR button; verdict "use" in repos-w1.md).
- A designer owns the scene and the loops are simple: **Spline export**;
  quick to make, but its runtime has no licence text. [S518][S529]
- **Needle Engine**: reject; its licence excludes commercial projects.
  [S528]

Default: three.js. Depart to Babylon.js when the team needs its
inspector, node material editor or its built-in physics and GUI; to
PlayCanvas when a non-developer edits the scene in its browser editor.
The trap: choosing the engine from a demo reel instead of from who will
maintain the scene in a year. [judgment]

## What each costs on the wire

The same task (load one .glb and render it, minified, gzip level 9,
tree-shaken ES imports, built with esbuild 0.28):

| Build | Gzip |
| --- | --- |
| three.js: WebGLRenderer, GLTFLoader, meshopt, patched material | 164 KB |
| three.js: WebGPURenderer, TSL, full `three/webgpu` entry | 222 KB |
| R3F 9.8.2 + drei 10.7.9 + three, the menu page in this file set | 361 KB |
| PlayCanvas 2.24.4, whole engine | 541 KB |
| Babylon.js 9.39.0 core + loaders, scene import | 965 KB |

[judgment, measured here] Load the engine after first paint, behind a poster
(see [scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md)); even 164
KB of script is 164 KB the hero image should not wait for.

## WebGL or WebGPU, today

Facts: WebGPU is supported in Chrome and Edge from 113 on Windows,
macOS and ChromeOS, Android 12 and later with some GPUs in Chrome 121,
Firefox 141 on Windows, Safari 26 on Apple platforms (Nov 2025). [S516]
Three.js `WebGPURenderer` uses a WebGL 2 backend on its own when WebGPU
is missing, and `forceWebGL: true` forces it. [S503] TSL node graphs
compile to WGSL or GLSL, so one material works on both. [S526]
Babylon.js has run WebGPU behind its WebGL API since 5.0. [S517]

Measured here: the WebGPU backend started, ran 3 s at 60 frames a second
and reported `webgpu`, but headless screenshots of its canvas were blank
and one `Instance dropped in popErrorScope` error was logged, so its
pixels were not verified. The same TSL material was verified through the
`forceWebGL` path (30 frames a second under software GL, console clean).
[judgment, measured here]

Decision rule: ship `WebGLRenderer` for menus, configurators and product
pages: it is the path with the longest field record and every
post-processing library. Use `WebGPURenderer` with TSL when the effect
needs compute (particles in the millions, GPU-driven grass, simulation)
[S525], and always keep the WebGL 2 backend as the fallback. Never gate
a sale on WebGPU. Trap: testing only on the developer laptop, where the
adapter exists, and shipping a path nobody saw fall back.

The capability gate used in the shaders file (`hasWebGPU`) asks for an
adapter, not just `navigator.gpu`, because the property can exist while
`requestAdapter()` returns null. [judgment]

## Engines beside three.js: minimal loaders that ran

Babylon.js, tree-shaken, glTF import loads on first use. [S532] Built
and run: nine meshes imported, WebGL 2, 56 to 57 frames a second; the
console showed only Babylon's version banner.

```js
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { SceneLoader } from '@babylonjs/core/Loading/sceneLoader';
import '@babylonjs/loaders/glTF';

const canvas = document.createElement('canvas');
canvas.style.cssText = 'width:100vw;height:100vh;display:block';
document.body.style.margin = 0; document.body.append(canvas);
const engine = new Engine(canvas, true);
const scene = new Scene(engine);
const cam = new ArcRotateCamera('c', 1.2, 1.1, 2.6,
  new Vector3(0, .1, 0), scene);
new HemisphericLight('h', new Vector3(0, 1, 0.3), scene);
const res = await SceneLoader.ImportMeshAsync('', '/', 'dish.glb', scene);
engine.runRenderLoop(() => scene.render());
await new Promise((r) => setTimeout(r, 1500));
window.__report = { meshes: res.meshes.length, webgl: engine.webGLVersion };
window.__ready = true;
```

PlayCanvas, programmatic scene, no editor. Built and run: eight child
entities, device `webgl2`, 60 frames a second, console clean.

```js
import * as pc from 'playcanvas';
const canvas = document.createElement('canvas');
canvas.style.cssText = 'width:100vw;height:100vh;display:block';
document.body.style.margin = 0; document.body.append(canvas);
const app = new pc.Application(canvas, { graphicsDeviceOptions: {
  antialias: true } });
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
app.setCanvasResolution(pc.RESOLUTION_AUTO);
const cam = new pc.Entity('cam'); cam.addComponent('camera', {
  clearColor: new pc.Color(.07, .07, .08) });
cam.setPosition(0, 1.2, 2.4); cam.lookAt(0, .1, 0); app.root.addChild(cam);
const sun = new pc.Entity('sun'); sun.addComponent('light', { intensity: 2 });
sun.setEulerAngles(45, 30, 0); app.root.addChild(sun);
app.scene.ambientLight = new pc.Color(.5, .5, .55);
const asset = new pc.Asset('dish', 'container', { url: '/dish.glb' });
asset.on('load', () => {
  const e = asset.resource.instantiateRenderEntity(); app.root.addChild(e);
  app.on('update', (dt) => e.rotate(0, 20 * dt, 0));
  window.__report = { children: e.children.length,
    device: app.graphicsDevice.deviceType };
  setTimeout(() => (window.__ready = true), 1200);
});
app.assets.add(asset); app.assets.load(asset); app.start();
```

## Spline and no-code scenes

Spline exports code for vanilla JavaScript, three.js, React, Next.js and R3F;
animations and events are enabled only in the vanilla and React exports, and
it draws with WebGPU first and falls back to WebGL. [S518] Its runtime package
carries no licence field and no licence file, so the agency treats it as
unlicensed code: prototypes only until the managing-director agent settles it,
as [repos](repos-w1.md) says; a paid licence needs the owner. [S529]
[judgment] No-code hosts can carry real 3D: one write-up builds a Webflow page
around a three.js terrain scene, with Blender models exported as glTF with
Draco, GSAP animation (we use none, 4dx) and object storage for the files.
[S523] A Spline scene is a good prototype to show a client; rebuild it in
three.js for the shipped site when speed and SEO matter.

## Quality gate

- The engine, the renderer and the reason are written in the build file.
- A WebGL 2 path exists and was opened in a browser with WebGPU off.
- The engine script loads after the poster, not before it.
- No package without a licence file read and written in the build.

## Choosing

- **No live 3D**: six stills from real models or a 12-second film say the
  same, and give the depth a brand page needs (5bb). The default test;
  live 3D must let the visitor do what film cannot.
- **three.js**: content sites with a few scenes. **React Three Fiber**:
  an app whose state drives the scene. **Babylon.js or PlayCanvas**: a
  game-like walk-through or an editor team. **model-viewer**: one
  product with AR and no code. **Spline**: a designer owns simple
  scenes; check its runtime licence text first. **Needle Engine**:
  rejected for commercial work.
- Decide by who maintains the scene in a year, not by the demo reel.
  [judgment]

## Fits and does not fit

Fits: the table above, read as briefs. Does not fit: any case where
the choice was made from a demo reel. In the build file say why the
chosen engine fits this brief and why the nearest alternative does not
(for a menu: not Babylon.js, because no editor team and 965 KB against
164 KB; not model-viewer, because it cannot reveal dish by dish).
