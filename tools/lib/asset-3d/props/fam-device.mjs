// Machines and devices: boxes with a face, knobs, a screen or a grille.
import {
  PAL, bar, brass, clamp, colourOf, dim, glass, glow, group, look, pick,
  pillar, rubber, slabAt, sph, torus, wm, cyl, box, mat, lathe,
} from './kit.mjs';

const R = Math.PI / 2;
const dial = (x, y, z, rad, g) => {
  g.add(wm(cyl(rad, rad, 0.015, 18).rotateX(R), rubber('#1c1c1e'),
    [x, y, z + 0.01]));
  g.add(wm(cyl(rad * 0.15, rad * 0.15, 0.004, 6).rotateX(R), brass(),
    [x, y + rad * 0.5, z + 0.02]));
};

/** Television, radio, microwave, cassette player: a shell with a face
 * made of a screen, a grille and dials (`face` picks which). */
export function appliance(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.1, 1.2), dim(s, 'd', 0.03, 0.8),
    dim(s, 'h', 0.08, 0.7)];
  const shell = look(s.wood ? 'wood' : s.metal ? 'steel' : 'plastic',
    s.colour ?? colourOf(r, s.wood ? 'wood' : s.metal ? 'metal' : 'plastic'));
  const g = group();
  const foot = Math.min(0.03, h * 0.05);
  g.add(slabAt(w, h - foot, d, shell, [0, foot, 0], 0.015, 2));
  const fz = d / 2 + 0.002;
  if (s.face === 'screen') {
    g.add(slabAt(w * 0.72, (h - foot) * 0.72, 0.012,
      mat('#1a2630', 0.1, 0.08, { emit: '#274055', emitK: 0.6 }),
      [-w * 0.08, foot + (h - foot) * 0.14, fz], 0.006));
    dial(w * 0.36, foot + h * 0.62, fz, 0.025, g);
    dial(w * 0.36, foot + h * 0.4, fz, 0.025, g);
  } else if (s.face === 'door') {
    g.add(slabAt(w * 0.65, (h - foot) * 0.78, 0.012,
      glass('#1d2428', 0.8), [-w * 0.12, foot + (h - foot) * 0.11, fz]));
    g.add(slabAt(w * 0.2, (h - foot) * 0.78, 0.012, rubber('#26282b'),
      [w * 0.33, foot + (h - foot) * 0.11, fz]));
    dial(w * 0.33, foot + h * 0.3, fz, 0.025, g);
  } else {
    const n = Math.max(1, Math.round(w / 0.07));
    for (let i = 0; i < n; i++) {
      g.add(slabAt(w * 0.4 / n, h * 0.45, 0.01, rubber('#202022'),
        [-w * 0.22 + (i / n) * w * 0.38, foot + h * 0.3, fz], 0.002));
    }
    dial(w * 0.3, foot + h * 0.55, fz, Math.min(0.04, h * 0.14), g);
    dial(w * 0.3, foot + h * 0.2, fz, Math.min(0.03, h * 0.1), g);
  }
  if (s.antenna) {
    g.add(bar([w * 0.3, h, 0], [w * 0.38, h + 0.3, 0], 0.004,
      look('steel', '#aaa'), 6));
  }
  return g;
}

/** Engine-like machine on a frame: generator, compressor, heater. */
export function machine(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.3, 1.8), dim(s, 'd', 0.3, 1.8),
    dim(s, 'h', 0.3, 2.4)];
  const body = look('paint', colourOf(r, 'paint'), { metal: 0.4 });
  const steel = look('steel', '#6c7278');
  const g = group();
  g.add(slabAt(w, 0.04, d, steel, [0, 0.12, 0]));
  for (const sx of [-1, 1]) {
    g.add(slabAt(0.03, h * 0.9, d, steel, [sx * (w / 2 - 0.015), 0, 0]));
    g.add(wm(cyl(0.07, 0.07, 0.05, 16).rotateZ(R), rubber('#111'),
      [sx * (w / 2 + 0.01), 0.07, d * 0.3]));
  }
  g.add(slabAt(w * 0.6, h * 0.45, d * 0.8, body, [-w * 0.08, 0.16, 0], 0.02));
  g.add(wm(cyl(Math.min(d, w) * 0.2, Math.min(d, w) * 0.2, w * 0.7, 24)
    .rotateZ(R), body, [0, h * 0.7, 0]));
  g.add(slabAt(w * 0.2, h * 0.3, 0.04, rubber('#1d1d20'),
    [w * 0.32, 0.16, d / 2 - 0.02], 0.01));
  g.add(pillar(0.025, 0.1, brass(), [-w * 0.3, h * 0.78, 0], 10));
  return g;
}

/** Camera: security and video cameras with a lens and a mount. */
export function camera(s, r) {
  const L = Math.max(s.w, s.d, s.h);
  const g = group();
  const body = look('plastic', s.colour ?? '#d8d8d2', { rough: 0.5 });
  const dark = rubber('#16181a');
  const bl = L * 0.55;
  g.add(wm(cyl(bl * 0.2, bl * 0.2, bl, 24).rotateX(R), body,
    [0, L * 0.35, 0]));
  g.add(wm(cyl(bl * 0.17, bl * 0.17, 0.03, 24).rotateX(R),
    glass('#202830', 0.9), [0, L * 0.35, bl / 2 + 0.01]));
  g.add(wm(cyl(bl * 0.26, bl * 0.26, 0.02, 24).rotateX(R), dark,
    [0, L * 0.35, bl / 2 - 0.02]));
  g.add(bar([0, L * 0.5, -bl * 0.2], [0, L * 0.85, -bl * 0.55], 0.012,
    look('steel', '#8c9298'), 8));
  g.add(slabAt(L * 0.1, L * 0.14, 0.02, look('steel', '#8c9298'),
    [0, L * 0.85, -bl * 0.56]));
  return g;
}

/** Scientific or old instruments: base, arm, tube or dial case. */
export function instrument(s, r) {
  const h = dim(s, 'h', 0.1, 0.6);
  const g = group();
  const m = brass();
  const base = look('steel', '#2c3036');
  g.add(wm(cyl(h * 0.28, h * 0.34, h * 0.07, 28), base, [0, h * 0.035, 0]));
  g.add(pillar(h * 0.035, h * 0.6, m, [0, h * 0.07, -h * 0.08], 14));
  g.add(wm(cyl(h * 0.06, h * 0.045, h * 0.7, 18),
    m, [0, h * 0.5, h * 0.06], [-0.45, 0, 0]));
  g.add(wm(cyl(h * 0.085, h * 0.085, h * 0.05, 18), glass('#c8dce2', 0.5),
    [0, h * 0.2, h * 0.18], [0.3, 0, 0]));
  g.add(wm(torus(h * 0.18, h * 0.015, 20, 8).rotateX(R), m,
    [0, h * 0.1, h * 0.05]));
  return g;
}

/** Cart or trolley: a deck, handle and wheels (tool cart, welding). */
export function cart(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.4, 1.5), dim(s, 'd', 0.3, 1),
    dim(s, 'h', 0.5, 1.7)];
  const body = look('paint', colourOf(r, 'paint'), { metal: 0.4 });
  const steel = look('steel', '#6a6f75');
  const g = group();
  const wr = 0.075;
  g.add(slabAt(w, 0.04, d, body, [0, wr * 2, 0], 0.008));
  g.add(slabAt(w, 0.03, d, body, [0, wr * 2 + h * 0.3, 0]));
  g.add(slabAt(w * 0.9, h * 0.28, d * 0.9, body, [0, wr * 2 + 0.04, 0], 0.01));
  for (const sx of [-1, 1]) {
    g.add(bar([sx * w * 0.45, wr * 2, -d * 0.45],
      [sx * w * 0.45, h, -d * 0.5], 0.014, steel, 8));
    for (const sz of [-1, 1]) {
      g.add(wm(cyl(wr, wr, 0.04, 20).rotateZ(R), rubber('#18181a'),
        [sx * (w / 2 - 0.05), wr, sz * (d / 2 - 0.1)]));
    }
  }
  g.add(bar([-w * 0.45, h, -d * 0.5], [w * 0.45, h, -d * 0.5], 0.016,
    steel, 8));
  return g;
}

/** Wheelchair: seat, back, big wheels, small castors, push handles. */
export function wheelchair(s, r) {
  const g = group();
  const frame = look('steel', '#6f757b');
  const seat = look('fabric', '#2c3139');
  const [w, d, h] = [dim(s, 'w', 0.5, 0.8), dim(s, 'd', 0.8, 1.2),
    dim(s, 'h', 0.8, 1.2)];
  g.add(slabAt(w * 0.7, 0.05, d * 0.45, seat, [0, 0.48, 0.05], 0.015));
  g.add(slabAt(w * 0.7, h * 0.45, 0.04, seat, [0, 0.5, -d * 0.2], 0.015));
  for (const sx of [-1, 1]) {
    g.add(wm(torus(0.3, 0.012, 32, 8).rotateY(R), rubber('#18181a'),
      [sx * w * 0.46, 0.31, -d * 0.12]));
    g.add(wm(torus(0.26, 0.007, 28, 6).rotateY(R), frame,
      [sx * (w * 0.46 + 0.03), 0.31, -d * 0.12]));
    g.add(bar([sx * w * 0.36, 0.48, d * 0.2], [sx * w * 0.36, 0.48,
      -d * 0.22], 0.012, frame, 8));
    g.add(bar([sx * w * 0.36, 0.5, -d * 0.22], [sx * w * 0.36, h * 0.98,
      -d * 0.3], 0.012, frame, 8));
    g.add(bar([sx * w * 0.36, 0.48, d * 0.2], [sx * w * 0.3, 0.09, d * 0.3],
      0.012, frame, 8));
    g.add(wm(cyl(0.05, 0.05, 0.03, 14).rotateZ(R), rubber('#18181a'),
      [sx * w * 0.3, 0.05, d * 0.32]));
  }
  return g;
}
