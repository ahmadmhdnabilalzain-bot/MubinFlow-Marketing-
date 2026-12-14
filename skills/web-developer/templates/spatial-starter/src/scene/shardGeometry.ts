// A faceted, elongated crystal fragment: a subdivided icosahedron whose
// vertices are jittered, stretched and left flat-shaded (non-indexed).
import { IcosahedronGeometry, type BufferGeometry } from 'three';
import { rng } from './random';

export function makeShard(seed = 7, detail = 2): BufferGeometry {
  const rand = rng(seed);
  const geo = new IcosahedronGeometry(1, detail).toNonIndexed();
  const p = geo.attributes.position;
  const jitter = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)]
      .map((n) => n.toFixed(3)).join();
    if (!jitter.has(key)) jitter.set(key, 0.72 + rand() * 0.5);
    const k = jitter.get(key)!;
    p.setXYZ(i, p.getX(i) * k * 0.55, p.getY(i) * k * 1.9, p.getZ(i) * k * 0.4);
  }
  geo.computeVertexNormals();
  return geo;
}
