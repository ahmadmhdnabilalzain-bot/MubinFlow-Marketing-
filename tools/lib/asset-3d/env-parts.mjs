// Shared pieces for the environments: sky, sun light, floor disc.
import * as THREE from 'three';
import { mat, mesh, cyl } from './shapes.mjs';

/** Inside-out gradient sky: stops are [height 0..1, hex]. */
export function sky(stops, r = 40) {
  const geo = new THREE.SphereGeometry(r, 48, 24);
  const pos = geo.attributes.position;
  const cols = [];
  const lerp = (t) => {
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const [t0, c0] = stops[i - 1];
        const [t1, c1] = stops[i];
        const k = (t - t0) / (t1 - t0 || 1);
        return new THREE.Color(c0).lerp(
          new THREE.Color(c1),
          Math.min(1, Math.max(0, k)),
        );
      }
    }
    return new THREE.Color(stops[stops.length - 1][1]);
  };
  for (let i = 0; i < pos.count; i++) {
    const c = lerp((pos.getY(i) / r + 1) / 2);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  m.name = 'sky';
  const s = new THREE.Mesh(geo, m);
  s.name = 'sky';
  return s;
}

export function sun(colour, k, at) {
  const l = new THREE.DirectionalLight(colour, k);
  l.position.set(...at);
  return l;
}

export const floor = (c, r, rough = 0.8, tex) =>
  mesh(cyl(r, r, 0.02, 64), mat(c, 0, rough, { tex }), [0, -0.01, 0]);
