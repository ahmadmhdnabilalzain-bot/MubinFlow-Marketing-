# One scene with a light, a surface and a model (run at 1440 and 390)

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

This is a lighting test, to check a light, a surface and a shadow. It is not
a page opening: a real page puts the client's own thing where the plant is.

`M` is where the fetched cache is served (see `library.md`). The import map
points at three 0.187.0 as installed in `packages/asset-pipe`. It draws once
and again on resize; a moving page adds its own loop. For light, lens and
phone budgets in depth, see the live 3D pages. The words go in the empty
side (wide) or the top (phone): `setViewOffset` below leaves that room.

```html
<!doctype html><meta charset=utf-8>
<meta name=viewport content="width=device-width">
<style>body{margin:0;background:#d9d4cc}canvas{display:block}</style>
<script type=importmap>{"imports":{"three":"/three/build/three.module.js",
"three/addons/":"/three/examples/jsm/"}}</script>
<script type=module>
import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const M = '/fetched/';
const r = new T.WebGLRenderer({antialias: true});
r.setPixelRatio(Math.min(devicePixelRatio, 2));
r.setSize(innerWidth, innerHeight);
r.toneMapping = T.AgXToneMapping;
r.toneMappingExposure = 1.0;
r.shadowMap.enabled = true;
document.body.append(r.domElement);
const s = new T.Scene();
s.background = new T.Color('#d9d4cc');   // never the HDRI itself
const env = await new HDRLoader().loadAsync(M + 'hdri/studio_small_09.hdr');
env.mapping = T.EquirectangularReflectionMapping;
s.environment = env;

const key = new T.DirectionalLight('#fff4e6', 2.2);
key.position.set(-2, 5, 2.5);   // high: a short shadow
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 2.5;
key.shadow.bias = -0.0005;
s.add(key);
const floor = new T.Mesh(new T.PlaneGeometry(40, 40),
  new T.ShadowMaterial({opacity: 0.18}));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
s.add(floor);

const tl = new T.TextureLoader();
const tex = async (name, colour) => {
  const t = await tl.loadAsync(
    `${M}tex/Travertine009/Travertine009_1K-JPG_${name}.jpg`);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  if (colour) t.colorSpace = T.SRGBColorSpace;
  return t;
};
// one texture tile is one metre: repeat by the size of each face
const stone = async (x, y) => {
  const [map, normalMap, roughnessMap] = await Promise.all(
    [tex('Color', true), tex('NormalGL'), tex('Roughness')]);
  for (const t of [map, normalMap, roughnessMap]) t.repeat.set(x, y);
  return new T.MeshStandardMaterial({map, normalMap, roughnessMap});
};
const side = await stone(4.7, 0.35), cap = await stone(1.5, 1.5);
const plinth = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.35, 96),
  [side, cap, cap]);
plinth.position.y = 0.175;
plinth.castShadow = plinth.receiveShadow = true;
s.add(plinth);

const plant = (await new GLTFLoader().loadAsync(
  M + 'models/potted_plant_04/potted_plant_04.gltf')).scene;
const box = new T.Box3().setFromObject(plant);
const k = 1 / box.getSize(new T.Vector3()).y;
plant.scale.setScalar(k);
plant.position.y = 0.35 - box.min.y * k;
plant.traverse(o => { o.castShadow = o.receiveShadow = true; });
s.add(plant);

// the soft dark where a thing meets what it stands on
const c = Object.assign(document.createElement('canvas'),
  {width: 256, height: 256});
const g = c.getContext('2d');
const fade = g.createRadialGradient(128, 128, 0, 128, 128, 128);
fade.addColorStop(0.55, 'rgba(40,30,20,0.45)');
fade.addColorStop(1, 'rgba(40,30,20,0)');
g.fillStyle = fade;
g.fillRect(0, 0, 256, 256);
const soft = new T.CanvasTexture(c);
function contact(radius, y) {
  const d = new T.Mesh(new T.PlaneGeometry(radius * 2, radius * 2),
    new T.MeshBasicMaterial({map: soft, transparent: true,
      depthWrite: false, toneMapped: false}));
  d.rotation.x = -Math.PI / 2;
  d.position.y = y;
  s.add(d);
}
contact(1.05, 0.002);
contact(0.36, 0.352);

const cam = new T.PerspectiveCamera(28, 1, 0.01, 100);
function frame() {
  cam.aspect = innerWidth / innerHeight;
  const far = Math.max(1, 0.9 / cam.aspect);   // step back on a tall phone
  cam.position.set(0, 1.5 * far, 4.6 * far);
  cam.lookAt(0, 0.65, 0);
  // leave room for words: scene to the right when wide, a little up when tall
  const w = innerWidth, h = innerHeight;
  if (w > h) cam.setViewOffset(w, h, -w * 0.18, 0, w, h);
  else cam.setViewOffset(w, h, 0, h * 0.04, w, h);
  cam.updateProjectionMatrix();
  r.setSize(innerWidth, innerHeight);
  r.render(s, cam);
}
addEventListener('resize', frame);
frame();
setTimeout(() => { window.__ready = true; }, 500);
</script>
```

Without the two `contact()` discs the pot and plinth float.
