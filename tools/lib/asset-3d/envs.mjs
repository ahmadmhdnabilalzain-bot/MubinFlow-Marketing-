// Five original 3D environments. Each is a glTF scene with its own sky
// (unlit gradient), ground, set pieces and punctual lights.
import * as THREE from 'three';
import { mat, mesh, box, slab, cyl, sph, group } from './shapes.mjs';
import {
  MARKETING_PALETTE as P,
  MARKETING_NATURALS as N,
  oklchHex,
} from './palette.mjs';
import { sky, sun, floor } from './env-parts.mjs';
import { MODELS_CAFE } from './models-cafe.mjs';
import { MODELS_INTERIOR } from './models-interior.mjs';

function studio() {
  const g = group(
    sky([
      [0, P.ink2],
      [0.5, P.ink2],
      [1, P.ink],
    ]),
  );
  g.add(floor(P.paper, 6, 0.5));
  g.add(mesh(box(10, 5, 0.1, 0.02), mat(P.onInk2, 0, 0.9), [0, 2.5, -4]));
  g.add(mesh(cyl(0.9, 0.9, 0.12, 56), mat(P.ink2, 0.2, 0.4), [0, 0.06, -0.5]));
  g.add(mesh(cyl(0.92, 0.92, 0.02, 56), mat(P.mark, 1, 0.3), [0, 0.13, -0.5]));
  [-1, 1].forEach((x) => {
    const panel = mat(P.paper, 0, 0.5, { emit: P.paper, emitK: 0.9 });
    g.add(
      mesh(
        box(1.2, 1.8, 0.05, 0.01),
        panel,
        [x * 3, 1.6, 0.5],
        [0, -x * 0.6, 0],
      ),
    );
  });
  g.add(sun(P.paper, 1.0, [3, 5, 4]), sun(P.mark, 0.4, [-4, 3, 2]));
  return g;
}

function desertDusk() {
  const g = group(
    sky([
      [0, N.sand],
      [0.46, N.coral],
      [0.5, P.mark],
      [0.56, N.coral],
      [0.8, P.ink2],
      [1, P.ink],
    ]),
  );
  const sand = mat(N.dune, 0, 0.95, { tex: 'grain' });
  g.add(floor(N.dune, 30, 0.95, 'grain'));
  [
    [-8, -12, 4, 1.4],
    [6, -16, 6, 2.2],
    [12, -8, 3, 1],
    [-14, -6, 5, 1.6],
    [0, 14, 6, 1.8],
    [-12, 10, 4, 1.2],
    [13, 9, 5, 1.5],
  ].forEach(([x, z, r, h]) => {
    const d = mesh(sph(r, 36), sand, [x, 0, z]);
    d.scale.y = h / r;
    g.add(d);
  });
  g.add(
    mesh(
      sph(1.4, 24),
      mat(P.mark, 0, 0.3, { emit: P.mark, emitK: 1.6 }),
      [-6, 4.2, -30],
    ),
  );
  g.add(sun(N.coral, 2.4, [-6, 3, -20]), sun(P.onInk2, 0.5, [5, 6, 5]));
  return g;
}

function coast() {
  const g = group(
    sky([
      [0, P.paper],
      [0.5, N.sea],
      [0.62, P.onInk2],
      [1, N.sea],
    ]),
  );
  g.add(
    mesh(
      cyl(30, 30, 0.02, 64),
      mat(oklchHex(0.7, 0.1, 205), 0.1, 0.2),
      [0, -0.05, 0],
    ),
  );
  g.add(
    mesh(
      box(40, 0.2, 9, 0.05),
      mat(N.sand, 0, 0.9, { tex: 'grain' }),
      [0, -0.1, -2.5],
    ),
  );
  g.add(
    mesh(
      box(40, 0.03, 0.5, 0.01),
      mat(P.paper, 0, 0.5, { alpha: 0.8 }),
      [0, 0.01, -7.2],
    ),
  );
  g.add(
    mesh(
      box(40, 0.2, 14, 0.05),
      mat(N.sand, 0, 0.9, { tex: 'grain' }),
      [0, -0.1, 11],
    ),
  );
  [
    [-9, -16],
    [4, -20],
    [-3, -30],
  ].forEach(([x, z]) =>
    g.add(mesh(box(1.4, 0.18, 0.4, 0.05), mat(P.paper, 0, 0.5), [x, 0.05, z])),
  );
  g.add(sun(P.paper, 2.6, [6, 8, 4]));
  return g;
}

function roads(g, lit) {
  const road = mat(P.ink, 0, 0.5);
  g.add(mesh(box(2.4, 0.01, 40, 0.002, 1), road, [0, 0.005, 0]));
  g.add(mesh(box(40, 0.01, 2.4, 0.002, 1), road, [0, 0.006, 0]));
  for (let i = -9; i <= 9; i++) {
    g.add(mesh(slab(0.08, 0.012, 0.8), lit, [0, 0.012, i * 2]));
    g.add(mesh(slab(0.8, 0.012, 0.08), lit, [i * 2, 0.013, 0]));
  }
}

function cityNight() {
  const g = group(
    sky([
      [0, N.coral],
      [0.5, P.ink2],
      [1, P.ink],
    ]),
  );
  g.add(floor(P.ink2, 30, 0.3));
  const win = mat(P.mark, 0, 0.3, { emit: P.mark, emitK: 1.2 });
  for (let i = 0; i < 26; i++) {
    const a = i * 0.7 + (i % 2) * 0.3;
    const r = 9 + (i % 5) * 2.2;
    const h = 2 + ((i * 37) % 11) * 0.8;
    const w = 0.9 + (i % 3) * 0.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    g.add(
      mesh(slab(w, h, w), mat([P.ink2, P.text2][i % 2], 0.3, 0.5), [
        x,
        h / 2,
        z,
      ]),
    );
    for (let k = 0; k < Math.floor(h / 0.7); k++)
      g.add(
        mesh(slab(w * 0.6, 0.12, 0.02), win, [
          x,
          0.5 + k * 0.7,
          z + w / 2 + 0.01,
        ]),
      );
  }
  roads(g, win);
  g.add(
    sun(P.onInk2, 0.7, [-4, 8, 6]),
    new THREE.PointLight(P.mark, 8, 14, 1.6),
  );
  g.children.at(-1).position.set(0, 3, 3);
  return g;
}

function place(g, id, x, z, ry = 0) {
  const m = [...MODELS_CAFE, ...MODELS_INTERIOR]
    .find((i) => i.id === id)
    .build();
  m.position.set(x, 0, z);
  m.rotation.y = ry;
  g.add(m);
}

function props(g) {
  place(g, 'floor-lamp', -2.4, -2.8);
  place(g, 'potted-plant', 2.9, -3.4);
  place(g, 'woven-stool', -0.9, -0.6);
  place(g, 'cafe-table', 0.4, -1.4);
  place(g, 'pendant-cluster', 0.4, -1.4);
  const bar = mat(P.ink, 0.3, 0.5);
  [0, 1].forEach((i) =>
    g.add(mesh(slab(0.03, 1.7, 0.06), bar, [1.6 + (i - 0.5) * 1.1, 1.4, -3.9])),
  );
  g.add(mesh(slab(1.1, 0.03, 0.06), bar, [1.6, 1.4, -3.9]));
}

function interior() {
  const g = group(
    sky(
      [
        [0, P.paper],
        [1, P.paper],
      ],
      30,
    ),
  );
  const wall = mat(P.paper, 0, 0.9);
  g.add(floor(N.wood, 5, 0.6, 'grain'));
  g.add(mesh(box(8, 3.2, 0.1, 0.01), wall, [0, 1.6, -4]));
  g.add(mesh(box(0.1, 3.2, 8, 0.01), wall, [-4, 1.6, 0]));
  g.add(
    mesh(
      box(2.6, 0.02, 1.8, 0.005),
      mat(P.ink2, 0, 0.95, { tex: 'weave' }),
      [0, 0.011, -0.5],
    ),
  );
  g.add(
    mesh(
      box(1.1, 1.7, 0.04, 0.01),
      mat(P.paper, 0, 0.3, { emit: P.mark, emitK: 0.5 }),
      [1.6, 1.4, -3.92],
    ),
  );
  g.add(
    mesh(
      box(1.5, 0.2, 0.6, 0.02),
      mat(N.wood, 0, 0.7, { tex: 'grain' }),
      [-3.4, 0.45, -3.4],
    ),
  );
  props(g);
  g.add(sun(P.paper, 1.4, [4, 5, 3]), sun(P.mark, 0.8, [1.6, 2, -2]));
  return g;
}

export const MARKETING_ENVIRONMENTS = [
  {
    id: 'env-studio',
    name: 'Photo studio with softboxes',
    family: 'environment',
    tags: ['studio', 'product'],
    view: { mode: 'orbit', target: [0, 0.7, -0.5], dist: 3.6, h: 1.1, fov: 42 },
    build: studio,
  },
  {
    id: 'env-desert-dusk',
    name: 'Desert dunes at dusk',
    family: 'environment',
    tags: ['desert', 'dusk'],
    view: { mode: 'pan', h: 1.7, fov: 62 },
    build: desertDusk,
  },
  {
    id: 'env-coast',
    name: 'Calm coast and beach',
    family: 'environment',
    tags: ['coast', 'beach'],
    view: { mode: 'pan', h: 1.7, fov: 62 },
    build: coast,
  },
  {
    id: 'env-city-night',
    name: 'City skyline at night',
    family: 'environment',
    tags: ['city', 'night'],
    view: { mode: 'pan', h: 1.7, fov: 62 },
    build: cityNight,
  },
  {
    id: 'env-interior',
    name: 'Warm interior with window',
    family: 'environment',
    tags: ['interior', 'home'],
    view: { mode: 'orbit', target: [0, 1.1, -1.2], dist: 2.8, h: 1.5, fov: 60 },
    build: interior,
  },
];
