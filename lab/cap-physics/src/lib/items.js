// Pile objects: five shapes, five materials, matching Rapier colliders.
// Geometry and collider come from one size table so they cannot drift.
import {
  Box3, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, Vector2, Vector3,
} from 'three';
import { RoundedBoxGeometry } from '@add/geometries/RoundedBoxGeometry.js';

export function materials() {
  const m = (o) => new MeshPhysicalMaterial(o);
  return [
    m({ color: '#f4f1ea', roughness: 0.38, clearcoat: 0.6 }), // ceramic
    m({ color: '#e8501c', roughness: 0.2, clearcoat: 1,
      clearcoatRoughness: 0.08 }), // gloss orange
    m({ color: '#b88a3a', metalness: 1, roughness: 0.32 }), // brass
    m({ color: '#c9ced8', metalness: 1, roughness: 0.28 }), // steel
    m({ color: '#14161b', roughness: 0.22, clearcoat: 1,
      clearcoatRoughness: 0.12 }), // ink
  ];
}

function disc(r, h, bevel) {
  const p = [new Vector2(0, -h), new Vector2(r - bevel, -h)];
  for (let i = 1; i <= 6; i += 1) {
    const a = (i / 6) * Math.PI / 2;
    p.push(new Vector2(r - bevel + Math.sin(a) * bevel,
      -h + bevel - Math.cos(a) * bevel));
  }
  p.push(new Vector2(r, h - bevel));
  for (let i = 1; i <= 6; i += 1) {
    const a = (i / 6) * Math.PI / 2;
    p.push(new Vector2(r - bevel + Math.cos(a) * bevel,
      h - bevel + Math.sin(a) * bevel));
  }
  p.push(new Vector2(0, h));
  return new LatheGeometry(p, 40);
}

// A bangle: a lathe over a bevelled rectangle that stays off the axis.
function bangle(u) {
  const [ri, ro, h, b] = [u * 0.46, u * 1.14, u * 0.34, u * 0.1];
  const p = [[ri, -h + b], [ri + b, -h], [ro - b, -h], [ro, -h + b],
    [ro, h - b], [ro - b, h], [ri + b, h], [ri, h - b], [ri, -h + b]];
  return new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 48);
}

// u = unit size. Each kind returns the geometry and a collider builder.
export const KINDS = {
  box: (u, R) => ({
    geo: new RoundedBoxGeometry(u * 1.5, u * 1.5, u * 1.5, 4, u * 0.28),
    col: R.ColliderDesc.roundCuboid(u * 0.47, u * 0.47, u * 0.47, u * 0.28),
  }),
  drum: (u, R) => ({
    geo: disc(u * 0.85, u * 0.7, u * 0.3),
    col: R.ColliderDesc.roundCylinder(u * 0.4, u * 0.55, u * 0.3),
  }),
  bar: (u, R) => ({
    geo: new RoundedBoxGeometry(u * 0.9, u * 2.6, u * 0.9, 4, u * 0.3),
    col: R.ColliderDesc.roundCuboid(u * 0.15, u * 1.0, u * 0.15, u * 0.3),
  }),
  coin: (u, R) => ({
    geo: disc(u * 1.0, u * 0.42, u * 0.2),
    col: R.ColliderDesc.roundCylinder(u * 0.22, u * 0.8, u * 0.2),
  }),
  band: (u, R) => {
    const geo = bangle(u);
    const pts = geo.attributes.position.array;
    const hull = [];
    for (let i = 0; i < pts.length; i += 3 * 5) {
      hull.push(pts[i], pts[i + 1], pts[i + 2]);
    }
    return { geo, col: R.ColliderDesc.convexHull(new Float32Array(hull)) };
  },
};

export function makeItem(kind, u, R, mat) {
  const { geo, col } = KINDS[kind](u, R);
  const mesh = new Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, col };
}

// Real asset: Poly Haven Camera_01 (CC0). Normalised so its longest side
// is 1, centred; hull points come from the body mesh (not the strap).
export async function loadCamera(url, lowTier) {
  const { GLTFLoader } = await import('@add/loaders/GLTFLoader.js');
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = new Group();
  const model = gltf.scene;
  // The strap is a long loop with no collider: leave it out of the pile.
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
  const pts = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    if (lowTier && o.material.transmission) o.material.transmission = 0;
    const a = o.geometry.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < a.count; i += 6) {
      v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
      pts.push(v.x, v.y, v.z);
    }
  });
  return { root, pts: new Float32Array(pts) };
}

export function makeCameraItem(cam, u, R) {
  const mesh = cam.root.clone(true);
  mesh.scale.setScalar(u * 2.1);
  const s = u * 2.1;
  const hull = cam.pts.map((v) => v * s);
  return { mesh, col: R.ColliderDesc.convexHull(hull) };
}

// Instancing parts of the loaded model: one entry per mesh, with its
// matrix in the normalised root space (instance matrix times local).
export function cameraParts(cam) {
  const parts = [];
  cam.root.traverse((o) => {
    if (o.isMesh) {
      parts.push({ geo: o.geometry, mat: o.material,
        local: o.matrixWorld.clone() });
    }
  });
  return parts;
}
