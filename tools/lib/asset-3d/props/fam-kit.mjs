// Modular and large pieces: pipes, ducts, fences, poles, facades,
// piers, forts and sci-fi panels. Shown as a real-scale section.
import * as THREE from 'three';
import {
  bar, between, brass, slab, clamp, colourOf, glass, glow, group, look, mat,
  pillar, rubber, slabAt, tube, wm, cyl, box, torus, lathe,
} from './kit.mjs';

const R = Math.PI / 2;
const steel = (c = '#7d838a') => look('steel', c);

/** Pipework: runs of round pipe with flanges, elbows and valves. */
export function pipes(s, r) {
  const L = Math.max(s.w, s.d);
  const rad = clamp(s.pipe ?? Math.min(0.12, s.h * 0.1), 0.01, 0.2);
  const m = s.plastic ? look('plastic', '#d8d6cc') : look('paint', '#8f9aa3',
    { metal: 0.6 });
  const g = group();
  const runs = s.runs ?? 3;
  for (let i = 0; i < runs; i++) {
    const y = rad + (s.h - rad * 2) * (i / Math.max(1, runs - 1)) * 0.8;
    const z = (i - (runs - 1) / 2) * rad * 3.2;
    g.add(wm(cyl(rad, rad, L, 20).rotateZ(R), m, [0, y, z]));
    for (let k = 0; k <= Math.floor(L / 1.2); k++) {
      const x = -L / 2 + 0.1 + k * 1.2;
      g.add(wm(cyl(rad * 1.3, rad * 1.3, rad * 0.35, 20).rotateZ(R), steel(),
        [Math.min(x, L / 2 - 0.05), y, z]));
    }
    g.add(wm(tube([[L / 2 - rad, y, z], [L / 2 + rad * 2, y, z],
      [L / 2 + rad * 2, y + rad * 3, z]], rad, 20), m));
  }
  g.add(wm(cyl(rad * 0.3, rad * 0.3, rad * 3, 10), steel(),
    [0, rad * 2.5, 0]));
  g.add(wm(cyl(rad * 0.9, rad * 0.9, rad * 0.5, 12), rubber('#a8281e'),
    [0, rad * 4.1, 0]));
  return g;
}

/** Air duct: a rectangular or round run with bands and a bend. */
export function duct(s, r) {
  const L = Math.max(s.w, s.d);
  const hh = clamp(s.h, 0.1, 1.5) * 0.5;
  const m = look('steel', '#aeb4ba');
  const g = group();
  const round = s.round ?? false;
  const geo = round ? cyl(hh * 0.8, hh * 0.8, L, 28).rotateZ(R)
    : box(L, hh * 1.6, hh * 1.6, 0.01, 1);
  g.add(wm(geo, m, [0, hh, 0]));
  for (let x = -L / 2 + 0.4; x < L / 2; x += 0.8) {
    const band = round ? wm(cyl(hh * 0.86, hh * 0.86, 0.04, 28).rotateZ(R),
      steel('#6d7379'), [x, hh, 0])
      : wm(box(0.04, hh * 1.7, hh * 1.7, 0.004, 1), steel('#6d7379'),
        [x, hh, 0]);
    g.add(band);
  }
  g.add(bar([L / 2, hh, 0], [L / 2 + hh * 1.5, hh * 3, 0], hh * 0.8, m, 24));
  return g;
}

/** Chain-link fence: posts, rails and a diamond lattice of wire. */
export function fence(s, r) {
  const L = Math.max(s.w, s.d);
  const h = clamp(s.h, 1, 3);
  const g = group();
  const post = steel('#8f959b');
  const posts = Math.max(2, Math.round(L / 2.4) + 1);
  for (let i = 0; i < posts; i++) {
    g.add(pillar(0.04, h, post, [-L / 2 + (L * i) / (posts - 1), 0, 0], 10));
  }
  g.add(bar([-L / 2, h, 0], [L / 2, h, 0], 0.025, post, 8));
  g.add(bar([-L / 2, 0.05, 0], [L / 2, 0.05, 0], 0.012, post, 6));
  const wire = steel('#a3a9af');
  const step = 0.1;
  const n = Math.floor(L / step);
  const rows = Math.floor(h / step);
  for (let i = 0; i < n; i += 2) {
    const x = -L / 2 + i * step;
    for (const k of [-1, 1]) {
      g.add(bar([x, 0.05, 0.004], [x + k * h * 0.5, h, 0.004], 0.0025,
        wire, 3));
    }
  }
  void rows;
  return g;
}

/** Wooden pole line: poles, crossarms, insulators and sagging wires. */
export function poles(s, r) {
  const L = Math.max(s.w, s.d);
  const h = clamp(s.h, 3, 12);
  const wood = look('wood', '#6e5a43');
  const g = group();
  const count = Math.max(2, Math.round(L / 5) + 1);
  const xs = [];
  for (let i = 0; i < count; i++) {
    const x = -L / 2 + (L * i) / (count - 1);
    xs.push(x);
    g.add(pillar(0.12, h, wood, [x, 0, 0], 12, 0.16));
    g.add(slabAt(0.08, 0.1, 1.9, wood, [x, h - 0.4, 0], 0.01));
    for (const z of [-0.8, 0, 0.8]) {
      g.add(pillar(0.025, 0.12, mat('#d8d2c8', 0, 0.3),
        [x, h - 0.3, z], 10, 0.04));
    }
  }
  for (const z of [-0.8, 0, 0.8]) {
    for (let i = 1; i < xs.length; i++) {
      const a = new THREE.Vector3(xs[i - 1], h - 0.18, z);
      const b = new THREE.Vector3(xs[i], h - 0.18, z);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y -= 0.35;
      g.add(wm(tube([a.toArray(), mid.toArray(), b.toArray()], 0.008, 12),
        rubber('#1c1c1e')));
    }
  }
  return g;
}

/** A building front: wall, window grid, doors, pipes and a cornice. */
export function facade(s, r) {
  const [w, d, h] = [s.w, clamp(s.d, 0.3, 1), s.h];
  const wall = look('stone', s.colour ?? '#a49c8e');
  const frame = steel('#3f4348');
  const g = group();
  g.add(wm(slab(w, h, d), wall, [0, h / 2, 0], [0, 0, 0], 2));
  const cols = Math.max(2, Math.round(w / 3.2));
  const floors = Math.max(1, Math.round(h / 3.4));
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + (w * (c + 0.5)) / cols;
      const y = (h * (f + 0.55)) / floors;
      const ww = Math.min(1.5, (w / cols) * 0.5);
      const wh = Math.min(1.7, (h / floors) * 0.5);
      g.add(slabAt(ww + 0.12, wh + 0.12, 0.08, frame,
        [x, y - wh / 2 - 0.06, d / 2], 0));
      g.add(slabAt(ww, wh, 0.05, glass('#9fc0cc', 0.6),
        [x, y - wh / 2, d / 2 + 0.03], 0));
      if (s.balcony && f > 0) {
        g.add(slabAt(ww + 0.5, 0.08, 0.9, wall, [x, y - wh / 2 - 0.2,
          d / 2 + 0.4], 0));
        g.add(slabAt(ww + 0.5, 0.9, 0.03, frame, [x, y - wh / 2 - 0.1,
          d / 2 + 0.85], 0));
      }
    }
  }
  if (s.rollers) {
    for (let c = 0; c < Math.min(3, cols); c++) {
      g.add(slabAt(2.6, 3, 0.1, steel('#5a6a78'),
        [-w / 2 + (w * (c + 0.5)) / cols, 0, d / 2 + 0.02]));
    }
  }
  g.add(slabAt(w + 0.3, 0.3, d + 0.3, wall, [0, h, 0], 0.02));
  return g;
}

/** Fire escape: landings, stair flights and railings. */
export function fireEscape(s, r) {
  const [w, d, h] = [s.w, s.d, s.h];
  const m = look('paint', '#2d3135', { metal: 0.6 });
  const g = group();
  const floors = Math.max(2, Math.round(h / 3));
  const fh = h / floors;
  for (let f = 1; f <= floors; f++) {
    g.add(slabAt(w * 0.4, 0.05, d, m, [-w * 0.3, f * fh - 0.05, 0]));
    g.add(slabAt(w * 0.4, 1, 0.02, m, [-w * 0.3, f * fh, d / 2], 0.004));
    g.add(slabAt(w * 0.4, 1, 0.02, m, [-w * 0.3, f * fh, -d / 2], 0.004));
    const x0 = -w * 0.1;
    const x1 = w * 0.5;
    g.add(bar([x0, (f - 1) * fh, 0], [x0 - w * 0.01, f * fh - 0.05, 0],
      0.04, m, 4));
    const steps = 12;
    for (let k = 0; k < steps; k++) {
      g.add(slabAt(w * 0.12, 0.03, d * 0.9, m, [x0 + (k / steps) * w * 0.4,
        (f - 1) * fh + (k / steps) * fh, 0]));
    }
    void x1;
  }
  for (const x of [-w * 0.5, -w * 0.1]) {
    g.add(pillar(0.03, h, m, [x, 0, -d / 2], 8));
    g.add(pillar(0.03, h, m, [x, 0, d / 2], 8));
  }
  return g;
}

/** Fort or wall: curtain walls, a gate, crenellations and towers. */
export function fort(s, r) {
  const [w, d, h] = [s.w, s.d, s.h];
  const m = look('stone', '#9d968a');
  const g = group();
  const th = Math.min(2.2, d * 0.1);
  const wallH = h * 0.7;
  const wall = (cx, cz, len, along) => {
    const dx = along === 'x' ? len : th;
    const dz = along === 'x' ? th : len;
    g.add(slabAt(dx, wallH, dz, m, [cx, 0, cz], 0.05));
    const n = Math.floor(len / 1.4);
    for (let i = 0; i < n; i += 2) {
      const off = -len / 2 + (len * (i + 0.5)) / n;
      g.add(slabAt(along === 'x' ? 0.7 : th, 0.8, along === 'x' ? th : 0.7,
        m, [along === 'x' ? cx + off : cx, wallH, along === 'x' ? cz
          : cz + off], 0.02));
    }
  };
  wall(0, -d / 2, w, 'x');
  wall(0, d / 2, w, 'x');
  wall(-w / 2, 0, d, 'z');
  wall(w / 2, 0, d, 'z');
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(wm(cyl(3, 3.4, h, 16), m, [sx * w / 2, h / 2, sz * d / 2]));
      g.add(wm(cyl(3.5, 3.5, 0.6, 16), m, [sx * w / 2, h + 0.3,
        sz * d / 2]));
    }
  }
  g.add(slabAt(4, wallH * 0.6, th * 1.2, mat('#1c1c1e', 0, 1),
    [0, 0, d / 2 + 0.05]));
  return g;
}

/** Pier: deck planks on piles with cross beams and a rail. */
export function pier(s, r) {
  const L = Math.max(s.w, s.d);
  const W = Math.min(s.w, s.d);
  const h = clamp(s.h, 0.6, 3) * 0.4;
  const wood = look('wood', '#7b6246');
  const g = group();
  const n = Math.floor(L / 0.16);
  for (let i = 0; i < n; i++) {
    g.add(slabAt(W, 0.05, 0.14, wood, [0, h, -L / 2 + (L * (i + 0.5)) / n],
      0));
  }
  for (let z = -L / 2 + 0.5; z < L / 2; z += 2.2) {
    for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) {
      g.add(pillar(0.1, h + 0.2, wood, [x, -0.6, z], 10));
    }
    g.add(slabAt(W, 0.12, 0.12, wood, [0, h - 0.12, z], 0));
  }
  return g;
}

/** Sci-fi paneling: wall tile, hatch, cargo container (hazard stripes). */
export function scifi(s, r) {
  const [w, d, h] = [s.w, clamp(s.d, 0.1, 0.7), s.h];
  const frame = look('steel', '#4b5058');
  const plate = look('paint', s.colour ?? '#c9a82f', { metal: 0.4 });
  const stripe = mat('#1b1b1d', 0, 0.6);
  const g = group();
  g.add(slabAt(w, h, d, frame, [0, 0, 0], 0.02));
  const inset = 0.08;
  g.add(slabAt(w - inset * 2, h - inset * 2, 0.02, plate,
    [0, inset, d / 2], 0.01));
  const n = 14;
  for (let i = 0; i < n; i++) {
    g.add(slabAt(0.06, h * 0.1, 0.012, stripe,
      [-w / 2 + inset + 0.1 + (i / n) * (w - inset * 2 - 0.2), inset + 0.04,
        d / 2 + 0.012], 0.002));
  }
  for (const sx of [-1, 1]) {
    for (const sy of [0, 1]) {
      g.add(wm(cyl(0.03, 0.03, 0.02, 10).rotateX(R), steel(),
        [sx * (w / 2 - 0.05), sy ? h - 0.05 : 0.05, d / 2 + 0.01]));
    }
  }
  if (s.hatch) {
    g.add(wm(cyl(Math.min(w, h) * 0.34, Math.min(w, h) * 0.34, 0.06, 32)
      .rotateX(R), plate, [0, h / 2, d / 2 + 0.03]));
    g.add(wm(torus(Math.min(w, h) * 0.18, 0.02, 24, 8), steel('#999'),
      [0, h / 2, d / 2 + 0.07]));
  }
  return g;
}

/** Roller shutter: slats in a frame with a drum box. */
export function shutter(s, r) {
  const [w, h] = [s.w, s.h];
  const m = look('paint', '#8a949c', { metal: 0.6 });
  const g = group();
  const box1 = h * 0.1;
  g.add(slabAt(w + 0.1, box1, s.d, m, [0, h - box1, 0], 0.01));
  for (const sx of [-1, 1]) {
    g.add(slabAt(0.06, h, s.d, steel('#555b61'), [sx * (w / 2 + 0.03), 0, 0]));
  }
  const n = Math.floor((h - box1) / 0.05);
  for (let i = 0; i < n; i++) {
    g.add(wm(box(w, 0.045, 0.02, 0.006, 1), m, [0, 0.03 + i * 0.05, 0]));
  }
  g.add(slabAt(w, 0.05, s.d * 0.7, steel('#3a3f44'), [0, 0, 0]));
  return g;
}

/** Heater stove, crane and similar big metal things. */
export function stove(s, r) {
  const [w, d, h] = [s.w, s.d, s.h];
  const m = look('paint', '#2a2d31', { metal: 0.4 });
  const g = group();
  g.add(slabAt(w, h * 0.55, d, m, [0, 0.12, 0], 0.04, 2));
  g.add(slabAt(w * 0.8, h * 0.3, d * 0.8, m, [0, h * 0.55 + 0.12, 0], 0.04));
  g.add(pillar(0.11, h * 0.2, steel('#3d4147'), [0, h * 0.8, 0], 20));
  g.add(slabAt(w * 0.3, h * 0.2, 0.03, glow('#ff8a3c'),
    [0, 0.25, d / 2 + 0.012], 0.005));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(pillar(0.03, 0.12, steel(), [sx * w * 0.4, 0, sz * d * 0.4], 8));
  }
  return g;
}

/** Gantry crane: two legs, a bridge beam, a hoist and hook. */
export function crane(s, r) {
  const [w, d, h] = [s.w, s.d, s.h];
  const m = look('paint', '#c4a02a', { metal: 0.4 });
  const iron = steel('#4a4e53');
  const g = group();
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      g.add(slabAt(0.35, h, 0.35, m, [sx * w / 2, 0, sz * d * 0.4], 0.02));
    }
    g.add(slabAt(w + 0.35, 0.5, 0.35, m, [0, h - 0.5, sz * d * 0.4], 0.02));
  }
  g.add(slabAt(0.5, 0.5, d, m, [w * 0.1, h - 0.5, 0], 0.02));
  g.add(slabAt(1.2, 0.5, 0.9, iron, [w * 0.1, h - 1.0, 0], 0.02));
  g.add(bar([w * 0.1, h - 1.0, 0], [w * 0.1, h * 0.45, 0], 0.025, iron, 8));
  g.add(wm(torus(0.18, 0.04, 14, 18), iron, [w * 0.1, h * 0.42, 0]));
  return g;
}

/** Hull and rigging: a small ship with deck, mast and sail. */
export function ship(s, r) {
  const [w, L, h] = [s.w, s.d, s.h];
  const wood = look('wood', '#7a5a3c');
  const sail = look('fabric', '#d8d0bc');
  const g = group();
  const hull = lathe([[0.01, 0], [w * 0.35, h * 0.05], [w * 0.5, h * 0.2],
    [w * 0.46, h * 0.28]], 24);
  hull.rotateX(R);
  const hm = wm(hull, wood, [0, h * 0.2, 0]);
  hm.scale.set(1, L / w, 1);
  g.add(hm);
  g.add(slabAt(w * 0.8, 0.12, L * 0.85, wood, [0, h * 0.2, 0], 0.03));
  g.add(pillar(0.12, h * 0.8, wood, [0, h * 0.2, L * 0.1], 14));
  g.add(slabAt(w * 0.9, h * 0.5, 0.05, sail, [0, h * 0.4, L * 0.1], 0.04));
  g.add(slabAt(w * 0.6, h * 0.25, 0.04, sail, [0, h * 0.35, -L * 0.2], 0.03));
  g.add(pillar(0.09, h * 0.6, wood, [0, h * 0.2, -L * 0.2], 14));
  return g;
}

/** Stone wall pieces and a fire pit ring: blocks laid in courses. */
export function masonry(s, r) {
  const g = group();
  const m = look('stone', s.colour ?? '#9d968a');
  if (s.ring) {
    const rad = Math.min(s.w, s.d) / 2;
    const n = 22;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < n; i++) {
        const a = ((i + k * 0.5) / n) * Math.PI * 2;
        const b = wm(box(0.26, s.h / 2, 0.2, 0.03, 1), m,
          [Math.cos(a) * rad * 0.92, (k + 0.5) * s.h / 2,
            Math.sin(a) * rad * 0.92], [0, -a + R, 0]);
        g.add(b);
      }
    }
    g.add(wm(cyl(rad * 0.82, rad * 0.82, 0.04, 28),
      mat('#2a2523', 0, 1), [0, 0.02, 0]));
    return g;
  }
  const courses = Math.max(3, Math.round(s.h / 0.25));
  for (let c = 0; c < courses; c++) {
    let x = -s.w / 2 + (c % 2) * 0.3;
    while (x < s.w / 2 - 0.2) {
      const bw = between(r, 0.35, 0.7);
      g.add(wm(box(Math.min(bw, s.w / 2 - x), s.h / courses * 0.95,
        s.d * between(r, 0.85, 1), 0.02, 1), m,
      [x + bw / 2, (c + 0.5) * (s.h / courses), 0]));
      x += bw + 0.01;
    }
  }
  return g;
}

/** Street seating: slatted benches in a row on metal frames. */
export function streetSeating(s, r) {
  const g = group();
  const wood = look('wood', '#8a6a48');
  const frame = steel('#3b3f44');
  const n = Math.max(1, Math.round(s.w / 1.45));
  const bw = s.w / n;
  for (let i = 0; i < n; i++) {
    const x = -s.w / 2 + bw * (i + 0.5);
    for (const sx of [-1, 1]) {
      g.add(slabAt(0.05, 0.45, s.d * 0.9, frame, [x + sx * (bw / 2 - 0.1), 0,
        0], 0.005));
      g.add(slabAt(0.05, s.h * 0.55, 0.05, frame,
        [x + sx * (bw / 2 - 0.1), 0.3, -s.d * 0.4], 0.005));
    }
    for (let k = 0; k < 4; k++) {
      g.add(slabAt(bw - 0.1, 0.03, 0.08, wood, [x, 0.45, -s.d * 0.35
        + k * 0.2]));
    }
    for (let k = 0; k < 3; k++) {
      g.add(slabAt(bw - 0.1, 0.1, 0.03, wood, [x, 0.6 + k * 0.14,
        -s.d * 0.42]));
    }
  }
  return g;
}

/** Cables: bundled tubes with plugs, laid out along x. */
export function cables(s, r) {
  const g = group();
  const n = 4;
  for (let i = 0; i < n; i++) {
    const z = (i - 1.5) * 0.04;
    const pts = [[-s.w / 2, 0.02, z], [-s.w / 4, 0.04 + i * 0.02,
      z + 0.02], [s.w / 4, 0.02, z - 0.02], [s.w / 2, 0.05, z]];
    g.add(wm(tube(pts, 0.012, 24), rubber(['#1c1c1e', '#8a1c1c', '#1c3a8a',
      '#d4a82a'][i])));
    for (const x of [-1, 1]) {
      g.add(slabAt(0.05, 0.03, 0.03, steel('#a8aeb4'),
        [x * (s.w / 2 + 0.02), 0.02, z]));
    }
  }
  return g;
}
