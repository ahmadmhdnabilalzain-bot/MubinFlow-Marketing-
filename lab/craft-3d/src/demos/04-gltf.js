import { Box3, Vector3 } from 'three';
import { GLTFLoader } from '@add/loaders/GLTFLoader.js';
import { studio } from '../lib/scene-kit.js';
import { run, note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows, tier } = s;
const url = '/models/camera/Camera_01_1k.gltf';
const gltf = await new GLTFLoader().loadAsync(url);
const model = gltf.scene;
// Normalise: height 2.2 units, centred, resting on the floor.
const box = new Box3().setFromObject(model);
const size = box.getSize(new Vector3());
model.scale.setScalar(2.2 / size.y);
model.updateMatrixWorld(true);
const b2 = new Box3().setFromObject(model);
model.position.set(-(b2.max.x + b2.min.x) / 2, -b2.min.y,
  -(b2.max.z + b2.min.z) / 2);
const max = renderer.capabilities.getMaxAnisotropy();
model.traverse((o) => {
  if (!o.isMesh) return;
  for (const t of [o.material.map, o.material.normalMap,
    o.material.roughnessMap, o.material.metalnessMap]) {
    if (t) t.anisotropy = max;
  }
  o.material.envMapIntensity = 1;
});
scene.add(model);
camera.position.set(-0.6, 2.6, 7.2);
camera.lookAt(-0.6, 1.0, 0);
run(renderer, (t) => {
  model.rotation.y = -0.5 + Math.sin(t * 0.4) * 0.25;
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`tier ${tier.name} | CC0, Poly Haven Camera_01, 1k`);
});
