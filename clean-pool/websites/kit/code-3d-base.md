# The 3D base every three.js recipe on these pages imports

Save the block below as `stage.js` beside the recipe, and the page below
as `page.html` with the recipe's built file in place of `NAME.out.js`. Each
block on these pages is one file, named after the fence. From that folder:

    NODE_PATH=ROOT/packages/site-kit/node_modules \
    ROOT/packages/site-kit/node_modules/.bin/esbuild RECIPE.js --bundle \
      --minify --format=esm --outfile=RECIPE.out.js

where `ROOT` is the repository. Serve the folder over HTTP with the right
types (`.js` and `.mjs` as `text/javascript`); a file opened from disk does
not load. A tall phone steps the camera back; if a wide object still crops
at 390, step back further, as `code-moment-name.md` does.

Two scenes on one page: give each its own canvas with a set height and pass
it, `stage(ground, canvas)`. We ran each recipe alone, full screen.

```js stage.js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function stage(ground = '#14201c',
  canvas = document.querySelector('canvas')) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(ground);
  scene.environment = new THREE.PMREMGenerator(r)
    .fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .5;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  const key = new THREE.DirectionalLight(0xfff1e0, 2);
  key.position.set(-3, 6, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
  scene.add(key);
  const fit = (dist, y = 0) => {
    const resize = () => {
      r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
      // the canvas's own box, so a scene can share a page with others
      r.setSize(canvas.clientWidth, canvas.clientHeight, false);
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      // a tall phone steps back so the scene keeps its width
      const d = dist * Math.max(1, .8 / camera.aspect);
      camera.position.set(0, y + d * .45, d); camera.lookAt(0, y, 0);
      camera.updateProjectionMatrix();
    };
    addEventListener('resize', resize); resize();
  };
  // draws only while the canvas is on screen and the tab is shown; the
  // still picture under it stands until the first frame is drawn
  const run = (draw) => {
    let seen = true;
    const loop = (ms) => { draw(ms); canvas.classList.add('ready'); };
    const set = () => r.setAnimationLoop(
      seen && !document.hidden ? loop : null);
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting; set();
    }).observe(canvas);
    document.addEventListener('visibilitychange', set);
    canvas.addEventListener('webglcontextlost',
      () => canvas.classList.remove('ready'));
    set();
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { THREE, r, scene, camera, key, fit, run, calm, canvas };
}
```

```html page.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#111}
.stage{position:relative;height:100svh}
.stage>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
canvas{opacity:0}canvas.ready{opacity:1}</style>
<div class="stage"><img src="still.jpg" alt=""><canvas></canvas></div><script type="module" src="NAME.out.js"></script>
```

**The loop.** Draw through `run(draw)`, never `setAnimationLoop`: it stops
while the canvas is off screen or the tab hidden, and the still picture
stands under the canvas until the first frame (and stays if the script or
WebGL fails). We counted zero draw calls scrolled away, and drawing again on
return, and saw the still alone with the script blocked. The rules behind it
are `../3d/loading.md`, `../3d/phones.md` and `../3d/budget.md`; with `calm` (reduced motion)
move nothing by itself. Make the still by screenshotting your finished
canvas once at 1440 and once at 390 wide.
