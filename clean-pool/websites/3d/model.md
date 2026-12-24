# Live 3D: a real model: light, material, shadow, load

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H5. A real 3D model: light, material, shadow, load
When: T6 said live 3D. The model is the client's thing (B16, C63).
1. Order of loading: the page's words and a poster picture first; then
   three and the model; hide the poster after the first real frame.
2. Light: a room environment for reflections (no file to download), one
   warm key from one side and above (C44), ACES tone mapping.
3. Contact shadow: a floor plane with `ShadowMaterial`, a key light that
   casts, `PCFShadowMap`, radius 6. Feet on y=0 or it floats (C45).
4. Glass or liquid needs an opaque `scene.background`: on a clear canvas
   our bottle's glass rendered flat white.
5. Our GLB files are meshopt-compressed: pass `MeshoptDecoder`.
6. Cap pixel ratio at 2 (desktop) and 1.5 (phone). Draw only when
   something moves. Phone: move the camera back and recompose.
```js
const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));
r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.8;
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
const ground=getComputedStyle(document.documentElement)
  .getPropertyValue('--brand-deep').trim(); // fail if empty
scene.background=new THREE.Color(ground);
scene.environment=new THREE.PMREMGenerator(r)
  .fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;
const key=new THREE.DirectionalLight(0xfff1e0,1.1);
key.position.set(-.6,3,.8);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
const gltf=await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder).loadAsync('model.glb');
gltf.scene.traverse(o=>{if(o.isMesh)o.castShadow=true;});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(6,6),
  new THREE.ShadowMaterial({opacity:.3}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
await r.compileAsync(scene,camera); // no stall on the first frame
```
Imports: `three`, then from `three/addons/`: `loaders/GLTFLoader.js`,
`environments/RoomEnvironment.js`, `libs/meshopt_decoder.module.js`, by an
import map. Start these exposure figures, then judge the material by eye:
satin, rough and metal differ (C59). Scale the model to height 1 and set
its base on the floor from a `Box3`.
Detail later: show a light model (or the poster), fetch the full one with
`requestIdleCallback` (or a timer), swap when ready, dispose the old.
Target: 30 new frames a second or more on an ordinary laptop and phone
(B28). Measured here: 13 draw calls, 63,428 triangles; frame rate on a
real graphics chip was not measured (software rendering only), so measure
it on the device before saying done. If under 30: lower pixel ratio, drop
shadow map to 512, simplify the model; else use a prepared film.
Case: m2-clinic 11-16 (cut by light: two models, a moving clip plane).
