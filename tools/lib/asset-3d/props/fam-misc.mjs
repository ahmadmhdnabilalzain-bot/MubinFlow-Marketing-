// Small and special props: clocks, instruments, toys, food, boards.
import * as THREE from 'three';
import {
  PAL, bar, between, brass, clamp, colourOf, dim, glass, group, lathe, look,
  lump, mat, pick, pillar, plate, rubber, slabAt, sph, torus, tube, wm, cyl,
  box, roundRect, archGeo,
} from './kit.mjs';

const R = Math.PI / 2;
const ivory = () => mat('#ece6d4', 0, 0.5);
const dark = () => mat('#1c1c1e', 0, 0.6);

function dialFace(g, rad, y, facing = 'z') {
  const m = new THREE.Group();
  m.add(wm(cyl(rad, rad, 0.006, 40).rotateX(R), ivory(), [0, 0, 0.003]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    m.add(slabAtDot(Math.sin(a) * rad * 0.82, Math.cos(a) * rad * 0.82, rad));
  }
  m.add(wm(box(rad * 0.04, rad * 0.55, 0.004, 0.001, 1), dark(),
    [0, rad * 0.22, 0.009], [0, 0, -0.6]));
  m.add(wm(box(rad * 0.03, rad * 0.8, 0.004, 0.001, 1), dark(),
    [0, rad * 0.3, 0.011], [0, 0, 0.9]));
  m.position.y = y;
  g.add(m);
  return m;
}
const slabAtDot = (x, y, rad) => wm(box(rad * 0.04, rad * 0.1, 0.004, 0.001,
  1), dark(), [x, y, 0.008], [0, 0, 0]);

/** Clocks and watches: wall, mantel, grandfather, pocket. */
export function clock(s, r) {
  const g = group();
  const wood = look('wood', colourOf(r, 'wood'));
  const rad0 = clamp(Math.min(s.w, s.h) / 2, 0.03, 0.2);
  if (s.kind === 'grandfather') {
    const [w, d, h] = [clamp(s.w, 0.4, 0.8), clamp(s.d, 0.25, 0.5),
      clamp(s.h, 1.6, 2.4)];
    g.add(slabAt(w, h * 0.22, d, wood, [0, 0, 0], 0.02));
    g.add(slabAt(w * 0.75, h * 0.5, d * 0.85, wood, [0, h * 0.22, 0], 0.02));
    g.add(slabAt(w * 0.5, h * 0.4, 0.015, glass('#cfe0e4', 0.35),
      [0, h * 0.26, d * 0.43]));
    g.add(wm(cyl(0.05, 0.05, 0.02, 20).rotateX(R), brass(),
      [0, h * 0.3, d * 0.2]));
    g.add(slabAt(w, h * 0.2, d, wood, [0, h * 0.72, 0], 0.02));
    const f = dialFace(g, w * 0.3, h * 0.82);
    f.position.z = d / 2 + 0.005;
    g.add(wm(archGeo(w, d, h * 0.07), wood, [0, h * 0.92, 0]));
    return g;
  }
  if (s.kind === 'mantel') {
    const [w, d, h] = [s.w, s.d, s.h];
    g.add(slabAt(w, h * 0.12, d, wood, [0, 0, 0], 0.01));
    g.add(slabAt(w * 0.88, h * 0.65, d * 0.9, wood, [0, h * 0.12, 0], 0.02));
    g.add(wm(archGeo(w * 0.88, d * 0.9, h * 0.23), wood, [0, h * 0.77, 0]));
    const f = dialFace(g, Math.min(w, h) * 0.3, h * 0.55);
    f.position.z = d * 0.45 + 0.004;
    return g;
  }
  if (s.kind === 'pocket') {
    const rd = Math.min(s.w, s.h) / 2;
    g.add(wm(cyl(rd, rd, 0.014, 40).rotateX(R), brass(), [0, rd, 0]));
    g.add(wm(cyl(rd * 0.86, rd * 0.86, 0.002, 40).rotateX(R),
      glass('#e8f0f2', 0.5), [0, rd, 0.008]));
    const f = dialFace(g, rd * 0.8, rd);
    f.position.z = 0.005;
    g.add(wm(cyl(0.006, 0.006, 0.014, 10), brass(), [0, rd * 2 + 0.004, 0]));
    g.add(wm(torus(0.012, 0.003, 12, 6), brass(), [0, rd * 2 + 0.018, 0]));
    return g;
  }
  g.add(wm(cyl(rad0, rad0, 0.04, 44).rotateX(R), s.metal === false ? wood
    : look('steel', '#b8bcc0'), [0, rad0, 0]));
  g.add(wm(torus(rad0, 0.008, 44, 8), brass(), [0, rad0, 0.02]));
  const f = dialFace(g, rad0 * 0.9, rad0);
  f.position.z = 0.02;
  return g;
}

/** Compass, binoculars, magnifier, spectacles: round optical things. */
export function optical(s, r) {
  const g = group();
  const m = brass();
  const lens = glass('#d8eef4', 0.4);
  if (s.kind === 'binoculars') {
    for (const sx of [-1, 1]) {
      g.add(wm(cyl(s.w * 0.2, s.w * 0.2, s.d * 0.9, 22).rotateX(R),
        look('leather', '#2a2420'), [sx * s.w * 0.25, s.w * 0.22, 0]));
      g.add(wm(cyl(s.w * 0.17, s.w * 0.17, 0.01, 22).rotateX(R), lens,
        [sx * s.w * 0.25, s.w * 0.22, s.d * 0.45]));
    }
    g.add(wm(cyl(s.w * 0.06, s.w * 0.06, s.w * 0.4, 12).rotateZ(R), m,
      [0, s.w * 0.22, 0]));
    return g;
  }
  if (s.kind === 'spectacles') {
    const rr = s.w * 0.2;
    for (const sx of [-1, 1]) {
      g.add(wm(torus(rr, 0.004, 28, 6), m, [sx * s.w * 0.26, rr + 0.005, 0]));
      g.add(wm(cyl(rr, rr, 0.002, 28).rotateX(R), lens,
        [sx * s.w * 0.26, rr + 0.005, 0]));
      g.add(bar([sx * s.w * 0.46, rr + 0.005, 0], [sx * s.w * 0.48, rr,
        -s.d * 0.9], 0.003, m, 5));
    }
    g.add(wm(torus(0.012, 0.003, 12, 6), m, [0, rr + 0.01, 0]));
    return g;
  }
  if (s.kind === 'magnifier') {
    const rr = s.w * 0.4;
    g.add(wm(torus(rr, 0.008, 36, 8), m, [0, s.h - rr, 0]));
    g.add(wm(cyl(rr, rr, 0.004, 36).rotateX(R), lens, [0, s.h - rr, 0]));
    g.add(bar([0, s.h - rr * 2, 0], [0, 0.01, 0], 0.012,
      look('wood', '#4a3024'), 8));
    return g;
  }
  const rd = Math.min(s.w, s.d) / 2;
  g.add(wm(cyl(rd, rd, s.h * 0.5, 32), m, [0, s.h * 0.25, 0]));
  g.add(wm(cyl(rd * 0.86, rd * 0.86, 0.004, 32), mat('#f0e8d4', 0, 0.5),
    [0, s.h * 0.5 + 0.001, 0]));
  g.add(wm(cyl(rd * 0.86, rd * 0.86, 0.006, 32), lens,
    [0, s.h * 0.5 + 0.006, 0]));
  g.add(wm(box(rd * 0.08, 0.004, rd * 1.3, 0.001, 1), mat('#a82a2a', 0, 0.4),
    [0, s.h * 0.5 + 0.004, 0]));
  return g;
}

/** Toy duck and soft things: squashed spheres. */
export function toy(s, r) {
  const g = group();
  const y = mat('#f3c21a', 0, 0.35);
  g.add(wm(lump(1, 3, { scale: [s.w * 0.4, s.h * 0.3, s.d * 0.4],
    rough: 0.05, detail: 3 }), y, [0, s.h * 0.3, 0]));
  g.add(wm(sph(s.w * 0.22, 24), y, [0, s.h * 0.72, s.d * 0.15]));
  g.add(wm(lump(1, 4, { scale: [s.w * 0.15, s.h * 0.04, s.d * 0.12],
    rough: 0 }), mat('#e8741a', 0, 0.4), [0, s.h * 0.7, s.d * 0.34]));
  for (const sx of [-1, 1]) {
    g.add(wm(sph(s.w * 0.025, 8), dark(), [sx * s.w * 0.12, s.h * 0.78,
      s.d * 0.29]));
  }
  return g;
}

/** Boots: a pair, each a shaft, a foot and a sole. */
export function boots(s, r) {
  const g = group();
  const m = rubber('#2b3a2a');
  const sole = rubber('#111');
  for (const sx of [-1, 1]) {
    const L = Math.max(s.w, s.d) * 0.45;
    const b = new THREE.Group();
    b.add(wm(cyl(0.065, 0.075, s.h * 0.7, 20), m, [0, s.h * 0.5, 0]));
    b.add(wm(lump(1, 9, { scale: [0.07, 0.07, L * 0.6], rough: 0.05,
      detail: 3 }), m, [0, 0.07, L * 0.45]));
    b.add(slabAt(0.15, 0.03, L * 1.1, sole, [0, 0, L * 0.35], 0.01));
    b.position.set(sx * 0.1, 0, 0);
    g.add(b);
  }
  return g;
}

/** Food: onion, sweet potato, cake. */
export function food(s, r) {
  const g = group();
  if (s.kind === 'cake') {
    const rad = Math.min(s.w, s.d) / 2;
    g.add(wm(cyl(rad, rad, s.h * 0.55, 40), look('leather', '#5a3a2a',
      { rough: 0.9 }), [0, s.h * 0.275, 0]));
    g.add(wm(cyl(rad * 1.01, rad * 1.01, s.h * 0.08, 40),
      mat('#f0c8c8', 0, 0.5), [0, s.h * 0.59, 0]));
    g.add(wm(cyl(rad * 1.0, rad * 1.0, s.h * 0.3, 40),
      mat('#4a2a22', 0, 0.35), [0, s.h * 0.78, 0]));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.add(wm(sph(rad * 0.1, 12), mat('#c8283c', 0, 0.3),
        [Math.cos(a) * rad * 0.6, s.h * 0.97, Math.sin(a) * rad * 0.6]));
    }
    return g;
  }
  const col = s.kind === 'onion' ? '#d6a548' : '#a45a3c';
  const sc = s.kind === 'onion' ? [s.w / 2, s.h / 2, s.d / 2]
    : [s.w / 2, s.h / 2, s.d / 2];
  g.add(wm(lump(1, 21, { scale: sc, rough: s.kind === 'onion' ? 0.04 : 0.1,
    detail: 3 }), look('leather', col, { rough: 0.6 }), [0, sc[1], 0]));
  if (s.kind === 'onion') {
    g.add(wm(new THREE.ConeGeometry(s.w * 0.08, s.h * 0.2, 10),
      mat('#b88a3a', 0, 0.8), [0, s.h * 1.02, 0]));
  }
  return g;
}

/** Skulls and skeleton parts: spheres, cones and capsules in bone. */
export function bone(s, r) {
  const g = group();
  const m = mat('#e3dcc8', 0, 0.7);
  if (s.kind === 'skull') {
    g.add(wm(lump(1, 1, { scale: [s.w * 0.4, s.h * 0.38, s.d * 0.22],
      rough: 0.1 }), m, [0, s.h * 0.4, -s.d * 0.18]));
    g.add(wm(box(s.w * 0.28, s.h * 0.26, s.d * 0.4, 0.02, 1), m,
      [0, s.h * 0.3, s.d * 0.2]));
    for (let i = 0; i < 6; i++) {
      for (const sx of [-1, 1]) {
        g.add(wm(new THREE.ConeGeometry(0.004, 0.018, 5), m,
          [sx * s.w * 0.12, s.h * 0.17, s.d * (0.12 + i * 0.06)],
          [Math.PI, 0, 0]));
      }
    }
    g.add(slabAt(s.w * 0.26, s.h * 0.1, s.d * 0.38, m,
      [0, s.h * 0.04, s.d * 0.18], 0.01));
    return g;
  }
  // a standing human skeleton from capsules
  const h = s.h;
  g.add(wm(sph(h * 0.06, 16), m, [0, h * 0.93, 0]));
  g.add(wm(lump(1, 2, { scale: [h * 0.09, h * 0.14, h * 0.06],
    rough: 0.05 }), m, [0, h * 0.72, 0]));
  g.add(wm(lump(1, 3, { scale: [h * 0.1, h * 0.05, h * 0.06], rough: 0.05 }),
    m, [0, h * 0.52, 0]));
  g.add(pillar(0.012, h * 0.3, m, [0, h * 0.55, 0], 8));
  for (const sx of [-1, 1]) {
    g.add(bar([sx * h * 0.13, h * 0.8, 0], [sx * h * 0.22, h * 0.52, 0.01],
      0.012, m, 8));
    g.add(bar([sx * h * 0.22, h * 0.52, 0.01], [sx * h * 0.24, h * 0.32,
      0.03], 0.01, m, 8));
    g.add(bar([sx * h * 0.07, h * 0.5, 0], [sx * h * 0.09, h * 0.26, 0],
      0.016, m, 8));
    g.add(bar([sx * h * 0.09, h * 0.26, 0], [sx * h * 0.09, h * 0.03, 0],
      0.012, m, 8));
    g.add(slabAt(0.07, 0.03, 0.16, m, [sx * h * 0.09, 0, 0.04]));
  }
  for (let i = 0; i < 5; i++) {
    g.add(wm(torus(h * 0.07 - i * 0.004, 0.005, 20, 6).rotateX(R), m,
      [0, h * 0.76 - i * 0.022, 0]));
  }
  return g;
}

/** Creatures: a rat or a long sea reptile from tubes and lumps. */
export function creature(s, r) {
  const g = group();
  if (s.kind === 'rat') {
    const fur = look('leather', '#5a4a40', { rough: 0.9 });
    g.add(wm(lump(1, 1, { scale: [s.w * 0.4, s.h * 0.45, s.d * 0.32],
      rough: 0.04 }), fur, [0, s.h * 0.5, 0]));
    g.add(wm(lump(1, 2, { scale: [s.w * 0.28, s.h * 0.3, s.d * 0.16],
      rough: 0.03 }), fur, [0, s.h * 0.45, s.d * 0.36]));
    g.add(wm(tube([[0, s.h * 0.35, -s.d * 0.3], [0, s.h * 0.2, -s.d * 0.5],
      [0, s.h * 0.05, -s.d * 0.62]], 0.004, 16), mat('#c8a0a0', 0, 0.6)));
    return g;
  }
  const m = look('leather', '#586a5c', { rough: 0.6 });
  const L = s.d;
  const pts = [[0, s.h * 0.4, L * 0.5], [0, s.h * 0.42, L * 0.3],
    [0, s.h * 0.45, 0], [0, s.h * 0.4, -L * 0.3], [0, s.h * 0.5, -L * 0.5]];
  g.add(wm(tube(pts, s.h * 0.2, 30), m));
  g.add(wm(lump(1, 4, { scale: [s.w * 0.2, s.h * 0.14, L * 0.12],
    rough: 0.05 }), m, [0, s.h * 0.4, L * 0.55]));
  for (const sx of [-1, 1]) {
    g.add(wm(lump(1, 5, { scale: [s.w * 0.28, 0.02, L * 0.08], rough: 0.05 }),
      m, [sx * s.w * 0.3, s.h * 0.3, L * 0.2], [0, sx * 0.4, sx * 0.3]));
  }
  g.add(wm(lump(1, 6, { scale: [0.01, s.h * 0.25, L * 0.08], rough: 0.05 }),
    m, [0, s.h * 0.55, -L * 0.52]));
  return g;
}

/** Musical and board things: ukulele, spinning wheel, mancala board. */
export function craft(s, r) {
  const g = group();
  const wood = look('wood', colourOf(r, 'wood'));
  if (s.kind === 'ukulele') {
    const L = s.h;
    g.add(wm(lump(1, 1, { scale: [s.w * 0.45, 0.025, L * 0.17],
      rough: 0.02, detail: 3 }), wood, [0, 0.03, -L * 0.28]));
    g.add(wm(lump(1, 2, { scale: [s.w * 0.36, 0.025, L * 0.12],
      rough: 0.02, detail: 3 }), wood, [0, 0.03, -L * 0.08]));
    g.add(slabAt(0.03, 0.02, L * 0.38, look('wood', '#3a2418'),
      [0, 0.04, L * 0.2], 0.004));
    g.add(slabAt(0.045, 0.02, 0.07, look('wood', '#3a2418'),
      [0, 0.04, L * 0.42], 0.004));
    g.add(wm(cyl(0.035, 0.035, 0.004, 20), dark(), [0, 0.056, -L * 0.1]));
    return g;
  }
  if (s.kind === 'wheel') {
    const rad = s.h * 0.3;
    g.add(wm(torus(rad, 0.02, 40, 8).rotateY(R), wood, [0, s.h * 0.5, 0]));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.add(bar([0, s.h * 0.5, 0], [0, s.h * 0.5 + Math.sin(a) * rad,
        Math.cos(a) * rad], 0.008, wood, 6));
    }
    g.add(slabAt(s.w, 0.04, s.d * 0.8, wood, [0, 0.35, 0]));
    for (const l of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.add(bar([l[0] * s.w * 0.4, 0, l[1] * s.d * 0.35], [l[0] * s.w * 0.32,
        0.4, l[1] * s.d * 0.3], 0.02, wood, 8));
    }
    g.add(bar([0, 0.4, 0], [0, s.h * 0.5, 0], 0.02, wood, 8));
    return g;
  }
  g.add(slabAt(s.w, s.h, s.d, wood, [0, 0, 0], 0.006));
  const rows = s.w > s.d ? [s.w, s.d] : [s.d, s.w];
  const [long, short] = rows;
  for (let i = 0; i < 7; i++) {
    for (const k of [-1, 1]) {
      const p = -long * 0.35 + (i / 6) * long * 0.7;
      const hole = wm(cyl(short * 0.1, short * 0.08, 0.01, 16),
        mat('#2a1c12', 0, 0.8), s.w > s.d ? [p, s.h, k * short * 0.16]
          : [k * short * 0.16, s.h, p]);
      g.add(hole);
    }
  }
  return g;
}

/** Household small things: notepads, postcards, pillows, frames. */
export function stack(s, r) {
  const g = group();
  if (s.kind === 'frame') {
    const m = look('wood', colourOf(r, 'wood'));
    g.add(slabAt(s.w, s.h, 0.02, m, [0, 0, 0], 0.004));
    g.add(slabAt(s.w * 0.84, s.h * 0.84, 0.004, mat('#cdd6d8', 0, 0.5),
      [0, s.h * 0.08, 0.011], 0.001));
    g.add(bar([0, s.h * 0.4, -0.01], [0, 0, -s.d * 0.5], 0.01, m, 6));
    return g;
  }
  if (s.kind === 'pillows') {
    const n = 3;
    for (let i = 0; i < n; i++) {
      g.add(wm(lump(1, 30 + i, { scale: [s.w / 6, s.h / 2.4, s.d / 3.2],
        rough: 0.12 }), look('fabric', pick(r, PAL.fabric)),
      [(i - 1) * s.w * 0.3, s.h * 0.4 + (i === 1 ? s.h * 0.1 : 0),
        between(r, -0.05, 0.05)], [0, between(r, -0.5, 0.5), 0]));
    }
    return g;
  }
  const n = s.n ?? 4;
  for (let i = 0; i < n; i++) {
    const c = pick(r, ['#e8e2d0', '#d8d0b8', '#efe9d8']);
    g.add(slabAt(s.w, Math.max(0.003, s.h / n), s.d, mat(c, 0, 0.8),
      [between(r, -0.01, 0.01), (i * s.h) / n, between(r, -0.01, 0.01)],
      0.001));
  }
  return g;
}

/** Board, mirror, chalkboard on a stand. */
export function board(s, r) {
  const g = group();
  const wood = look('wood', colourOf(r, 'wood'));
  if (s.kind === 'mirror') {
    g.add(slabAt(s.w, s.h, s.d, brass(), [0, 0, 0], 0.02));
    g.add(slabAt(s.w * 0.82, s.h * 0.86, 0.004, glass('#bcd8e0', 0.9),
      [0, s.h * 0.07, s.d / 2 + 0.001], 0.002));
    g.add(wm(sph(s.w * 0.08, 10), brass(), [0, s.h + s.w * 0.04, 0]));
    return g;
  }
  g.add(slabAt(s.w, s.h * 0.6, 0.03, wood, [0, s.h * 0.35, 0], 0.01));
  g.add(slabAt(s.w * 0.9, s.h * 0.52, 0.012, mat('#1d2a26', 0, 0.9),
    [0, s.h * 0.39, 0.018], 0.002));
  for (const sx of [-1, 1]) {
    g.add(bar([sx * s.w * 0.45, s.h * 0.95, 0], [sx * s.w * 0.5, 0,
      sx * 0.02 + s.d * 0.4], 0.02, wood, 8));
    g.add(bar([sx * s.w * 0.45, s.h * 0.95, 0], [sx * s.w * 0.5, 0,
      -s.d * 0.4], 0.02, wood, 8));
  }
  return g;
}

/** Woven basket: rings stacked in a flared profile. */
export function basket(s, r) {
  const g = group();
  const m = look('wood', '#a8864a');
  const rad = Math.min(s.w, s.d) / 2;
  const n = Math.max(6, Math.round(s.h / 0.012));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const rr = rad * (0.7 + 0.3 * t);
    g.add(wm(torus(rr, 0.007, 32, 6).rotateX(R), m, [0, 0.01 + t * s.h, 0]));
  }
  g.add(wm(cyl(rad * 0.7, rad * 0.7, 0.01, 28), m, [0, 0.01, 0]));
  return g;
}

/** Marble bust: a head and shoulders on a socle. */
export function bust(s, r) {
  const g = group();
  const m = look('stone', '#e4e0d6', { rough: 0.35 });
  g.add(slabAt(s.w * 0.5, s.h * 0.08, s.d * 0.5, m, [0, 0, 0], 0.01));
  g.add(wm(lump(1, 2, { scale: [s.w * 0.45, s.h * 0.16, s.d * 0.25],
    rough: 0.04 }), m, [0, s.h * 0.28, 0]));
  g.add(wm(lump(1, 3, { scale: [s.w * 0.16, s.h * 0.22, s.d * 0.18],
    rough: 0.04 }), m, [0, s.h * 0.72, 0]));
  g.add(pillar(s.w * 0.07, s.h * 0.14, m, [0, s.h * 0.4, 0], 14));
  return g;
}

/** Round shield: planks on a disc, an iron rim and a domed boss. */
export function shield(s, r) {
  const g = group();
  const rad = s.w / 2;
  const wood = look('paint', '#3f5f8a');
  const iron = look('steel', '#55595e');
  g.add(wm(cyl(rad, rad, 0.025, 40).rotateX(R), wood, [0, rad, 0]));
  g.add(wm(torus(rad, 0.012, 40, 8), iron, [0, rad, 0.012]));
  g.add(wm(sph(rad * 0.18, 20), iron, [0, rad, 0.03]));
  for (let i = -3; i <= 3; i++) {
    g.add(slabAt(0.004, rad * 1.8, 0.004, mat('#1c2a3a', 0, 1),
      [(i * rad) / 3.4, rad * 0.1, 0.014], 0.001));
  }
  return g;
}
