# A glow on lit edges (post effects)

Road: the passes that ship with three.js. Keep the threshold above 1 so
only the lamp glows, not the whole picture; at strength 0.6 and threshold 1
the metal washed out in our run.

```js bloom.js
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass }
  from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit } = stage('#07090d');
fit(8, 0);
const metal = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, .32, 220, 32),
  new THREE.MeshPhysicalMaterial({ color: '#c9a46a', metalness: 1,
    roughness: .22 }));
const lamp = new THREE.Mesh(new THREE.TorusGeometry(2.3, .02, 8, 160),
  new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.8, .8) }));
scene.add(metal, lamp);
const composer = new EffectComposer(r);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight), .25, .35, 1.2));
composer.addPass(new OutputPass());
composer.setPixelRatio(r.getPixelRatio());
composer.setSize(innerWidth, innerHeight);
r.setAnimationLoop((ms) => {
  metal.rotation.set(ms / 5000, ms / 3000, 0);
  lamp.rotation.y = Math.sin(ms / 4000) * .5; composer.render();
});
```
