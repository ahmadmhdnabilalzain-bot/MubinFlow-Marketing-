// Food and cafe props.
import * as THREE from 'three';
import {
  mat,
  mesh,
  box,
  cyl,
  sph,
  torus,
  lathe,
  tube,
  group,
  grounded,
  asItem,
} from './shapes.mjs';
import { MARKETING_PALETTE as P, MARKETING_NATURALS as N } from './palette.mjs';

const wood = () => mat(N.wood, 0, 0.7, { tex: 'grain' });
const brass = () => mat(P.mark, 1, 0.3, { tex: 'brushed' });
const ceramic = (c = P.paper) => mat(c, 0, 0.3);

function cup() {
  const prof = [
    [0, 0],
    [0.028, 0],
    [0.04, 0.012],
    [0.045, 0.06],
    [0.042, 0.06],
    [0.036, 0.015],
    [0, 0.012],
  ];
  const body = mesh(lathe(prof), ceramic(), [0, 0.012, 0]);
  const saucer = mesh(
    lathe([
      [0, 0],
      [0.07, 0],
      [0.085, 0.012],
      [0.08, 0.012],
      [0.066, 0.004],
      [0, 0.004],
    ]),
    ceramic(),
  );
  const handle = mesh(
    torus(0.017, 0.004, 24, 8),
    ceramic(),
    [0.047, 0.05, 0],
    [0, 0, 0],
  );
  const coffee = mesh(
    cyl(0.039, 0.039, 0.002),
    mat(N.wood, 0, 0.2),
    [0, 0.066, 0],
  );
  return group(saucer, body, handle, coffee);
}

function dallah() {
  const prof = [
    [0, 0],
    [0.06, 0],
    [0.065, 0.02],
    [0.045, 0.11],
    [0.025, 0.2],
    [0.03, 0.22],
    [0, 0.22],
  ];
  const pot = mesh(lathe(prof), brass(), [0, 0.01, 0]);
  const lid = mesh(sph(0.03), brass(), [0, 0.24, 0]);
  const spout = mesh(
    tube(
      [
        [0.03, 0.1, 0],
        [0.09, 0.17, 0],
        [0.14, 0.26, 0],
      ],
      0.012,
      24,
    ),
    brass(),
  );
  const handle = mesh(
    tube(
      [
        [-0.04, 0.2, 0],
        [-0.12, 0.2, 0],
        [-0.1, 0.08, 0],
        [-0.05, 0.05, 0],
      ],
      0.01,
      32,
    ),
    mat(P.ink, 0, 0.5),
  );
  return grounded(group(pot, lid, spout, handle));
}

function dateBowl() {
  const bowl = mesh(
    lathe([
      [0, 0],
      [0.06, 0],
      [0.11, 0.05],
      [0.115, 0.055],
      [0.108, 0.055],
      [0.055, 0.008],
      [0, 0.008],
    ]),
    mat(N.sea, 0, 0.35),
  );
  const g = group(bowl);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4;
    const r = 0.01 + (i % 3) * 0.02;
    const d = mesh(sph(0.02, 12), mat(N.wood, 0, 0.45), [
      Math.cos(a) * r,
      0.03 + (i % 4) * 0.016,
      Math.sin(a) * r,
    ]);
    d.scale.set(1.4, 0.8, 1);
    d.rotation.y = a;
    g.add(d);
  }
  return g;
}

function croissant() {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = -1.2 + (i / 12) * 2.4;
    pts.push(
      new THREE.Vector3(Math.sin(t) * 0.07, 0, 0.05 - Math.cos(t) * 0.05),
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const g = group();
  const dough = mat(N.dune, 0, 0.6, { tex: 'grain' });
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const p = curve.getPoint(t);
    const r = 0.01 + Math.sin(t * Math.PI) * 0.026;
    const s = mesh(sph(r, 20), dough, [p.x, r * 0.9, p.z]);
    const tan = curve.getTangent(t);
    s.rotation.y = -Math.atan2(tan.z, tan.x);
    s.scale.set(1.9, 1, 1.15);
    g.add(s);
  }
  return grounded(g);
}

function cafeTable() {
  const top = mesh(cyl(0.3, 0.3, 0.03, 56), wood(), [0, 0.72, 0]);
  const stem = mesh(
    cyl(0.025, 0.025, 0.7, 24),
    mat(P.ink, 0.6, 0.4),
    [0, 0.37, 0],
  );
  const foot = mesh(
    cyl(0.18, 0.2, 0.025, 40),
    mat(P.ink, 0.6, 0.4),
    [0, 0.0125, 0],
  );
  return group(top, stem, foot);
}

function coffeeBags() {
  const g = group();
  [
    [-0.1, 0],
    [0.1, 0.02],
    [0, -0.1],
  ].forEach(([x, z], i) => {
    const bag = mesh(
      box(0.13, 0.2, 0.06, 0.02, 4),
      mat([P.ink, N.cream, N.wood][i], 0, 0.8, { tex: 'weave' }),
      [x, 0.1, z],
    );
    const band = mesh(box(0.134, 0.03, 0.064, 0.008, 2), brass(), [x, 0.17, z]);
    g.add(bag, band);
  });
  return g;
}

export const MODELS_CAFE = [
  asItem(
    'coffee-cup-saucer',
    'Coffee cup and saucer',
    'cafe',
    ['coffee', 'cafe'],
    cup,
  ),
  asItem(
    'dallah-pot',
    'Arabic coffee pot (dallah)',
    'cafe',
    ['coffee', 'hospitality'],
    dallah,
  ),
  asItem(
    'date-bowl',
    'Bowl of dates',
    'cafe',
    ['dates', 'hospitality'],
    dateBowl,
  ),
  asItem('croissant', 'Croissant', 'cafe', ['bakery', 'food'], croissant),
  asItem(
    'cafe-table',
    'Round cafe table',
    'cafe',
    ['cafe', 'furniture'],
    cafeTable,
  ),
  asItem(
    'coffee-bags',
    'Three coffee bags',
    'cafe',
    ['coffee', 'retail'],
    coffeeBags,
  ),
];
