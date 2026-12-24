# Real glass that bends what is behind it

Road: three.js `transmission` with `dispersion`. Glass needs something
with edges behind it, or it reads as a grey ball. To turn a glass piece by
hand, give its mesh the pointer code of `code-turn.md`; keep many segments,
or the glass reads as faceted plastic.

```js glass.js
// real glass: three.js transmission, something behind it to bend
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit } = stage('#e8e0d2');
fit(8, 0);
scene.environmentIntensity = .9;
const stripes = document.createElement('canvas');
stripes.width = stripes.height = 1024;
const g = stripes.getContext('2d');
g.fillStyle = '#e8e0d2'; g.fillRect(0, 0, 1024, 1024);
g.fillStyle = '#1f4d45';
for (let x = 40; x < 1024; x += 96) g.fillRect(x, 0, 30, 1024);
const map = new THREE.CanvasTexture(stripes);
map.colorSpace = THREE.SRGBColorSpace;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 14),
  new THREE.MeshBasicMaterial({ map, toneMapped: false }));
wall.position.z = -3; scene.add(wall);
const glass = new THREE.MeshPhysicalMaterial({ transmission: 1, ior: 1.5,
  thickness: 1.2, roughness: .03, dispersion: 3, specularIntensity: 1,
  attenuationColor: '#cfe6df', attenuationDistance: 4 });
const ball = new THREE.Mesh(new THREE.SphereGeometry(1.1, 96, 64), glass);
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, .28, 48, 160), glass);
scene.add(ball, ring);
r.setAnimationLoop((ms) => {
  ring.rotation.set(ms / 4000, ms / 2900, 0); r.render(scene, camera);
});
```
