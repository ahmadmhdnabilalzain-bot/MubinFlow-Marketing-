// Shared helpers of the prop library: seeded randomness, world-scale
// UVs, material makers by word, and a few shapes every family uses.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  mat,
  mesh,
  slab,
  box,
  cyl,
  sph,
  torus,
  lathe,
  tube,
  group,
} from '../shapes.mjs';

export { mesh, slab, box, cyl, sph, torus, lathe, tube, group, mat };

/** A number from a string (FNV-1a), for seeds. */
export function seedOf(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** A seeded generator: () => 0..1 (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const between = (r, a, b) => a + (b - a) * r();
export const pick = (r, list) => list[Math.floor(r() * list.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** A dimension of the spec held inside what is plausible for the kind. */
export const dim = (s, key, lo, hi) => clamp(s[key], lo, hi);

/** UVs from world position, one tile per `tile` metres, on the axis
 * the normal faces: wood grain and stone keep one size at any scale. */
export function worldUV(geo, tile = 0.5) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    let u;
    let v;
    if (ay >= ax && ay >= az) [u, v] = [p.getX(i), p.getZ(i)];
    else if (ax >= az) [u, v] = [p.getZ(i), p.getY(i)];
    else [u, v] = [p.getX(i), p.getY(i)];
    uv[i * 2] = u / tile;
    uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

const LOOKS = {
  wood: ['wood', 0, 1],
  rust: ['rust', 1, 1],
  stone: ['stone', 0, 1],
  leather: ['leather', 0, 1],
  fabric: ['fabric', 0, 1],
  paint: ['paint', 0, 1],
  plastic: ['plastic', 0, 1],
  moss: ['moss', 0, 1],
  steel: ['scratched', 1, 1],
};

/** A material by look word and colour; the colour tints the map. */
export function look(kind, colour, o = {}) {
  const [tex, metal, rough] = LOOKS[kind];
  return mat(colour, o.metal ?? metal, o.rough ?? rough, { tex, ...o });
}

/** Plain materials with no map: glass, brass, rubber, emissive. */
export const glass = (c = '#cfe6ee', a = 0.35) =>
  mat(c, 0.1, 0.05, { alpha: a });
export const brass = () => mat('#b08a3c', 1, 0.3, { tex: 'brushed' });
export const rubber = (c = '#1b1b1d') => mat(c, 0, 0.85);
export const glow = (c = '#ffd9a0') =>
  mat(c, 0, 0.4, { emit: c, emitK: 1.6 });

/** A mesh with world-scale UVs. */
export function wm(geo, material, pos = [0, 0, 0], rot = [0, 0, 0],
  tile = 0.5) {
  return mesh(worldUV(geo, tile), material, pos, rot);
}

/** A rounded box mesh, its base at y (centre x, z). */
export function slabAt(w, h, d, material, [x, y, z] = [0, 0, 0],
  r = 0.004, seg = 1) {
  const rr = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const geo = r > 0 ? box(w, h, d, rr, seg) : slab(w, h, d);
  return wm(geo, material, [x, y + h / 2, z]);
}

/** A cylinder mesh standing on y. */
export function pillar(r, h, material, [x, y, z] = [0, 0, 0], seg = 24,
  r2 = r) {
  return wm(cyl(r, r2, h, seg), material, [x, y + h / 2, z]);
}

/** A bar between two points. */
export function bar(a, b, r, material, seg = 10) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = wm(cyl(r, r, len, seg), material);
  m.position.copy(va.clone().add(vb).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    vb.clone().sub(va).normalize(),
  );
  return m;
}

/** Four legs of a table or stool: corner posts to a given height. */
export function legs(w, d, h, r, material, inset = 0.03) {
  const out = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      out.push(
        pillar(r, h, material,
          [sx * (w / 2 - inset), 0, sz * (d / 2 - inset)], 12),
      );
    }
  }
  return out;
}

/** A displaced icosphere: rocks, boulders, bulbs, soil mounds. */
export function lump(r, seed, o = {}) {
  let g = new THREE.IcosahedronGeometry(1, o.detail ?? 3);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g);
  const rn = rng(seed);
  const [ox, oy, oz] = [rn() * 9, rn() * 9, rn() * 9];
  const p = g.attributes.position;
  const sc = o.scale ?? [1, 1, 1];
  const rough = o.rough ?? 0.25;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
    const n =
      Math.sin(v.x * 2.1 + ox) * Math.cos(v.y * 2.3 + oy) +
      Math.sin(v.z * 3.1 + oz) * 0.6 +
      Math.sin((v.x + v.y) * 5 + ox) * 0.25;
    const k = 1 + n * rough * 0.5;
    const y = o.flat && v.y < -0.45 ? -0.45 : v.y;
    p.setXYZ(i, v.x * k * sc[0] * r, y * k * sc[1] * r, v.z * k * sc[2] * r);
  }
  g.computeVertexNormals();
  return g;
}

/** Group made grounded: base at y = 0, centred on x and z. */
export function ground(g) {
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g);
  const o = group(g);
  g.position.set(
    -(b.min.x + b.max.x) / 2,
    -b.min.y,
    -(b.min.z + b.max.z) / 2,
  );
  return o;
}

/** Scale a group so it fits `size` [x, y, z], on one uniform factor. */
export function fitTo(g, size) {
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
  const k = Math.min(size[0] / b.x, size[1] / b.y, size[2] / b.z);
  g.scale.multiplyScalar(k);
  return g;
}

/** Colour sets the builders draw from (varied by seed). */
export const PAL = {
  wood: ['#c9a273', '#a9794b', '#8a5a34', '#d8b98a', '#6f4a2c', '#b88d5a'],
  paint: ['#4a6f8a', '#8a4a3f', '#5f7d5a', '#c8b27a', '#d9d4c7', '#3f3f46'],
  metal: ['#9aa0a6', '#7c8187', '#b8bcc0', '#6b7075', '#a8a29a'],
  plastic: ['#2f5f9e', '#c8412f', '#e0c23a', '#d8d8d2', '#2f2f33', '#3c8a5a'],
  fabric: ['#7a6a58', '#4f6577', '#8c4a3e', '#5d6e4a', '#b9ab94', '#3d3d44'],
  leather: ['#6b4430', '#4a3024', '#8a5a3a', '#2c2420'],
  stone: ['#9a968c', '#8a867c', '#a9a396', '#77736b', '#b4ad9c'],
  leaf: ['#4f7a3a', '#5e8a44', '#3f6a30', '#6f8f4a', '#7a9a52'],
};

/** A colour of a set, picked by the seed. */
export const colourOf = (r, set) => pick(r, PAL[set]);

/** A half-round barrel lid along x: width `w`, depth `d`, rise `h`. */
export function archGeo(w, d, h, seg = 24) {
  const sh = new THREE.Shape();
  sh.moveTo(-d / 2, 0);
  sh.absarc(0, 0, d / 2, Math.PI, 0, true);
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false,
    curveSegments: seg });
  g.scale(1, h / (d / 2), 1);
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

/** A flat part from a 2D outline [x, y] points, `depth` thick on z. */
export function plate(points, depth, bevel = 0.002) {
  const sh = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 12,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** A plate outline of a rounded rectangle `w` x `h`, centred. */
export function roundRect(w, h, rad, n = 6) {
  const p = [];
  const c = [[w / 2 - rad, h / 2 - rad, 0], [-w / 2 + rad, h / 2 - rad, 1],
    [-w / 2 + rad, -h / 2 + rad, 2], [w / 2 - rad, -h / 2 + rad, 3]];
  for (const [cx, cy, q] of c) {
    for (let i = 0; i <= n; i++) {
      const a = ((q + i / n) * Math.PI) / 2;
      p.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
  }
  return p;
}
