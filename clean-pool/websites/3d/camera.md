# 3D: Scene, camera, lens, framing and redraw

## D3. Scene, camera, lens
Three objects: a `Scene` (the things), a `PerspectiveCamera` (the eye),
a `WebGLRenderer` (draws the eye's view into the canvas).

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true,
  powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(token('--brand-ground')); // throws
const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
```
- The lens is the first number, the vertical angle. 22 to 30 is a long
  lens: a product keeps its true shape. 50 and over bends near parts;
  keep it for rooms and dives.
- Scale every model to a known height from its own `Box3`, centre it and
  stand it on y = 0. All light and camera figures below assume that.
- Frame by maths, not by hand-picked positions, so phones recompose:
```js
function frame(camera, target, radius, { fill = .78, lift = .25 } = {}) {
  const v = THREE.MathUtils.degToRad(camera.fov) / 2;
  const h = Math.atan(Math.tan(v) * camera.aspect);
  const d = radius / Math.sin(Math.min(v, h)) / (fill + .22);
  camera.position.set(target.x, target.y + d * lift, target.z + d);
  camera.lookAt(target);
}
```
- To keep words clear of the thing on a wide screen, slide the picture,
  do not turn the camera: `camera.setViewOffset(w,h,-w*.18,0,w,h)` puts
  the thing right of centre (positive moves it left); phone:
  `clearViewOffset()`.
- Draw only when something changed, and resize from the canvas box:
```js
let raf = 0;
const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
function tick() { raf = 0; const more = step?.(); draw(); if (more) ask(); }
new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix(); ask();
}).observe(canvas);
```

Radius and target that framed well (`fov` 22 to 30):

| Thing, height | radius | target y |
|---|---|---|
| camera body .42 | .42 | .19 |
| bottle .8 | .46 | .40 |
| lantern .6 | .38 (phone .30) | .30 |

`setViewOffset(w,h,x,y,w,h)`: x negative puts the thing right (English),
positive left (Arabic); .14 to .2 of the width. y positive lifts it, to
leave room for words below on a phone (`h*.04`).
