// Boxes and cases: crates, chests, cabinets, shelves, utility boxes.
import {
  PAL, archGeo, between, brass, clamp, colourOf, dim, glass, group, look, pick,
  pillar, bar, rubber, slabAt, wm, box, cyl, mat, mesh,
} from './kit.mjs';

const R = Math.PI / 2;

/** Slatted wooden crate: corner posts, slats with gaps, a lid. */
export function crateWood(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.2, 2), dim(s, 'd', 0.2, 1.2),
    dim(s, 'h', 0.15, 1.2)];
  const wood = look('wood', colourOf(r, 'wood'));
  const iron = look('steel', '#6b7075');
  const g = group();
  const post = Math.min(0.045, w / 8);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(slabAt(post, h, post, wood,
        [sx * (w / 2 - post / 2), 0, sz * (d / 2 - post / 2)], 0.003));
    }
  }
  const n = Math.max(2, Math.round(h / 0.09));
  const sh = (h - 0.03) / n - 0.008;
  for (let i = 0; i < n; i++) {
    const y = 0.015 + i * (sh + 0.008);
    for (const sz of [-1, 1]) {
      g.add(slabAt(w, sh, 0.018, wood, [0, y, sz * (d / 2 - 0.009)]));
    }
    for (const sx of [-1, 1]) {
      g.add(slabAt(0.018, sh, d - post * 2, wood,
        [sx * (w / 2 - 0.009), y, 0]));
    }
  }
  g.add(slabAt(w - 0.01, 0.02, d - 0.01, wood, [0, 0, 0]));
  if (s.lid !== false) g.add(slabAt(w + 0.01, 0.025, d + 0.01, wood,
    [0, h, 0]));
  if (s.band) {
    for (const sx of [-1, 1]) {
      g.add(slabAt(0.03, h, d + 0.012, iron, [sx * (w / 2 - 0.1), 0, 0]));
    }
  }
  return g;
}

/** Moulded plastic crate or container: tapered walls, vents, rim. */
export function crateMoulded(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.2, 1.2), dim(s, 'd', 0.2, 1),
    dim(s, 'h', 0.1, 0.8)];
  const body = look('plastic', colourOf(r, 'plastic'), { rough: 0.6 });
  const g = group();
  const wall = 0.012;
  g.add(slabAt(w, 0.015, d, body, [0, 0, 0], 0.01));
  for (const sz of [-1, 1]) {
    g.add(slabAt(w, h, wall, body, [0, 0, sz * (d / 2 - wall / 2)], 0.004));
    const slots = Math.floor(w / 0.06);
    for (let i = 0; i < slots; i++) {
      const x = (i - (slots - 1) / 2) * 0.06;
      g.add(slabAt(0.035, h * 0.4, wall * 1.6, rubber('#101012'),
        [x, h * 0.3, sz * (d / 2 - wall / 2)], 0.002));
    }
  }
  for (const sx of [-1, 1]) {
    g.add(slabAt(wall, h, d, body, [sx * (w / 2 - wall / 2), 0, 0], 0.004));
    g.add(slabAt(wall * 1.6, 0.05, 0.14, rubber('#101012'),
      [sx * (w / 2 - wall / 2), h * 0.6, 0], 0.01));
  }
  g.add(slabAt(w + 0.014, 0.018, d + 0.014, body, [0, h - 0.018, 0], 0.008));
  return g;
}

/** Chest: box body with an arched or flat lid, bands and a lock. */
export function chest(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.3, 1.4), dim(s, 'd', 0.2, 0.9),
    dim(s, 'h', 0.2, 1)];
  const arched = s.arched ?? false;
  const wood = look('wood', s.colour ?? colourOf(r, 'wood'));
  const iron = look('steel', '#55595e');
  const g = group();
  const body = h * (arched ? 0.58 : 0.7);
  g.add(slabAt(w, body, d, wood, [0, 0, 0], 0.01));
  if (arched) {
    g.add(wm(archGeo(w, d, h - body), wood, [0, body, 0]));
  } else {
    g.add(slabAt(w + 0.01, h - body, d + 0.01, wood, [0, body, 0], 0.012));
  }
  for (const x of [-0.36, 0.36]) {
    const bandH = h - 0.02;
    g.add(slabAt(0.05, bandH * (arched ? 0.58 : 0.7), d + 0.014, iron,
      [x * w, 0, 0], 0.003));
  }
  g.add(slabAt(0.06, 0.09, 0.02, brass(), [0, body - 0.05, d / 2 + 0.01]));
  return g;
}

/** Cabinet: carcass, doors or drawers, knobs, plinth or legs. */
export function cabinet(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.3, 2.6), dim(s, 'd', 0.25, 0.9),
    dim(s, 'h', 0.4, 2.3)];
  const paint = s.metal ? look('steel', colourOf(r, 'metal'))
    : look(s.painted ? 'paint' : 'wood', s.colour
      ?? colourOf(r, s.painted ? 'paint' : 'wood'));
  const knob = s.metal ? rubber('#222') : brass();
  const g = group();
  const plinth = Math.min(0.09, h * 0.1);
  g.add(slabAt(w, h - plinth, d, paint, [0, plinth, 0], 0.008));
  g.add(slabAt(w - 0.03, plinth, d - 0.03, paint, [0, 0, 0], 0.004));
  const cols = s.cols ?? Math.max(1, Math.round(w / 0.5));
  const rows = s.rows ?? (s.doors ? 1 : Math.max(2, Math.round(h / 0.3)));
  const cw = (w - 0.04) / cols;
  const rh = (h - plinth - 0.04) / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = -w / 2 + 0.02 + cw * (i + 0.5);
      const y = plinth + 0.02 + rh * j;
      const front = s.glass && j === rows - 1 ? glass('#bfd8de', 0.4)
        : paint;
      g.add(slabAt(cw - 0.012, rh - 0.012, 0.018, front,
        [x, y, d / 2 + 0.006], 0.004));
      g.add(wm(cyl(0.012, 0.012, 0.03, 12).rotateX(R), knob,
        [x + (cols > 1 && i % 2 === 0 ? cw * 0.35 : -cw * 0.35),
          y + rh / 2, d / 2 + 0.03]));
    }
  }
  return g;
}

/** Open shelving: uprights, boards, optional back and cross braces. */
export function shelves(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.3, 2.6), dim(s, 'd', 0.2, 0.8),
    dim(s, 'h', 0.3, 2.4)];
  const frame = s.steel ? look('steel', colourOf(r, 'metal'))
    : look('wood', colourOf(r, 'wood'));
  const board = look('wood', s.boardColour ?? colourOf(r, 'wood'));
  const g = group();
  const t = s.steel ? 0.03 : 0.035;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(slabAt(t, h, t, frame,
        [sx * (w / 2 - t / 2), 0, sz * (d / 2 - t / 2)], 0.002));
    }
  }
  const n = s.levels ?? Math.max(3, Math.round(h / 0.4));
  for (let i = 0; i < n; i++) {
    const y = 0.06 + ((h - 0.12) / Math.max(1, n - 1)) * i;
    g.add(slabAt(w, 0.025, d, board, [0, y, 0], 0.003));
  }
  if (s.steel) {
    for (let i = 0; i < n - 1; i++) {
      const y0 = 0.06 + ((h - 0.12) / (n - 1)) * i;
      const y1 = 0.06 + ((h - 0.12) / (n - 1)) * (i + 1);
      g.add(bar([-w / 2 + t / 2, y0, d / 2 - t], [w / 2 - t / 2, y1,
        d / 2 - t], 0.006, frame, 6));
    }
  } else g.add(slabAt(w, h, 0.012, frame, [0, 0, -d / 2 + 0.006]));
  return g;
}

/** Utility or power box: a metal case on a stand, hinged door, vents. */
export function utilityBox(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.2, 1.1), dim(s, 'd', 0.15, 0.6),
    dim(s, 'h', 0.2, 1.3)];
  const body = look('paint', colourOf(r, 'paint'), { metal: 0.4 });
  const dark = look('steel', '#44484d');
  const g = group();
  const foot = Math.min(0.08, h * 0.08);
  g.add(slabAt(w, h - foot, d, body, [0, foot, 0], 0.01));
  g.add(slabAt(w * 0.96, foot, d * 0.96, dark, [0, 0, 0], 0.004));
  const doors = w > 0.8 ? 2 : 1;
  for (let i = 0; i < doors; i++) {
    const dw = (w - 0.06) / doors;
    const x = -w / 2 + 0.03 + dw * (i + 0.5);
    g.add(slabAt(dw - 0.01, h - foot - 0.1, 0.012, body,
      [x, foot + 0.05, d / 2 + 0.005], 0.004));
    g.add(slabAt(0.03, 0.08, 0.02, dark,
      [x + (i ? -1 : 1) * dw * 0.4, h * 0.5, d / 2 + 0.018], 0.004));
    for (let k = 0; k < 4; k++) {
      g.add(slabAt(dw * 0.5, 0.008, 0.01, dark,
        [x, foot + 0.2 + k * 0.025, d / 2 + 0.016], 0.001));
    }
  }
  g.add(slabAt(w + 0.04, 0.03, d + 0.04, body, [0, h - 0.03 + 0.03, 0]));
  return g;
}

/** Suitcase, medical box, tool box: a case with a handle and latches. */
export function caseBox(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.15, 1.2), dim(s, 'd', 0.08, 0.7),
    dim(s, 'h', 0.05, 0.7)];
  const body = s.leather ? look('leather', pick(r, PAL.leather))
    : look(s.paint ? 'paint' : 'steel', s.colour ?? colourOf(r, s.paint
      ? 'paint' : 'metal'));
  const trim = brass();
  const g = group();
  const split = h * 0.55;
  g.add(slabAt(w, split, d, body, [0, 0, 0], 0.012));
  g.add(slabAt(w, h - split - 0.004, d, body, [0, split + 0.004, 0], 0.012));
  const hn = Math.min(0.14, w * 0.3);
  g.add(slabAt(hn, 0.012, 0.025, trim, [0, h + 0.008, 0], 0.004));
  for (const x of [-hn / 2, hn / 2]) {
    g.add(slabAt(0.012, 0.016, 0.024, trim, [x, h, 0], 0.002));
  }
  for (const x of [-0.3, 0.3]) {
    g.add(slabAt(0.04, 0.05, 0.012, trim,
      [x * w, split - 0.025, d / 2 + 0.004], 0.003));
  }
  return g;
}
