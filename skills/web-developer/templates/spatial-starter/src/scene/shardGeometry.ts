// A polished slab: a thin, tapered, bevelled lens cut from a subdivided
// icosahedron, smooth-shaded so it reads as glass or mirror metal, not
// as a faceted rock. Vertices are merged first so normals are smooth.
import { IcosahedronGeometry, type BufferGeometry } from 'three';
import { mergeVertices }
  from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from './random';

export function makeSlab(seed = 7, detail = 3): BufferGeometry {
  const rand = rng(seed);
  const raw = new IcosahedronGeometry(1, detail);
  raw.deleteAttribute('normal');
  raw.deleteAttribute('uv');
  const geo = mergeVertices(raw, 1e-4);
  const p = geo.attributes.position;
  const wobble = [rand() * 6, rand() * 6, rand() * 6];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = 0.86 + 0.14 * Math.sin(x * 3 + wobble[0])
      * Math.cos(y * 2.4 + wobble[1]);
    const taper = y > 0 ? 1 - 0.55 * y : 1;
    p.setXYZ(i, x * k * 0.5 * taper, y * k * 1.7,
      z * 0.11 * (1 + 0.3 * Math.sin(x * 4 + wobble[2])));
  }
  geo.computeVertexNormals();
  return geo;
}
