// A station is a low software window in matte ink, like the R1 hero:
// a title bar and a grid of cards. A live one holds one yellow dot.
import * as THREE from "three";

const YELLOW = 0xf5d442;
const flat = (c) => new THREE.MeshBasicMaterial({ color: c });
const M = { frame: flat(0x242d3a), bar: flat(0x3a4659),
  card: flat(0x2f3b4b), dim: flat(0x262f3c), dot: flat(YELLOW) };

function box(w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/** i: station index; live: lit ones carry the yellow dot; dir: 1 ltr. */
export function slab(i, live, dir = 1) {
  const g = new THREE.Group();
  g.add(box(8, 5.2, 0.25, 0, 0, 0, M.frame));
  g.add(box(7.4, 0.35, 0.06, 0, 2.25, 0.15, M.bar));
  const card = live ? M.card : M.dim;
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 2; r++) {
      const tall = i === 1 ? 1.1 + 0.35 * ((c + r) % 3) : 1.5;
      g.add(box(2.1, tall, 0.1, -2.4 + c * 2.4, 0.95 - r * 1.9,
        0.15, card));
    }
  }
  if (live) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16),
      M.dot);
    dot.position.set(i === 0 ? 0 : -2.4 * dir, i === 0 ? -0.95 : 0.95, 0.35);
    g.add(dot);
  }
  return g;
}
