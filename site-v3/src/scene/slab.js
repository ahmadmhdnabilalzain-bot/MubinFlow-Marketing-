// A station is a low software window in matte ink, like the R1 hero:
// a title bar and a grid of cards. A live one holds one yellow dot.
import * as THREE from "three";

const YELLOW = 0xf5d442;
const flat = (c) => new THREE.MeshBasicMaterial({ color: c });
const M = { frame: flat(0x242d3a), bar: flat(0x3a4659),
  card: flat(0x2f3b4b), dim: flat(0x262f3c), dot: flat(YELLOW),
  edge: flat(0x3d4a5e) };

function box(w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

function marketing(g, live, dir, card) {
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 2; r++) {
      g.add(box(2.1, 1.5, 0.1, -2.4 + c * 2.4, 0.95 - r * 1.9, 0.15, card));
    }
  }
  if (!live) return;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), M.dot);
  dot.position.set(0, dir < 0 ? -0.45 : 0, 0.4);
  g.add(dot);
}

function insurance(g, card) {
  for (let r = 0; r < 5; r++) {
    g.add(box(2.3, 0.45, 0.1, -2.55, 1.6 - r * 0.8, 0.15, card));
  }
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 3; r++) {
      g.add(box(0.4, 0.4, 0.1, -0.9 + c * 0.55, 1.6 - r * 0.55, 0.15,
        card));
    }
  }
  for (let r = 0; r < 3; r++) {
    g.add(box(2.0, 0.35, 0.1, -0.05, -0.2 - r * 0.6, 0.15, card));
  }
  [1.9, 1.3, 2.4].forEach((h, k) => {
    g.add(box(0.8, h, 0.1, 1.7 + k * 0.85, 1.8 - h / 2, 0.15, card));
  });
}

/** i: station index; live: lit ones are brighter, Marketing keeps the
 * one yellow dot; dir: 1 ltr, -1 rtl (the arrangement mirrors). */
export function slab(i, live, dir = 1) {
  const g = new THREE.Group();
  g.add(box(8.16, 5.36, 0.2, 0, 0, -0.06, M.edge));
  g.add(box(8, 5.2, 0.25, 0, 0, 0, M.frame));
  g.add(box(7.4, 0.35, 0.06, 0, 2.25, 0.15, M.bar));
  const card = live ? M.card : M.dim;
  const inner = new THREE.Group();
  if (i === 1) insurance(inner, card);
  else marketing(inner, live && i === 0, dir, card);
  inner.scale.x = dir;
  g.add(inner);
  return g;
}
