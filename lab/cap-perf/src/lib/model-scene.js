// The demo scene: CC0 camera on the studio floor. mountModel() returns
// a handle with dispose(); the page owns when to call it.
import { Box3, Vector3 } from 'three';
import { studio } from './scene-kit.js';
import { makeLoader } from './assets.js';
import { createBudget } from './budget.js';
import { createLoop, disposeScene, disposeRenderer } from './lifecycle.js';

export const GLB = '/models/camera-opt/camera.glb';
export const GLB_LOW = '/models/camera-opt/camera-512.glb';
// One macrotask gap keeps each init step a separate, shorter long task.
const yieldMain = () => new Promise((r) => setTimeout(r, 0));

function normalise(model, renderer) {
  const box = new Box3().setFromObject(model);
  model.scale.setScalar(2.2 / box.getSize(new Vector3()).y);
  model.updateMatrixWorld(true);
  const b = new Box3().setFromObject(model);
  model.position.set(-(b.max.x + b.min.x) / 2, -b.min.y,
    -(b.max.z + b.min.z) / 2);
  const max = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const t of [o.material.map, o.material.normalMap,
      o.material.roughnessMap, o.material.metalnessMap]) {
      if (t) t.anisotropy = max;
    }
  });
}

// Fit by bounding box. Landscape: model right of the copy. Portrait:
// model in the top half, copy below.
function frameCamera(camera, model, w, h) {
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3()), c = box.getCenter(new Vector3());
  const portrait = h > w, aspect = w / h;
  const t = Math.tan((camera.fov * Math.PI) / 360);
  const need = (portrait ? 1.04 : 1.08) * Math.max(size.y / 2 / t,
    size.x / 2 / (t * aspect));
  const d = portrait ? need / 0.96 : need / 0.78;   // share of the frame
  const vh = 2 * d * t;
  const look = new Vector3(c.x - (portrait ? 0 : 0.2 * vh * aspect),
    c.y - (portrait ? 0.1 * vh : 0), 0);
  camera.position.set(look.x + 0.6, look.y + (portrait ? 1.2 : 1.0),
    c.z + d);
  camera.lookAt(look);
  return { pos: camera.position.clone(), look };
}

// Scroll orbit: yaw 0..1.15 rad and a push-in, from smoothed progress.
const UP = new Vector3(0, 1, 0), tmp = new Vector3();
function orbit(camera, rig, p) {
  tmp.copy(rig.pos).sub(rig.look).applyAxisAngle(UP, p * 1.15)
    .multiplyScalar(1 - 0.22 * p);
  camera.position.copy(rig.look).add(tmp);
  camera.lookAt(rig.look);
}

export async function mountModel(canvas, { glb, loadMs = 0,
  budget = true, naive = false, progress, onFrame } = {}) {
  const s = await studio({ canvas });
  glb ||= s.tier.name === 'low' ? GLB_LOW : GLB;
  await yieldMain();
  if (naive) s.setDpr(devicePixelRatio);   // baseline: no cap
  const { renderer, scene, camera, shadows } = s;
  const { loader, ktx2 } = makeLoader(renderer);
  const gltf = await loader.loadAsync(glb);
  await yieldMain();
  const model = gltf.scene;
  normalise(model, renderer);
  scene.add(model);
  let rig;
  const frame = () => {
    rig = frameCamera(camera, model, canvas.clientWidth,
      canvas.clientHeight);
  };
  let smooth = 0;
  frame();
  addEventListener('resize', frame);
  const bud = budget ? createBudget(s, s.tier) : null;
  const loop = createLoop(renderer, canvas, (t, dt) => {
    if (progress) {
      smooth += (progress() - smooth) * (1 - Math.exp(-dt / 140));
      orbit(camera, rig, smooth);
    }
    model.rotation.y = -0.5 + Math.sin(t * 0.4) * 0.25;
    const cost = globalThis.__fakeLoad || loadMs;   // lab only
    if (cost) { const e = performance.now() + cost;
      while (performance.now() < e); }  // lab only: fake GPU cost
    shadows.render(scene);
    renderer.render(scene, camera);
    onFrame?.(t);
  }, bud);
  const stageDispose = s.dispose;
  return Object.assign(s, {
    loop, budget: bud, model,
    dispose() {
      loop.stop();
      removeEventListener('resize', frame);
      stageDispose();
      ktx2.dispose();
      shadows.dispose();
      s.floor.dispose();
      disposeScene(scene);
      disposeRenderer(renderer);
    },
  });
}
