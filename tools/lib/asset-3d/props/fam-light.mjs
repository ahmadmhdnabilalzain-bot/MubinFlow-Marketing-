// Lamps and torches: street and ceiling lamps, lanterns, flashlights.
import {
  bar, brass, clamp, colourOf, dim, glass, glow, group, lathe, look, pick,
  pillar, rubber, slabAt, sph, torus, wm, cyl, box,
} from './kit.mjs';

const R = Math.PI / 2;
const iron = () => look('steel', '#3b3f44');

/** Street lamp or security light: pole, arm and a glowing head. */
export function streetLamp(s, r) {
  const h = dim(s, 'h', 0.3, 5);
  const g = group();
  const pole = look('paint', s.colour ?? '#2f3338', { metal: 0.5 });
  g.add(pillar(0.09, h * 0.04, pole, [0, 0, 0], 20, 0.12));
  g.add(pillar(0.035, h * 0.92, pole, [0, h * 0.04, 0], 16, 0.045));
  const reach = Math.min(h * 0.2, 0.7);
  g.add(bar([0, h * 0.92, 0], [0, h * 0.97, 0], 0.03, pole, 10));
  g.add(bar([0, h * 0.97, 0], [reach, h * 0.99, 0], 0.025, pole, 10));
  g.add(wm(lathe([[0.01, 0], [0.12, 0.02], [0.17, 0.06], [0.09, 0.1],
    [0.02, 0.1]], 24), pole, [reach, h * 0.99 - 0.06, 0]));
  g.add(wm(sph(0.1, 16), glow('#fff1c9'), [reach, h * 0.99 - 0.07, 0]));
  return g;
}

/** Ceiling or pendant lamp: cord, shade and bulb. */
export function pendant(s, r) {
  const h = dim(s, 'h', 0.2, 1.4);
  const w = clamp(Math.min(s.w, s.d), 0.15, 0.6);
  const g = group();
  const m = look('steel', colourOf(r, 'metal'));
  g.add(pillar(0.004, h * 0.6, rubber('#111'), [0, h * 0.4, 0], 6));
  g.add(pillar(0.04, 0.03, m, [0, h - 0.03, 0], 14));
  g.add(wm(lathe([[0.03, 0.12], [w * 0.25, 0.1], [w * 0.5, 0], [w * 0.5, 0.01]],
    32), m, [0, h * 0.4 - 0.12, 0]));
  g.add(wm(sph(0.06, 16), glow(), [0, h * 0.4 - 0.08, 0]));
  return g;
}

/** Torch or flashlight: body tube, head with a lens, a switch. */
export function flashlight(s, r) {
  const L = Math.max(s.w, s.d, s.h);
  const rad = clamp(L * 0.13, 0.015, 0.05);
  const body = s.plastic ? look('plastic', colourOf(r, 'plastic'))
    : look('steel', colourOf(r, 'metal'));
  const g = group();
  const bl = L * 0.7;
  g.add(wm(cyl(rad, rad, bl, 24).rotateZ(R), body, [bl / 2, rad, 0]));
  g.add(wm(cyl(rad * 1.7, rad, L * 0.25, 24).rotateZ(R), body,
    [bl + L * 0.125, rad, 0]));
  g.add(wm(cyl(rad * 1.5, rad * 1.5, 0.004, 24).rotateZ(R),
    glass('#fff6d8', 0.7), [L * 0.99, rad, 0]));
  g.add(slabAt(rad * 0.8, rad * 0.5, rad * 0.5, rubber('#d44'),
    [bl * 0.4, rad * 1.9, 0], 0.004));
  return g;
}

/** Lantern or oil lamp: a base, a glass chimney, a flame, a handle. */
export function lantern(s, r) {
  const h = dim(s, 'h', 0.15, 1);
  const rad = clamp(Math.min(s.w, s.d) / 2, 0.04, 0.2);
  const g = group();
  const frame = s.wood ? look('wood', colourOf(r, 'wood')) : brass();
  g.add(pillar(rad, h * 0.12, frame, [0, 0, 0], 20, rad * 0.8));
  g.add(pillar(rad * 0.85, h * 0.62, glass('#d8ecf0', 0.3),
    [0, h * 0.12, 0], 24));
  g.add(pillar(rad * 0.14, h * 0.2, glow('#ffc86a'), [0, h * 0.14, 0], 10));
  g.add(wm(cyl(rad * 0.4, rad * 1.05, h * 0.1, 20), frame,
    [0, h * 0.79, 0]));
  g.add(wm(torus(rad * 0.7, 0.006, 24, 6), frame, [0, h * 0.9, 0]));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    g.add(bar([Math.cos(a) * rad * 0.88, h * 0.12, Math.sin(a) * rad * 0.88],
      [Math.cos(a) * rad * 0.4, h * 0.74, Math.sin(a) * rad * 0.4], 0.006,
      frame, 6));
  }
  return g;
}

/** Wall torch: a plate, an arm and a burning head. */
export function wallTorch(s, r) {
  const h = dim(s, 'h', 0.3, 0.9);
  const g = group();
  g.add(slabAt(0.1, 0.16, 0.012, iron(), [0, h * 0.15, 0], 0.004));
  g.add(bar([0, h * 0.2, 0.01], [0, h * 0.9, 0.2], 0.022,
    look('wood', '#6f4a2c'), 8));
  g.add(wm(torus(0.04, 0.008, 16, 6).rotateX(R), iron(), [0, h * 0.5, 0.1]));
  g.add(wm(cyl(0.035, 0.05, 0.12, 14), look('fabric', '#2c2420'),
    [0, h * 0.92, 0.21]));
  g.add(wm(sph(0.05, 12), glow('#ff9a3c'), [0, h * 0.99, 0.21]));
  return g;
}

/** Fluorescent or wall light: a long tube in a housing. */
export function tubeLight(s, r) {
  const w = dim(s, 'w', 0.3, 1.5);
  const g = group();
  g.add(slabAt(w, 0.04, 0.1, look('steel', '#c8cdd2'), [0, 0, 0], 0.005));
  g.add(wm(cyl(0.013, 0.013, w * 0.94, 12).rotateZ(R), glow('#f2fbff'),
    [0, 0.045, 0]));
  for (const x of [-1, 1]) {
    g.add(slabAt(0.03, 0.05, 0.04, rubber('#222'),
      [x * w * 0.48, 0.0, 0]));
  }
  return g;
}

/** Search or flood light: a drum lens on a bracket. */
export function searchlight(s, r) {
  const L = Math.max(s.w, s.d, s.h);
  const rad = clamp(L * 0.3, 0.04, 0.2);
  const g = group();
  const body = look('paint', colourOf(r, 'paint'));
  g.add(slabAt(rad * 2.2, 0.03, rad * 1.4, iron(), [0, 0, 0], 0.005));
  g.add(wm(cyl(rad, rad * 0.9, rad * 1.4, 28).rotateX(R), body,
    [0, rad * 1.3, 0]));
  g.add(wm(cyl(rad * 0.9, rad * 0.9, 0.01, 28).rotateX(R),
    glow('#f7fbff'), [0, rad * 1.3, rad * 0.71]));
  g.add(bar([-rad * 0.9, 0.03, 0], [-rad * 1.05, rad * 1.3, 0], 0.01,
    iron(), 6));
  g.add(bar([rad * 0.9, 0.03, 0], [rad * 1.05, rad * 1.3, 0], 0.01,
    iron(), 6));
  return g;
}
