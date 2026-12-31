// Vessels and cylinders: barrels, buckets, tins, bottles, tanks, pots,
// bowls, wheels and buoys, turned from a profile.
import {
  PAL, bar, brass, clamp, colourOf, dim, glass, glow, group, lathe, look,
  mat, pick, pillar, rubber, slabAt, sph, torus, wm, between, box,
} from './kit.mjs';

const PROFILES = {
  // [radius share, height share] from the base up
  barrel: [[0.78, 0], [0.9, 0.2], [1, 0.5], [0.9, 0.8], [0.78, 1]],
  bucket: [[0.72, 0], [0.9, 0.5], [1, 1]],
  tin: [[0.96, 0], [1, 0.04], [1, 0.96], [0.96, 1]],
  bottle: [[0.8, 0], [1, 0.05], [1, 0.55], [0.7, 0.68], [0.22, 0.78],
    [0.2, 0.96], [0.26, 1]],
  jug: [[0.7, 0], [1, 0.1], [1, 0.62], [0.55, 0.8], [0.4, 0.84],
    [0.4, 1]],
  pot: [[0.6, 0], [0.95, 0.25], [1, 0.7], [0.92, 1]],
  bowl: [[0.35, 0], [0.7, 0.28], [1, 0.8], [1, 1]],
  thermos: [[0.92, 0], [1, 0.03], [1, 0.82], [0.88, 0.86], [0.8, 0.98],
    [0.8, 1]],
  kettle: [[0.7, 0], [1, 0.2], [0.95, 0.6], [0.5, 0.88], [0.3, 0.92],
    [0.3, 1]],
  vase: [[0.5, 0], [0.9, 0.3], [1, 0.45], [0.6, 0.8], [0.7, 1]],
};

/** A turned vessel; `profile`, `hoops`, `bail`, `cap` pick the look. */
export function vessel(s, r) {
  const h = dim(s, 'h', 0.03, 1.2);
  const rad = clamp(Math.min(s.w, s.d) / 2, 0.02, 0.6);
  const prof = PROFILES[s.profile ?? 'bucket'];
  const kind = s.looks ?? 'wood';
  const body = kind === 'glass' ? glass(s.colour ?? '#7aa089', 0.5)
    : look(kind, s.colour ?? colourOf(r, kind === 'wood' ? 'wood'
      : kind === 'plastic' ? 'plastic' : 'metal'),
    kind === 'paint' ? {} : {});
  const iron = look('steel', '#4d5156');
  const pts = prof.map(([a, b]) => [a * rad, b * h]);
  const g = group();
  g.add(wm(lathe(pts, s.seg ?? 40), body, [0, 0, 0], [0, 0, 0], 0.6));
  if (s.hoops) {
    for (const t of s.hoops) {
      const k = prof.findIndex(([, y]) => y >= t);
      const [a0, y0] = prof[Math.max(0, k - 1)];
      const [a1, y1] = prof[k];
      const f = (t - y0) / (y1 - y0 || 1);
      const rr = (a0 + (a1 - a0) * f) * rad + 0.003;
      g.add(wm(torus(rr, 0.008, 40, 8).rotateX(Math.PI / 2), iron,
        [0, t * h, 0]));
    }
  }
  if (s.bail) {
    g.add(wm(torus(rad * 0.95, 0.006, 24, 6), iron, [0, h, 0]));
  }
  if (s.cap) {
    g.add(pillar(rad * 0.3, h * 0.04, s.capLook ?? brass(),
      [0, h, 0], 20));
  }
  return g;
}

/** Jerrycan: pressed box with a handle gap and a spout. */
export function jerrycan(s, r) {
  const [w, d, h] = [dim(s, 'w', 0.15, 0.5), dim(s, 'd', 0.1, 0.4),
    dim(s, 'h', 0.2, 0.7)];
  const body = look(s.metal ? 'paint' : 'plastic', s.colour
    ?? colourOf(r, s.metal ? 'paint' : 'plastic'));
  const g = group();
  g.add(slabAt(w, h * 0.92, d, body, [0, 0, 0], 0.02, 2));
  g.add(slabAt(w * 0.4, h * 0.08, d * 0.5, body, [-w * 0.2, h * 0.9, 0]));
  g.add(slabAt(w * 0.42, h * 0.1, d * 0.5, rubber('#151515'),
    [w * 0.22, h * 0.7, 0], 0.01));
  g.add(wm(sph(d * 0.14, 16), body, [w * 0.32, h * 0.97, 0]));
  g.add(pillar(d * 0.1, h * 0.06, look('steel', '#aaa'),
    [w * 0.32, h * 0.94, 0], 14));
  for (const sz of [-1, 1]) {
    g.add(slabAt(w * 0.6, 0.006, 0.004, rubber('#222'),
      [0, h * 0.4, sz * d / 2], 0.001));
  }
  return g;
}

/** Gas cylinder: domed shell, collar, valve, foot ring. */
export function tank(s, r) {
  const h = dim(s, 'h', 0.2, 1.6);
  const rad = clamp(Math.min(s.w, s.d) / 2, 0.06, 0.3);
  const shell = look('paint', s.colour ?? colourOf(r, 'paint'),
    { metal: 0.5 });
  const steel = look('steel', '#8d9298');
  const g = group();
  const pts = [[rad * 0.86, 0.04 * h], [rad, 0.1 * h], [rad, 0.74 * h],
    [rad * 0.6, 0.86 * h], [rad * 0.25, 0.9 * h]];
  g.add(wm(lathe(pts.map(([a, b]) => [a, b]), 40), shell, [0, 0, 0],
    [0, 0, 0], 0.6));
  g.add(wm(torus(rad * 0.9, rad * 0.06, 28, 8).rotateX(Math.PI / 2),
    steel, [0, 0.05 * h, 0]));
  g.add(pillar(rad * 0.22, 0.07 * h, steel, [0, 0.89 * h, 0], 16));
  g.add(pillar(rad * 0.1, 0.05 * h, brass(), [0, 0.96 * h, 0], 12));
  g.add(wm(torus(rad * 0.3, 0.01, 20, 6).rotateX(Math.PI / 2), steel,
    [0, 0.99 * h, 0]));
  if (s.band) {
    g.add(wm(lathe([[rad * 1.005, 0.3 * h], [rad * 1.005, 0.4 * h]], 40),
      look('paint', s.band), [0, 0, 0], [0, 0, 0], 0.5));
  }
  return g;
}

/** Wheel: tyre torus on a rim with spokes or a plain disc. */
export function wheel(s, r) {
  const rad = clamp(Math.max(s.w, s.h) / 2, 0.1, 0.6);
  const tyre = rubber('#18181a');
  const steel = look('rust', '#9b8f86');
  const g = group();
  const wide = clamp(s.d, 0.05, 0.3);
  const t = wide * 0.5;
  g.add(wm(torus(rad - t, t, 36, 16), tyre, [0, rad, 0]));
  if (s.bare) g.children.pop();
  g.add(wm(lathe([[rad * 0.5, -wide * 0.4], [rad * 0.62, 0],
    [rad * 0.58, wide * 0.4]], 32).rotateX(Math.PI / 2), steel,
    [0, rad, 0]));
  g.add(wm(lathe([[0.01, 0], [rad * 0.16, 0.0], [rad * 0.16, wide * 0.3]],
    24).rotateX(Math.PI / 2), steel, [0, rad, 0]));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(wm(sph(rad * 0.04, 8), steel,
      [Math.cos(a) * rad * 0.28, rad + Math.sin(a) * rad * 0.28, wide * 0.3]));
  }
  return g;
}

/** Manhole or drain cover: a disc with a cast pattern. */
export function cover(s, r) {
  const rad = clamp(Math.min(s.w, s.d) / 2, 0.15, 0.5);
  const iron = look('rust', '#6e6a66');
  const g = group();
  g.add(wm(lathe([[rad, 0], [rad, 0.03], [rad * 0.96, 0.04],
    [0.01, 0.04]], 48), iron, [0, 0, 0], [0, 0, 0], 0.4));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    g.add(wm(box(rad * 1.7, 0.012, 0.025, 0.003, 1), iron,
      [0, 0.046, 0], [0, a, 0]));
  }
  g.add(wm(torus(rad * 0.7, 0.01, 32, 6).rotateX(Math.PI / 2), iron,
    [0, 0.045, 0]));
  return g;
}

/** Buoy: a floating drum with a mast, cage and lamp. */
export function buoy(s, r) {
  const h = dim(s, 'h', 0.5, 3);
  const rad = clamp(s.w / 2, 0.2, 0.7);
  const red = look('paint', '#c4432b', { metal: 0.3 });
  const steel = look('steel', '#6e7378');
  const g = group();
  g.add(wm(lathe([[rad * 0.3, 0], [rad, h * 0.1], [rad, h * 0.3],
    [rad * 0.4, h * 0.38]], 40), red, [0, 0, 0], [0, 0, 0], 0.6));
  g.add(wm(torus(rad, 0.03, 36, 8).rotateX(Math.PI / 2), steel,
    [0, h * 0.2, 0]));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    g.add(bar([Math.cos(a) * rad * 0.35, h * 0.37, Math.sin(a) * rad * 0.35],
      [Math.cos(a) * 0.04, h * 0.85, Math.sin(a) * 0.04], 0.018, steel, 6));
  }
  g.add(pillar(0.07, h * 0.1, glow('#ffd36a'), [0, h * 0.88, 0], 16));
  g.add(pillar(0.04, h * 0.06, steel, [0, h * 0.94, 0], 12));
  return g;
}

/** A group of identical bottles or cans in a row or a cluster. */
export function bottles(s, r) {
  const n = s.count ?? 3;
  const g = group();
  const unit = { ...s, w: s.unitW ?? s.w / n, d: s.unitW ?? s.w / n };
  const rad = Math.min(unit.w, unit.d) / 2;
  const cols = s.unitW ? Math.ceil(Math.sqrt(n * (s.w / s.d))) : n;
  for (let i = 0; i < n; i++) {
    const b = vessel({ ...unit, w: rad * 2, d: rad * 2, h: s.h,
      profile: s.profile ?? 'bottle', looks: s.looks ?? 'glass',
      cap: !s.unitW, seg: s.unitW ? 20 : 40 }, r);
    b.position.set(((i % cols) - (cols - 1) / 2) * rad * 2.15, 0,
      (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * rad * 2.15);
    g.add(b);
  }
  return g;
}
