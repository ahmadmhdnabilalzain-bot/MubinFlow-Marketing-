// Pile objects: five shapes, five materials, matching Rapier colliders.
// Geometry and collider come from one size table so they cannot drift.
import {
  CapsuleGeometry, LatheGeometry, Mesh, MeshPhysicalMaterial, SphereGeometry,
  TorusGeometry, Vector2,
} from 'three';
import { RoundedBoxGeometry } from '@add/geometries/RoundedBoxGeometry.js';

export function materials() {
  const m = (o) => new MeshPhysicalMaterial(o);
  return [
    m({ color: '#f4f1ea', roughness: 0.38, clearcoat: 0.6 }), // ceramic
    m({ color: '#2438ff', roughness: 0.18, clearcoat: 1,
      clearcoatRoughness: 0.08 }), // gloss blue
    m({ color: '#ff6a2b', roughness: 0.62 }), // clay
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

// u = unit size. Each kind returns the geometry and a collider builder.
export const KINDS = {
  box: (u, R) => ({
    geo: new RoundedBoxGeometry(u * 1.5, u * 1.5, u * 1.5, 4, u * 0.28),
    col: R.ColliderDesc.roundCuboid(u * 0.47, u * 0.47, u * 0.47, u * 0.28),
  }),
  ball: (u, R) => ({
    geo: new SphereGeometry(u * 0.85, 48, 32),
    col: R.ColliderDesc.ball(u * 0.85),
  }),
  pill: (u, R) => ({
    geo: new CapsuleGeometry(u * 0.5, u * 1.3, 12, 28),
    col: R.ColliderDesc.capsule(u * 0.65, u * 0.5),
  }),
  coin: (u, R) => ({
    geo: disc(u * 1.0, u * 0.42, u * 0.2),
    col: R.ColliderDesc.roundCylinder(u * 0.22, u * 0.8, u * 0.2),
  }),
  ring: (u, R) => {
    const geo = new TorusGeometry(u * 0.8, u * 0.34, 28, 48);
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
