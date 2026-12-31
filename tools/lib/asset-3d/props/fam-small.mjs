// More small props, each a few parts: tapes, kettles, signs, bags.
import * as THREE from 'three';
import {
  bar, brass, clamp, colourOf, glass, glow, group, lathe, look, lump, mat,
  pillar, plate, rubber, slabAt, sph, torus, tube, wm, cyl, box, roundRect,
} from './kit.mjs';

const R = Math.PI / 2;
const steel = (c = '#9aa0a6') => look('steel', c);

/** Tape roll or measuring tape: a ring of tape on a hub. */
export function roll(s, r) {
  const rad = clamp(Math.min(s.w, s.d) / 2, 0.015, 0.1);
  const g = group();
  const c = s.colour ?? '#d8d0b8';
  g.add(wm(cyl(rad, rad, s.h, 32), mat(c, 0, 0.6), [0, s.h / 2, 0]));
  g.add(wm(cyl(rad * 0.55, rad * 0.55, s.h * 1.02, 24),
    mat('#3a3a3e', 0, 0.8), [0, s.h / 2, 0]));
  if (s.case) {
    g.add(slabAt(rad * 2.2, s.h, rad * 2.2, look('plastic', '#d4a82a'),
      [0, 0, 0], 0.02, 2));
    g.add(slabAt(rad * 0.4, 0.01, rad * 2.8, steel('#cfcfd0'),
      [rad * 1.2, s.h * 0.2, 0]));
  }
  return g;
}

/** Megaphone: a flared horn, a body with a handle and a trigger. */
export function megaphone(s, r) {
  const g = group();
  const m = look('plastic', '#e8e4dc');
  const L = Math.max(s.w, s.d);
  g.add(wm(cyl(s.h * 0.45, s.h * 0.16, L * 0.65, 28).rotateZ(R), m,
    [L * 0.28, s.h * 0.55, 0]));
  g.add(wm(cyl(s.h * 0.16, s.h * 0.2, L * 0.3, 20).rotateZ(R),
    look('plastic', '#d34a2a'), [-L * 0.2, s.h * 0.55, 0]));
  g.add(slabAt(0.04, s.h * 0.4, 0.05, m, [-L * 0.1, 0.1, 0], 0.01));
  g.add(wm(torus(s.h * 0.45, 0.01, 28, 6).rotateY(R), steel(),
    [L * 0.6, s.h * 0.55, 0]));
  return g;
}

/** Gas mask: a face piece, round lenses, a canister and a strap. */
export function mask(s, r) {
  const g = group();
  const rub = rubber('#2e3330');
  g.add(wm(lump(1, 3, { scale: [0.09, 0.12, 0.08], rough: 0.05 }), rub,
    [0, s.h * 0.62, 0]));
  for (const sx of [-1, 1]) {
    g.add(wm(cyl(0.025, 0.025, 0.012, 20).rotateX(R), glass('#9ab8c0', 0.6),
      [sx * 0.04, s.h * 0.68, 0.075]));
  }
  g.add(wm(cyl(0.045, 0.045, 0.1, 20).rotateX(R), look('paint', '#556b4a'),
    [0.05, s.h * 0.52, 0.09]));
  g.add(wm(torus(0.1, 0.006, 24, 6), rub, [0, s.h * 0.62, -0.02]));
  g.add(pillar(0.05, s.h * 0.3, rubber('#222'), [0, 0, -0.04], 10));
  return g;
}

/** Mousetrap, lighter, stapler: a base with a hinged arm. */
export function snap(s, r) {
  const g = group();
  const base = look('wood', '#b08a58');
  const m = steel('#b8bcc0');
  g.add(slabAt(s.w, s.h * 0.4, s.d, s.kind === 'stapler' ? look('paint',
    '#2b2e33') : base, [0, 0, 0], 0.003));
  g.add(wm(torus(s.d * 0.3, 0.002, 20, 5), m,
    [0, s.h * 0.55, -s.d * 0.1], [0, 0, 0]));
  g.add(bar([-s.w * 0.4, s.h * 0.5, -s.d * 0.3], [s.w * 0.4, s.h * 0.5,
    -s.d * 0.3], 0.002, m, 4));
  g.add(bar([0, s.h * 0.4, -s.d * 0.3], [0, s.h, s.d * 0.3], 0.003, m, 5));
  if (s.kind === 'stapler') {
    g.add(slabAt(s.w * 0.9, s.h * 0.3, s.d * 0.7, brass(),
      [0, s.h * 0.4, 0], 0.004));
  }
  return g;
}

/** Kettle or watering can: a body, a spout and a handle. */
export function kettle(s, r) {
  const g = group();
  const m = look(s.paint ? 'paint' : 'steel', s.colour ?? '#b8bcc0',
    s.paint ? { metal: 0.5 } : {});
  const h = s.h;
  const rad = Math.min(s.w, s.d) * 0.4;
  g.add(wm(lathe([[rad * 0.7, 0], [rad, h * 0.1], [rad, h * 0.5],
    [rad * 0.55, h * 0.72], [rad * 0.2, h * 0.76]], 32), m, [0, 0, 0]));
  g.add(wm(sph(rad * 0.16, 12), s.paint ? m : brass(), [0, h * 0.8, 0]));
  const long = s.paint ? s.w * 0.6 : s.w * 0.45;
  g.add(bar([rad * 0.7, h * 0.25, 0], [rad * 0.7 + long, h * 0.7, 0],
    rad * 0.1, m, 12));
  g.add(wm(torus(h * 0.28, 0.012, 24, 8, Math.PI),
    s.paint ? m : look('wood', '#3a2418'), [-rad * 0.95, h * 0.5, 0],
  [0, 0, R * 2]));
  return g;
}

/** Planter box and seed tray: a trough with soil and a few stems. */
export function planter(s, r) {
  const g = group();
  const wood = look(s.plastic ? 'plastic' : 'wood',
    s.plastic ? '#4a5a4a' : colourOf(r, 'wood'));
  const t = 0.02;
  g.add(slabAt(s.w, s.h, t, wood, [0, 0, -s.d / 2 + t / 2], 0.003));
  g.add(slabAt(s.w, s.h, t, wood, [0, 0, s.d / 2 - t / 2], 0.003));
  g.add(slabAt(t, s.h, s.d, wood, [-s.w / 2 + t / 2, 0, 0], 0.003));
  g.add(slabAt(t, s.h, s.d, wood, [s.w / 2 - t / 2, 0, 0], 0.003));
  g.add(slabAt(s.w - t * 2, s.h * 0.85, s.d - t * 2, mat('#3a2a20', 0, 1),
    [0, 0.01, 0], 0.003));
  const n = Math.max(2, Math.round(s.w / 0.18));
  const leaf = mat('#5e8a44', 0, 0.8, { double: true });
  for (let i = 0; i < n; i++) {
    g.add(wm(lump(1, 40 + i, { scale: [0.07, 0.06, 0.07], rough: 0.5,
      detail: 2 }), leaf, [-s.w / 2 + (s.w * (i + 0.5)) / n, s.h + 0.04,
      (i % 2 ? 1 : -1) * s.d * 0.12]));
  }
  return g;
}

/** Bag: a squashed sack with a knotted neck. */
export function bag(s, r) {
  const g = group();
  const m = mat('#1c1f22', 0.1, 0.25);
  g.add(wm(lump(1, 8, { scale: [s.w / 2, s.h * 0.42, s.d / 2], rough: 0.18,
    detail: 3, flat: true }), m, [0, s.h * 0.4, 0]));
  g.add(wm(new THREE.ConeGeometry(s.w * 0.12, s.h * 0.25, 10), m,
    [0, s.h * 0.88, 0]));
  return g;
}

/** Wet floor sign: two hinged panels forming an A. */
export function sign(s, r) {
  const g = group();
  const m = look('plastic', '#e8c21a');
  for (const k of [-1, 1]) {
    g.add(wm(box(s.w, s.h, 0.012, 0.004, 1), m,
      [0, s.h / 2, k * s.d * 0.18], [k * -0.22, 0, 0]));
    g.add(wm(box(s.w * 0.6, s.h * 0.3, 0.004, 0.001, 1),
      mat('#1b1b1d', 0, 0.6), [0, s.h * 0.62, k * (s.d * 0.18 + 0.03)
        - k * s.h * 0.62 * 0.22 * 0.0], [k * -0.22, 0, 0]));
  }
  return g;
}

/** Candlestick: a turned stem with a drip pan and a candle. */
export function candlestick(s, r) {
  const g = group();
  const m = look('wood', '#7a5a3c');
  g.add(wm(lathe([[s.w * 0.5, 0], [s.w * 0.45, 0.01], [s.w * 0.12, s.h * 0.2],
    [s.w * 0.2, s.h * 0.35], [s.w * 0.1, s.h * 0.5], [s.w * 0.4, s.h * 0.58],
    [s.w * 0.35, s.h * 0.6]], 24), m, [0, 0, 0]));
  g.add(wm(cyl(0.012, 0.012, s.h * 0.35, 12), mat('#efe6cf', 0, 0.6),
    [0, s.h * 0.6 + s.h * 0.17, 0]));
  g.add(wm(sph(0.008, 8), glow('#ffb347'), [0, s.h * 0.97, 0]));
  return g;
}

/** Flat wooden things: a cutting board, a spoon, a tray. */
export function utensil(s, r) {
  const g = group();
  const m = look('wood', colourOf(r, 'wood'));
  if (s.kind === 'spoon') {
    const L = Math.max(s.w, s.d);
    g.add(wm(lump(1, 1, { scale: [L * 0.16, 0.01, L * 0.18], rough: 0.02 }),
      m, [0, 0.012, L * 0.3]));
    g.add(wm(cyl(0.008, 0.012, L * 0.65, 10).rotateX(R), m,
      [0, 0.01, -L * 0.15]));
    return g;
  }
  const L = Math.max(s.w, s.d);
  const W = Math.min(s.w, s.d);
  g.add(slabAt(L, s.h, W, m, [0, 0, 0], 0.01, 2));
  g.add(wm(cyl(0.015, 0.015, s.h * 1.2, 12), mat('#2a1c12', 0, 0.8),
    [L * 0.42, s.h / 2, 0]));
  return g;
}

/** Sidearm or grenade: a pressed plate body or a ribbed stick. */
export function weapon(s, r) {
  const g = group();
  const m = steel('#3b3f44');
  const wood = look('wood', '#6f4a2c');
  if (s.kind === 'grenade') {
    g.add(pillar(0.012, s.h * 0.55, wood, [0, 0, 0], 10));
    g.add(wm(cyl(0.032, 0.032, s.h * 0.28, 16), m, [0, s.h * 0.68, 0]));
    g.add(wm(cyl(0.012, 0.012, 0.012, 10), steel(), [0, s.h * 0.84, 0]));
    return g;
  }
  const L = Math.max(s.w, s.d);
  g.add(wm(plate([[0, 0], [L * 0.5, 0], [L * 0.5, 0.034], [L * 0.04, 0.034],
    [0, 0.02]], 0.02, 0.002), m, [L * 0.2, 0.09, 0]));
  g.add(wm(plate([[0, 0], [0.04, 0], [0.025, -0.1], [-0.03, -0.1]], 0.026,
    0.002), wood, [L * 0.28, 0.12, 0]));
  g.add(wm(cyl(0.007, 0.007, L * 0.35, 10).rotateZ(R), m,
    [L * 0.65, 0.108, 0]));
  return g;
}

/** Hand drill: a crank, a gear drum, a chuck and a bit. */
export function drill(s, r) {
  const g = group();
  const wood = look('wood', '#7a5a3c');
  const iron = steel('#555b61');
  g.add(wm(cyl(0.03, 0.03, s.h * 0.55, 14), wood, [0, s.h * 0.3, 0]));
  g.add(wm(cyl(0.045, 0.045, 0.02, 20).rotateX(R), iron,
    [0, s.h * 0.55, 0.04]));
  g.add(bar([0, s.h * 0.55, 0.04], [0.07, s.h * 0.55, 0.12], 0.006, iron, 6));
  g.add(wm(sph(0.016, 10), wood, [0.07, s.h * 0.55, 0.13]));
  g.add(wm(cyl(0.012, 0.004, s.h * 0.45, 8), iron, [0, s.h * 0.1, 0]));
  g.add(wm(sph(0.028, 12), wood, [0, s.h * 0.97, 0]));
  return g;
}

/** Projector screen: a tripod, a mast and a white cloth in a case. */
export function screen(s, r) {
  const g = group();
  const m = steel('#3b3f44');
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    g.add(bar([0, 0.9, 0], [Math.cos(a) * s.w * 0.4, 0, Math.sin(a) * s.w
      * 0.4], 0.012, m, 6));
  }
  g.add(pillar(0.015, s.h * 0.9, m, [0, 0.9, 0], 8));
  g.add(wm(cyl(0.035, 0.035, s.w, 14).rotateZ(R), m, [0, s.h * 0.97, 0]));
  g.add(slabAt(s.w * 0.96, s.h * 0.62, 0.004, mat('#f4f2ec', 0, 0.9),
    [0, s.h * 0.33, 0.03], 0.001));
  return g;
}

/** Tyre pump and similar: a barrel, a handle bar and a base. */
export function pump(s, r) {
  const g = group();
  const m = look('paint', '#2e5f9a', { metal: 0.5 });
  g.add(slabAt(s.w * 0.9, 0.02, s.d * 2, steel('#222'), [0, 0, 0], 0.004));
  g.add(pillar(s.w * 0.22, s.h * 0.7, m, [0, 0.02, 0], 20));
  g.add(pillar(0.008, s.h * 0.3, steel(), [0, s.h * 0.72, 0], 8));
  g.add(wm(cyl(0.012, 0.012, s.w * 0.9, 10).rotateZ(R), rubber('#222'),
    [0, s.h * 0.98, 0]));
  g.add(wm(cyl(0.003, 0.003, 0.4, 6), mat('#a82a1a', 0, 0.5),
    [s.w * 0.3, s.h * 0.3, s.d * 0.2]));
  return g;
}

/** A pull-chain lamp socket: a ceramic cap, shell and chain. */
export function socket(s, r) {
  const g = group();
  const c = mat('#e8e0cc', 0, 0.3);
  g.add(wm(lathe([[0.025, 0], [0.04, 0.02], [0.045, 0.07], [0.03, 0.12],
    [0.02, 0.14]], 24), c, [0, s.h * 0.2, 0]));
  g.add(wm(cyl(0.03, 0.03, 0.05, 18), brass(), [0, s.h * 0.17, 0]));
  g.add(wm(sph(0.012, 8), brass(), [0.03, s.h * 0.1, 0]));
  g.add(bar([0.03, s.h * 0.1, 0], [0.03, 0.01, 0], 0.002, brass(), 4));
  return g;
}

/** A power cell: a yellow cylinder with a glowing window and handles. */
export function cell(s, r) {
  const g = group();
  const rad = Math.min(s.w, s.d) * 0.32;
  g.add(pillar(rad, s.h * 0.7, look('paint', '#d9b82a', { metal: 0.4 }),
    [0, s.h * 0.1, 0], 28));
  g.add(pillar(rad * 1.05, s.h * 0.1, steel('#5a5f66'), [0, 0, 0], 28));
  g.add(pillar(rad * 1.05, s.h * 0.1, steel('#5a5f66'), [0, s.h * 0.8, 0],
    28));
  g.add(wm(cyl(rad * 0.4, rad * 0.4, 0.01, 18).rotateX(R),
    glow('#8fe8ff'), [0, s.h * 0.45, rad * 1.0]));
  for (const sx of [-1, 1]) {
    g.add(slabAt(0.03, s.h * 0.3, 0.06, steel('#44484d'),
      [sx * (rad + 0.02), s.h * 0.3, 0], 0.005));
  }
  return g;
}

/** Metal detector: a long shaft, a flat search coil and a grip. */
export function detector(s, r) {
  const g = group();
  const L = Math.max(s.w, s.d, s.h);
  const m = look('plastic', '#2d3238');
  g.add(wm(cyl(0.012, 0.012, L * 0.85, 10).rotateZ(R), m,
    [L * 0.45, 0.25, 0], [0, 0, -0.35]));
  g.add(wm(cyl(0.11, 0.11, 0.02, 28), m, [L * 0.78, 0.015, 0]));
  g.add(wm(torus(0.11, 0.008, 28, 6).rotateX(R), steel(), [L * 0.78, 0.02, 0]));
  g.add(slabAt(0.16, 0.05, 0.06, rubber('#1c1c1e'), [-L * 0.02, 0.5, 0],
    0.015));
  g.add(slabAt(0.1, 0.07, 0.05, look('plastic', '#d4a82a'),
    [L * 0.1, 0.4, 0], 0.01));
  return g;
}
