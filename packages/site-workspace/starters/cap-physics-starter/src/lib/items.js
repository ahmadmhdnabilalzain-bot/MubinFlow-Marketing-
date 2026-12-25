// Pile objects are copies of one supplied 3D model. Nothing is built from
// shapes; the hull collider comes from the model's own points.
import { Box3, Group, Vector3 } from 'three';

// Normalised so its longest side is 1, centred; hull points come from
// the meshes, leaving out parts named "strap" (long loops snag).
export async function loadModel(url, lowTier) {
  const { GLTFLoader } = await import('@add/loaders/GLTFLoader.js');
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = new Group();
  const model = gltf.scene;
  const straps = [];
  model.traverse((o) => { if (/strap/i.test(o.name)) straps.push(o); });
  straps.forEach((o) => o.parent.remove(o));
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const k = 1 / Math.max(size.x, size.y, size.z);
  const mid = box.getCenter(new Vector3());
  model.position.sub(mid.multiplyScalar(k));
  model.scale.setScalar(k);
  root.add(model);
  root.updateMatrixWorld(true);
  return { root, pts: hullPoints(model, lowTier) };
}

function hullPoints(model, lowTier) {
  const pts = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    if (lowTier && o.material.transmission) o.material.transmission = 0;
    const a = o.geometry.attributes.position;
    const v = new Vector3();
    const step = a.count > 200 ? 6 : 1;
    for (let i = 0; i < a.count; i += step) {
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
      pts.push(v.x, v.y, v.z);
    }
  });
  return new Float32Array(pts);
}

export function makeModelItem(model, u, R) {
  const s = u * 2.1;
  const mesh = model.root.clone(true);
  mesh.scale.setScalar(s);
  const hull = model.pts.map((v) => v * s);
  return { mesh, col: R.ColliderDesc.convexHull(hull) };
}
