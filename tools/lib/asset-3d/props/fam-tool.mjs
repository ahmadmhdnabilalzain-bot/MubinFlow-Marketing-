// Hand tools, blades and long-handled things. Every one lies along x
// on the ground: the longest size of the row is its length.
import {
  PAL, bar, brass, clamp, colourOf, glass, group, look, pillar, plate,
  rubber, slabAt, sph, torus, wm, cyl, box, mat, between, pick,
} from './kit.mjs';

const lengthOf = (s) => Math.max(s.w, s.d, s.h);
const R = Math.PI / 2;

const along = (len, rad, material, x0 = 0, seg = 12) =>
  wm(cyl(rad, rad, len, seg).rotateZ(R), material, [x0 + len / 2, rad, 0]);

const wood = (r) => look('wood', colourOf(r, 'wood'));
const steel = () => look('steel', '#8d9298');

/** Hammer, sledge, mace, war hammer: shaft with a head on the end. */
export function hammer(s, r) {
  const L = clamp(lengthOf(s), 0.12, 1.2);
  const g = group();
  const shaft = s.metalShaft ? steel() : wood(r);
  const sr = clamp(L * 0.022, 0.008, 0.022);
  g.add(along(L, sr, shaft, 0));
  const hw = L * (s.headLong ?? 0.2);
  const hh = clamp(L * 0.12, 0.03, 0.12);
  if (s.mace) {
    g.add(wm(sph(hh * 0.9, 20), steel(), [L - hh * 0.4, sr + 0.01, 0]));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.add(bar([L - hh * 0.4, sr + 0.01, 0],
        [L - hh * 0.4 + Math.cos(a) * hh * 1.35, sr + 0.01
          + Math.sin(a) * hh * 1.35, 0], hh * 0.12, steel(), 6));
    }
  } else {
    g.add(wm(box(hw, hh, hh * 1.1, 0.004, 1), steel(),
      [L - hw / 2, sr + hh * 0.2, 0]));
    if (s.claw) {
      g.add(wm(plate([[0, -hh / 2], [hw * 0.8, -hh / 4], [hw * 0.8, hh / 4],
        [0, hh / 2]], hh * 0.5), steel(), [L - hw - hw * 0.4, sr, 0]));
    }
  }
  g.add(wm(sph(sr * 1.5, 10), shaft, [0, sr, 0]));
  return g;
}

/** Axe: shaft with a wedge head and a bit. */
export function axe(s, r) {
  const L = clamp(lengthOf(s), 0.3, 1.2);
  const g = group();
  const sr = 0.016;
  g.add(along(L, sr, wood(r), 0));
  const hw = L * 0.22;
  const bit = hw * 1.4;
  g.add(wm(plate([[0, -0.03], [hw, -bit / 2], [hw * 1.15, 0],
    [hw, bit / 2], [0, 0.03]], 0.026, 0.002), steel(),
  [L - hw * 1.05, sr, 0], [0, 0, 0]));
  g.add(wm(box(0.05, 0.07, 0.04, 0.004, 1), steel(),
    [L - hw * 1.1 - 0.02, sr, 0]));
  return g;
}

/** Spade, trowel, shovel: shaft, grip and a blade. */
export function spade(s, r) {
  const L = clamp(lengthOf(s), 0.2, 1.4);
  const g = group();
  const blade = s.trowel ? 0.4 : 0.28;
  const sr = 0.016;
  g.add(along(L * (1 - blade * 0.7), sr, wood(r), 0));
  const bl = L * blade;
  const bw = s.trowel ? 0.07 : 0.18;
  g.add(wm(plate(s.trowel
    ? [[0, -bw / 2], [bl * 0.7, -bw / 2], [bl, 0], [bl * 0.7, bw / 2],
      [0, bw / 2]]
    : [[0, -bw / 2], [bl * 0.75, -bw / 2], [bl, 0], [bl * 0.75, bw / 2],
      [0, bw / 2]], 0.004, 0.001), look('rust', '#8d8780'),
  [L - bl, sr + 0.005, 0]));
  g.add(wm(box(0.12, 0.03, 0.05, 0.01, 1), wood(r), [0.03, sr + 0.015, 0]));
  return g;
}

/** Pliers, tongs, wrenches: two arms with jaws and a pivot. */
export function pliers(s, r) {
  const L = clamp(lengthOf(s), 0.1, 0.5);
  const g = group();
  const m = steel();
  const grip = rubber('#c9462c');
  const w = L * 0.09;
  for (const k of [-1, 1]) {
    g.add(wm(plate([[0, 0], [L * 0.55, k * w * 0.4], [L * 0.62, k * w * 0.2],
      [L, k * w * 0.6], [L, k * w * 1.2], [L * 0.55, k * w * 0.9],
      [0, k * w * 0.2]], 0.008, 0.001), m, [0, 0.01, 0]));
    g.add(wm(box(L * 0.4, w * 0.8, 0.014, 0.004, 1), grip,
      [L * 0.2, 0.01 + k * w * 0.5, 0]));
  }
  g.add(wm(cyl(w * 0.4, w * 0.4, 0.016, 12).rotateX(R), m,
    [L * 0.58, 0.01, 0]));
  return g;
}

/** Wrench: a long bar with an open or ratchet head. */
export function wrench(s, r) {
  const L = clamp(lengthOf(s), 0.1, 0.8);
  const g = group();
  const m = s.rusty ? look('rust', '#9b8f86') : steel();
  const w = L * (s.pipe ? 0.07 : 0.06);
  g.add(wm(plate([[0, -w / 2], [L * 0.8, -w * 0.4], [L * 0.8, w * 0.4],
    [0, w / 2]], w * 0.6, 0.002), m, [0, w / 2, 0]));
  const head = [[L * 0.78, -w * 0.5], [L * 0.95, -w * 1.1], [L, -w * 0.9],
    [L, -w * 0.15], [L * 0.9, -w * 0.15], [L * 0.9, w * 0.15], [L, w * 0.15],
    [L, w * 0.9], [L * 0.95, w * 1.1], [L * 0.78, w * 0.5]];
  g.add(wm(plate(head, w * 0.7, 0.002), m, [0, w / 2, 0]));
  if (s.pipe) {
    g.add(wm(cyl(w * 0.4, w * 0.4, w, 14), m, [L * 0.7, w * 0.5, w * 0.2]));
  }
  return g;
}

/** Screwdriver: handle, shaft, tip. */
export function screwdriver(s, r) {
  const L = clamp(lengthOf(s), 0.08, 0.4);
  const g = group();
  const hl = L * 0.42;
  g.add(wm(cyl(0.016, 0.014, hl, 16).rotateZ(R),
    rubber(pick(r, ['#d4552b', '#e0b42a', '#2f6fb0'])),
    [hl / 2, 0.016, 0]));
  g.add(wm(cyl(0.004, 0.004, L - hl, 8).rotateZ(R), steel(),
    [hl + (L - hl) / 2, 0.016, 0]));
  g.add(pillar(0.007, 0.01, steel(), [0, 0, 0], 8));
  g.children[g.children.length - 1].rotation.z = R;
  return g;
}

/** Saw: a toothed blade on a handle in a frame. */
export function saw(s, r) {
  const L = clamp(lengthOf(s), 0.2, 0.9);
  const g = group();
  const bh = L * 0.12;
  const pts = [[0, 0], [L, 0]];
  const teeth = Math.floor(L / 0.008);
  for (let i = 0; i <= teeth; i++) pts.push([L - (i * L) / teeth,
    -(i % 2) * 0.004]);
  g.add(wm(plate([[0, 0], [L, 0], [L, bh], [0, bh * 0.7]], 0.002, 0),
    look('rust', '#8d8780'), [0, 0.02, 0]));
  g.add(wm(box(0.1, 0.06, 0.03, 0.01, 1), wood(r), [-0.03, bh, 0]));
  g.add(bar([0, bh + 0.04, 0], [L, bh + 0.04, 0], 0.005, steel(), 6));
  return g;
}

/** Blade: dagger, machete, sabre: blade, guard, grip, pommel. */
export function blade(s, r) {
  const L = clamp(lengthOf(s), 0.2, 1.1);
  const g = group();
  const bl = L * 0.7;
  const bw = clamp(L * (s.wide ?? 0.07), 0.025, 0.07);
  const metal = look('steel', '#b4bbc2');
  g.add(wm(plate([[0, -bw * 0.5], [bl * 0.85, -bw * 0.5], [bl, 0],
    [bl * 0.85, bw * 0.5], [0, bw * 0.5]], 0.006, 0.001), metal,
  [L - bl, bw * 0.5, 0]));
  g.add(wm(box(0.012, bw * 1.8, bw * 2.2, 0.003, 1), brass(),
    [L - bl - 0.006, bw * 0.5, 0]));
  const gl = L - bl - 0.012;
  g.add(wm(cyl(bw * 0.28, bw * 0.28, gl, 12).rotateZ(R),
    s.leather ? look('leather', '#4a3024') : wood(r),
    [gl / 2, bw * 0.5, 0]));
  g.add(wm(sph(bw * 0.4, 12), brass(), [0, bw * 0.5, 0]));
  return g;
}

/** Broom: a long handle with a bristle head or a plunger cup. */
export function broom(s, r) {
  const L = clamp(lengthOf(s), 0.4, 1.8);
  const g = group();
  const hl = L * 0.82;
  g.add(along(L, 0.013, s.plastic ? look('plastic', '#3a6fa8')
    : wood(r), 0));
  if (s.plunger) {
    g.add(wm(cyl(0.085, 0.01, L * 0.16, 28).rotateZ(R), rubber('#a8281e'),
      [L - L * 0.08, 0.085, 0]));
    return g;
  }
  g.add(wm(box(L * 0.1, 0.045, 0.28, 0.01, 1), look('plastic', '#4a4a50'),
    [L - L * 0.05, 0.06, 0]));
  g.add(wm(box(L * 0.1, 0.07, 0.26, 0.004, 1), look('fabric', '#b08a4a'),
    [L - L * 0.05, 0.015, 0]));
  void hl;
  return g;
}

/** Ladder: two rails and rungs, standing or leaning (A-frame). */
export function ladder(s, r) {
  const h = clamp(s.h, 0.6, 2.4);
  const w = clamp(s.w, 0.3, 0.7);
  const d = clamp(s.d, 0.1, 0.9);
  const m = s.steel ? steel() : wood(r);
  const g = group();
  const run = Math.hypot(h, d * 0.6);
  for (const sx of [-1, 1]) {
    g.add(bar([sx * w / 2, 0, d * 0.3], [sx * w / 2, h, -d * 0.0], 0.02, m,
      8));
    g.add(bar([sx * w / 2, 0, -d * 0.3], [sx * w / 2, h, -d * 0.02], 0.02,
      m, 8));
  }
  const n = Math.floor(h / 0.28);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    g.add(bar([-w / 2, h * t, d * 0.3 * (1 - t)],
      [w / 2, h * t, d * 0.3 * (1 - t)], 0.014, m, 8));
  }
  void run;
  return g;
}

/** Crutch: forked handle, long legs, a rubber foot. */
export function crutches(s, r) {
  const h = clamp(s.h, 0.8, 1.7);
  const m = wood(r);
  const g = group();
  for (const k of [-1, 1]) {
    const x = k * 0.1;
    g.add(bar([x, 0.02, 0], [x + 0.03, h, 0.01], 0.014, m, 8));
    g.add(bar([x + 0.01, h * 0.45, 0], [x + 0.01, h * 0.45, 0.2], 0.012,
      steel(), 8));
    g.add(pillar(0.02, 0.04, rubber('#333'), [x, 0, 0], 10));
  }
  return g;
}
