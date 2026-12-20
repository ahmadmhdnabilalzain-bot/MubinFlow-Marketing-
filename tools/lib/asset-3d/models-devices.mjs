// Devices and architectural forms.
import * as THREE from 'three';
import {
  mat,
  mesh,
  box,
  slab,
  cyl,
  sph,
  lathe,
  torus,
  tube,
  group,
  asItem,
} from './shapes.mjs';
import { MARKETING_PALETTE as P, MARKETING_NATURALS as N } from './palette.mjs';

const metal = (c = P.onInk2) => mat(c, 1, 0.3, { tex: 'brushed' });
const glow = (c, k = 0.9) => mat(c, 0, 0.3, { emit: c, emitK: k });

/** A lit interface: dark glass, a gold header bar and three cards. */
function uiScreen(w, h) {
  const g = group(mesh(box(w, h, 0.001, 0.003, 1), mat(P.ink, 0, 0.1)));
  const z = 0.0012;
  g.add(mesh(slab(w * 0.84, h * 0.07, 0.0006), glow(P.mark), [0, h * 0.38, z]));
  [0.16, -0.08, -0.32].forEach((y) => {
    g.add(
      mesh(slab(w * 0.84, h * 0.19, 0.0006), glow(P.onInk2, 0.5), [
        0,
        h * y,
        z,
      ]),
    );
    g.add(
      mesh(slab(w * 0.3, h * 0.07, 0.0006), glow(P.mark, 0.7), [
        -w * 0.25,
        h * y,
        z + 0.0006,
      ]),
    );
  });
  return g;
}

function phone() {
  const body = mesh(box(0.075, 0.155, 0.008, 0.009, 4), metal(P.ink2));
  const scr = uiScreen(0.069, 0.149);
  scr.position.z = 0.0042;
  const lens = mesh(
    cyl(0.008, 0.008, 0.003, 24),
    mat(P.ink, 0.5, 0.2),
    [-0.02, 0.058, -0.0055],
    [Math.PI / 2, 0, 0],
  );
  const g = group(body, scr, lens);
  g.rotation.set(-0.25, 0.5, 0);
  g.position.y = 0.09;
  const stand = mesh(
    cyl(0.05, 0.055, 0.012, 40),
    mat(P.paper, 0, 0.5),
    [0, 0.006, 0],
  );
  return group(stand, g);
}

function laptop() {
  const baseP = mesh(box(0.32, 0.012, 0.22, 0.005, 3), metal(), [0, 0.006, 0]);
  const keys = mesh(
    box(0.28, 0.002, 0.08, 0.001, 1),
    mat(P.ink2, 0.2, 0.6, { tex: 'weave' }),
    [0, 0.0125, -0.02],
  );
  const ui = uiScreen(0.3, 0.195);
  ui.position.set(0, 0.1075, 0.0045);
  const lid = group(
    mesh(box(0.32, 0.215, 0.008, 0.004, 3), metal(), [0, 0.1075, 0]),
    ui,
  );
  lid.position.set(0, 0.012, -0.11);
  lid.rotation.x = -0.28;
  return group(baseP, keys, lid);
}

function tablet() {
  const slab = mesh(box(0.2, 0.28, 0.008, 0.01, 4), metal(P.ink2), [0, 0, 0]);
  const scr = uiScreen(0.19, 0.27);
  scr.position.z = 0.0042;
  const tilt = group(slab, scr);
  tilt.position.set(0, 0.17, 0);
  tilt.rotation.x = -0.35;
  const legs = mesh(
    box(0.1, 0.02, 0.1, 0.004),
    metal(P.onInk2),
    [0, 0.01, 0.06],
  );
  const rest = mesh(
    box(0.16, 0.02, 0.02, 0.005),
    metal(P.onInk2),
    [0, 0.03, 0.12],
  );
  return group(legs, rest, tilt);
}

function earbuds() {
  const cs = mesh(
    lathe(
      [
        [0, 0],
        [0.036, 0],
        [0.04, 0.01],
        [0.04, 0.03],
        [0.036, 0.034],
        [0, 0.034],
      ],
      48,
    ),
    mat(P.paper, 0, 0.35),
  );
  const lid = mesh(sph(0.04, 40), mat(P.paper, 0, 0.3), [0, 0.034, 0]);
  lid.scale.set(1, 0.35, 1);
  const led = mesh(
    sph(0.003, 8),
    mat(P.mark, 0, 0.3, { emit: P.mark, emitK: 2 }),
    [0, 0.02, 0.04],
  );
  const bud = (s) =>
    mesh(sph(0.011, 20), mat(P.paper, 0, 0.3), [s * 0.065, 0.011, 0.01]);
  return group(cs, lid, led, bud(1), bud(-1));
}

function speaker() {
  const body = mesh(
    cyl(0.05, 0.05, 0.2, 48),
    mat(P.ink2, 0.2, 0.7, { tex: 'weave' }),
    [0, 0.11, 0],
  );
  const cap = mesh(cyl(0.052, 0.052, 0.012, 48), metal(), [0, 0.216, 0]);
  const ring = mesh(
    cyl(0.0505, 0.0505, 0.004, 48),
    mat(P.mark, 0, 0.3, { emit: P.mark, emitK: 1.4 }),
    [0, 0.02, 0],
  );
  return group(body, cap, ring);
}

function mashrabiya() {
  const g = group();
  const m = mat(N.wood, 0, 0.65, { tex: 'grain' });
  g.add(
    mesh(box(1.0, 0.04, 0.05, 0.004), m, [0, 0.02, 0]),
    mesh(box(1.0, 0.04, 0.05, 0.004), m, [0, 1.18, 0]),
  );
  g.add(
    mesh(box(0.04, 1.2, 0.05, 0.004), m, [-0.48, 0.6, 0]),
    mesh(box(0.04, 1.2, 0.05, 0.004), m, [0.48, 0.6, 0]),
  );
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 7; j++) {
      const x = -0.4 + i * 0.16 + (j % 2) * 0.08;
      const y = 0.14 + j * 0.15;
      const d = mesh(slab(0.07, 0.07, 0.03), m, [Math.min(0.42, x), y, 0]);
      d.rotation.z = Math.PI / 4;
      g.add(d);
    }
  }
  return g;
}

function gateway() {
  const s = new THREE.Shape();
  s.moveTo(-0.6, 0);
  s.lineTo(-0.6, 1.2);
  s.lineTo(0.6, 1.2);
  s.lineTo(0.6, 0);
  s.lineTo(0.35, 0);
  s.lineTo(0.35, 0.7);
  s.absarc(0, 0.7, 0.35, 0, Math.PI, false);
  s.lineTo(-0.35, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.3,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const wall = mesh(
    geo,
    mat(N.sand, 0, 0.85, { tex: 'speckle' }),
    [0, 0, -0.15],
  );
  const trim = mesh(
    box(1.3, 0.05, 0.36, 0.005),
    mat(P.mark, 0.5, 0.4),
    [0, 1.225, 0],
  );
  return group(wall, trim);
}

function windTower() {
  const g = group();
  const sand = mat(N.sand, 0, 0.9, { tex: 'speckle' });
  g.add(mesh(box(0.7, 1.4, 0.7, 0.01), sand, [0, 0.7, 0]));
  g.add(mesh(box(0.8, 0.12, 0.8, 0.01), sand, [0, 1.46, 0]));
  [
    [0.26, 0],
    [-0.26, 0],
  ].forEach(([x]) =>
    g.add(mesh(box(0.14, 0.5, 0.74, 0.01), mat(N.wood, 0, 0.8), [x, 1.12, 0])),
  );
  [
    [0, 0.26],
    [0, -0.26],
  ].forEach(([, z]) =>
    g.add(mesh(box(0.74, 0.5, 0.14, 0.01), mat(N.wood, 0, 0.8), [0, 1.12, z])),
  );
  g.add(mesh(cyl(0.001, 0.4, 0.3, 4), sand, [0, 1.67, 0], [0, Math.PI / 4, 0]));
  return g;
}

function dome() {
  const g = group();
  const wall = mat(P.paper, 0, 0.7);
  g.add(mesh(cyl(0.5, 0.52, 0.5, 8), wall, [0, 0.25, 0]));
  const dm = mesh(
    new THREE.SphereGeometry(0.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(N.sea, 0.3, 0.4),
    [0, 0.5, 0],
  );
  dm.scale.y = 0.9;
  g.add(dm, mesh(cyl(0.01, 0.01, 0.2, 10), mat(P.mark, 1, 0.3), [0, 1.05, 0]));
  return g;
}

function skylinePiece() {
  const g = group();
  [
    [0.22, 0.9, -0.2],
    [0.18, 1.4, 0.05],
    [0.16, 0.6, 0.28],
  ].forEach(([w, h, x], i) => {
    g.add(
      mesh(slab(w, h, w), mat([P.ink2, P.text2, P.ink][i], 0.4, 0.35), [
        x,
        h / 2,
        0,
      ]),
    );
    for (let k = 0; k < Math.floor(h / 0.12); k++)
      g.add(
        mesh(
          slab(w * 0.7, 0.02, 0.002),
          mat(P.mark, 0, 0.3, { emit: P.mark, emitK: 1.1 }),
          [x, 0.1 + k * 0.12, w / 2 + 0.001],
        ),
      );
  });
  return g;
}

function watchRound() {
  const body = mat(P.ink2, 1, 0.3, { tex: 'brushed' });
  const face = mesh(cyl(0.021, 0.021, 0.011, 48), metal(P.mark),
    [0, 0.07, 0], [Math.PI / 2, 0, 0]);
  const glass = mesh(cyl(0.0185, 0.0185, 0.0015, 48), mat(P.ink, 0, 0.1),
    [0, 0.07, 0.0058], [Math.PI / 2, 0, 0]);
  const hands = mesh(slab(0.0016, 0.012, 0.0004), glow(P.onInk2, 0.8),
    [0, 0.074, 0.0067]);
  const crown = mesh(cyl(0.0035, 0.0035, 0.004, 16), metal(P.mark),
    [0.022, 0.07, 0], [0, 0, Math.PI / 2]);
  const strap = (y) => mesh(box(0.019, 0.04, 0.003, 0.001, 1), body,
    [0, y, -0.0045]);
  const base = mesh(cyl(0.04, 0.045, 0.01, 40), mat(P.paper, 0, 0.5),
    [0, 0.005, 0]);
  return group(base, strap(0.1), strap(0.04), face, glass, hands, crown);
}

function monitor() {
  const w = 0.5, h = 0.29;
  const panel = mesh(box(w, h, 0.012, 0.004, 2), metal(P.ink2), [0, 0.26, 0]);
  const scr = uiScreen(w * 0.96, h * 0.94);
  scr.position.set(0, 0.26, 0.0068);
  const neck = mesh(box(0.04, 0.12, 0.012, 0.002, 1), metal(),
    [0, 0.07, -0.01]);
  const foot = mesh(box(0.2, 0.008, 0.14, 0.004, 2), metal(), [0, 0.004, 0]);
  return group(foot, neck, panel, scr);
}

function posTerminal() {
  const shell = mat(P.ink2, 0.3, 0.45);
  const base = mesh(box(0.08, 0.05, 0.16, 0.008, 3), shell, [0, 0.025, 0]);
  const scr = uiScreen(0.066, 0.05);
  scr.rotation.x = -0.8;
  scr.position.set(0, 0.075, -0.05);
  const keys = [0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => mesh(
    box(0.016, 0.003, 0.016, 0.001, 1), mat(P.onInk2, 0, 0.5),
    [(c - 1) * 0.021, 0.0515, 0.03 + r * 0.02 - 0.03])));
  const slot = mesh(slab(0.07, 0.002, 0.006), mat(P.ink), [0, 0.0505, 0.07]);
  return group(base, scr, ...keys, slot);
}

function headphones() {
  const band = mesh(tube([[-0.08, 0.1, 0], [-0.07, 0.19, 0], [0, 0.225, 0],
    [0.07, 0.19, 0], [0.08, 0.1, 0]], 0.006, 48), metal(P.ink2));
  const cup = (x) => group(
    mesh(cyl(0.045, 0.045, 0.03, 40), metal(P.ink2), [x, 0.1, 0],
      [0, 0, Math.PI / 2]),
    mesh(torus(0.04, 0.012, 32, 16), mat(P.ink, 0, 0.8, { tex: 'weave' }),
      [x * 0.93, 0.1, 0], [0, Math.PI / 2, 0]),
    mesh(cyl(0.012, 0.012, 0.004, 24), metal(P.mark),
      [x * 1.1, 0.1, 0], [0, 0, Math.PI / 2]));
  const stand = mesh(cyl(0.035, 0.05, 0.012, 40), mat(P.paper, 0, 0.5),
    [0, 0.006, 0]);
  const post = mesh(cyl(0.006, 0.006, 0.21, 16), metal(), [0, 0.117, 0]);
  return group(stand, post, band, cup(-0.092), cup(0.092));
}

function camera() {
  const body = mesh(box(0.13, 0.08, 0.05, 0.008, 3), metal(P.ink2),
    [0, 0.052, 0]);
  const grip = mesh(box(0.03, 0.085, 0.045, 0.01, 3),
    mat(P.ink, 0, 0.8, { tex: 'grain' }), [0.045, 0.052, 0.005]);
  const hump = mesh(box(0.05, 0.02, 0.04, 0.005, 2), metal(P.ink2),
    [-0.01, 0.102, 0]);
  const ring = (r, d, z) => mesh(cyl(r, r, d, 48), metal(P.ink2),
    [0, 0.052, z], [Math.PI / 2, 0, 0]);
  const lens = group(ring(0.036, 0.02, 0.035), ring(0.032, 0.03, 0.055),
    mesh(cyl(0.026, 0.026, 0.002, 48), mat(P.ink, 0.2, 0.05),
      [0, 0.052, 0.071], [Math.PI / 2, 0, 0]));
  const dial = mesh(cyl(0.01, 0.01, 0.006, 24), metal(P.mark),
    [0.03, 0.097, 0.0]);
  const base = mesh(cyl(0.07, 0.075, 0.012, 40), mat(P.paper, 0, 0.5),
    [0, 0.006, 0]);
  return group(base, body, grip, hump, lens, dial);
}

export const MODELS_DEVICES = [
  asItem('phone-stand', 'Phone on stand', 'device', ['phone', 'app'], phone),
  asItem('laptop-open', 'Open laptop', 'device', ['laptop', 'saas'], laptop),
  asItem(
    'tablet-stand',
    'Tablet on stand',
    'device',
    ['tablet', 'app'],
    tablet,
  ),
  asItem(
    'earbuds-case',
    'Earbuds with charging case',
    'device',
    ['audio', 'retail'],
    earbuds,
  ),
  asItem(
    'smart-speaker',
    'Smart speaker',
    'device',
    ['audio', 'home'],
    speaker,
  ),
  asItem(
    'mashrabiya-panel',
    'Lattice screen panel (mashrabiya)',
    'architecture',
    ['screen', 'heritage'],
    mashrabiya,
  ),
  asItem(
    'arch-gateway',
    'Arched gateway wall',
    'architecture',
    ['arch', 'entrance'],
    gateway,
  ),
  asItem(
    'wind-tower',
    'Wind tower (barjeel)',
    'architecture',
    ['heritage', 'tower'],
    windTower,
  ),
  asItem(
    'dome-pavilion',
    'Dome pavilion',
    'architecture',
    ['dome', 'pavilion'],
    dome,
  ),
  asItem(
    'tower-trio',
    'Three lit towers',
    'architecture',
    ['city', 'night'],
    skylinePiece,
  ),
  asItem('smartwatch-round', 'Round smartwatch on stand', 'device',
    ['watch', 'wearable'], watchRound),
  asItem('desktop-monitor', 'Desktop monitor with a lit dashboard', 'device',
    ['monitor', 'saas'], monitor),
  asItem('pos-terminal', 'Card payment terminal', 'device',
    ['payment', 'retail'], posTerminal),
  asItem('headphones-stand', 'Over-ear headphones on a stand', 'device',
    ['audio', 'retail'], headphones),
  asItem('mirrorless-camera', 'Mirrorless camera on a base', 'device',
    ['camera', 'creator'], camera),
];
