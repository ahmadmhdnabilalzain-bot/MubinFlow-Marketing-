// Seats and tables: chairs, stools, benches, sofas, beds, tables.
import {
  PAL, between, brass, clamp, colourOf, dim, group, look, pick, pillar,
  bar, rubber, slabAt, wm, box, cyl, torus, legs, lathe,
} from './kit.mjs';

const mats = (s, r) => {
  const tone = s.colour ?? colourOf(r, s.painted ? 'paint' : 'wood');
  return {
    wood: look(s.painted ? 'paint' : 'wood', tone),
    frame: s.steel ? look('steel', colourOf(r, 'metal'))
      : look(s.painted ? 'paint' : 'wood', tone),
    seat: s.fabric ? look('fabric', colourOf(r, 'fabric'))
      : s.leather ? look('leather', colourOf(r, 'leather'))
        : s.plastic ? look('plastic', s.colour ?? colourOf(r, 'plastic'))
          : look(s.painted ? 'paint' : 'wood', tone),
  };
};

/** Table: top, legs or pedestal, optional apron, stone top. */
export function table(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.25, 2.5), dim(s, 'd', 0.25, 1.6),
    dim(s, 'h', 0.3, 1.1)];
  const m = mats(s, r);
  const top = s.stone ? look('stone', '#b9b4a8') : m.wood;
  const g = group();
  const t = s.stone ? 0.05 : 0.035;
  if (s.round) {
    const rad = Math.min(w, d) / 2;
    g.add(wm(cyl(rad, rad, t, 48), top, [0, h - t / 2, 0]));
    if (s.pedestal) {
      g.add(pillar(0.05, h - t, m.frame, [0, 0, 0], 16));
      g.add(pillar(rad * 0.45, 0.03, m.frame, [0, 0, 0], 24));
    } else {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        g.add(pillar(0.025, h - t, m.frame,
          [Math.cos(a) * rad * 0.72, 0, Math.sin(a) * rad * 0.72], 12));
      }
    }
    return g;
  }
  g.add(slabAt(w, t, d, top, [0, h - t, 0], 0.008));
  if (s.drawers) {
    g.add(slabAt(w * 0.88, 0.12, d * 0.9, m.frame, [0, h - t - 0.12, 0]));
  } else {
    g.add(slabAt(w - 0.08, 0.06, d - 0.08, m.frame, [0, h - t - 0.06, 0]));
  }
  const lw = clamp(w * 0.04, 0.02, 0.06);
  for (const l of legs(w, d, h - t, lw / 2 + 0.005, m.frame, 0.04)) {
    g.add(l);
  }
  return g;
}

/** Stool: round or square seat on three or four legs with a ring. */
export function stool(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.15, 0.6), dim(s, 'd', 0.15, 0.6),
    dim(s, 'h', 0.15, 1.1)];
  const m = mats(s, r);
  const g = group();
  const rad = Math.min(w, d) / 2;
  g.add(wm(cyl(rad, rad * 0.96, 0.04, 36), m.seat, [0, h - 0.02, 0]));
  const n = s.legs ?? 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 4;
    const top = [Math.cos(a) * rad * 0.6, h - 0.03, Math.sin(a) * rad * 0.6];
    const bot = [Math.cos(a) * rad * 0.85, 0, Math.sin(a) * rad * 0.85];
    g.add(bar(bot, top, 0.016, m.frame, 8));
  }
  if (h > 0.4) {
    g.add(wm(torus(rad * 0.75, 0.01, 32, 8).rotateX(Math.PI / 2), m.frame,
      [0, h * 0.35, 0]));
  }
  return g;
}

/** Chair: seat, back, legs; styles by option. */
export function chair(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.3, 0.9), dim(s, 'd', 0.3, 0.9),
    dim(s, 'h', 0.6, 1.4)];
  const m = mats(s, r);
  const g = group();
  const sh = clamp(h * 0.46, 0.3, 0.5);
  if (s.plastic) {
    g.add(slabAt(w * 0.9, 0.05, d * 0.7, m.seat, [0, sh - 0.05, 0.04], 0.02));
  } else g.add(slabAt(w * 0.92, 0.035, d * 0.9, m.seat,
    [0, sh - 0.035, 0], 0.008));
  for (const l of legs(w * 0.92, d * 0.9, sh - 0.035, 0.016, m.frame, 0.03)) {
    g.add(l);
  }
  const back = s.lowBack ? 0.3 : h - sh;
  for (const sx of [-1, 1]) {
    g.add(slabAt(0.032, back, 0.032, m.frame,
      [sx * (w * 0.46 - 0.03), sh - 0.035, -d * 0.45 + 0.03], 0.004));
  }
  const slats = s.slats ?? 3;
  for (let i = 0; i < slats; i++) {
    const y = sh + back * (0.3 + (0.6 * i) / Math.max(1, slats - 1)) - 0.04;
    g.add(slabAt(w * 0.82, 0.05, 0.02, m.frame, [0, y, -d * 0.45 + 0.03]));
  }
  if (s.rocking) {
    for (const sx of [-1, 1]) {
      g.add(wm(torus(0.6, 0.014, 40, 8).rotateY(Math.PI / 2), m.frame,
        [sx * w * 0.4, 0.58, 0]));
    }
  }
  return g;
}

/** Armchair and sofa: base, arms, back and seat cushions. */
export function sofa(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.6, 3), dim(s, 'd', 0.6, 1.2),
    dim(s, 'h', 0.5, 1.2)];
  const m = mats(s, r);
  const wood = look('wood', colourOf(r, 'wood'));
  const g = group();
  const arm = Math.min(0.16, w * 0.12);
  const sh = h * 0.38;
  g.add(slabAt(w, sh * 0.6, d, m.seat, [0, 0.08, 0], 0.03, 2));
  for (const sx of [-1, 1]) {
    g.add(slabAt(arm, h * 0.62, d, m.seat,
      [sx * (w / 2 - arm / 2), 0.06, 0], 0.04, 2));
  }
  g.add(slabAt(w, h * 0.7, d * 0.2, m.seat, [0, 0.08, -d * 0.4], 0.05, 2));
  const n = Math.max(1, Math.round((w - arm * 2) / 0.65));
  const cw = (w - arm * 2) / n;
  for (let i = 0; i < n; i++) {
    g.add(slabAt(cw - 0.01, 0.13, d * 0.74, m.seat,
      [-w / 2 + arm + cw * (i + 0.5), sh * 0.6 + 0.08, d * 0.08], 0.05, 2));
  }
  for (const l of legs(w * 0.96, d * 0.94, 0.09, 0.025, wood, 0.05)) {
    g.add(l);
  }
  return g;
}

/** Bench: slatted seat on two end frames. */
export function bench(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.5, 3), dim(s, 'd', 0.3, 0.9),
    dim(s, 'h', 0.3, 1.1)];
  const m = mats(s, r);
  const g = group();
  const sh = h * (s.backrest ? 0.5 : 1);
  for (const sx of [-1, 1]) {
    g.add(slabAt(0.04, sh, d * 0.8, m.frame, [sx * (w / 2 - 0.1), 0, 0]));
  }
  const n = Math.max(3, Math.round(d / 0.08));
  for (let i = 0; i < n; i++) {
    g.add(slabAt(w, 0.03, d / n - 0.01, m.wood,
      [0, sh - 0.03, -d / 2 + (d / n) * (i + 0.5)]));
  }
  if (s.backrest) {
    for (let i = 0; i < 3; i++) {
      g.add(slabAt(w, 0.07, 0.025, m.wood,
        [0, sh + 0.12 + i * 0.12, -d / 2 + 0.03]));
    }
  }
  return g;
}

/** Bed or day bed: frame, mattress, head and foot boards. */
export function bed(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.7, 1.6), dim(s, 'd', 1.6, 2.3),
    dim(s, 'h', 0.5, 1.4)];
  const m = mats(s, r);
  const sheet = look('fabric', '#cfc8b8');
  const g = group();
  g.add(slabAt(w, 0.1, d, m.frame, [0, 0.28, 0], 0.01));
  for (const l of legs(w, d, 0.28, 0.025, m.frame, 0.03)) g.add(l);
  g.add(slabAt(w - 0.06, 0.16, d - 0.06, sheet, [0, 0.38, 0], 0.05, 2));
  g.add(slabAt(w, h, 0.05, m.frame, [0, 0, -d / 2 + 0.025], 0.01));
  g.add(slabAt(w, h * 0.5, 0.05, m.frame, [0, 0, d / 2 - 0.025], 0.01));
  return g;
}

/** Ottoman or cushion block. */
export function ottoman(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.3, 1.2), dim(s, 'd', 0.3, 1),
    dim(s, 'h', 0.25, 0.6)];
  const m = mats({ ...s, leather: true }, r);
  const g = group();
  g.add(slabAt(w, h - 0.06, d, m.seat, [0, 0.06, 0], 0.07, 3));
  for (const l of legs(w * 0.8, d * 0.8, 0.07, 0.02, brass(), 0.02)) {
    g.add(l);
  }
  return g;
}
