// Sand, concrete and plaster recipes.
import {
  material, paint, oklch, PALETTE, mix3, scale3, clamp, sstep,
  fbm, worley, TAU,
} from './kit.mjs';

const wv = {};

const ripples = material({
  id: 'desert-sand-ripples', name: 'Desert Sand Ripples', family: 'sand',
  bump: 0.05, tileM: 2,
  blurb: 'Wind-formed ripples in fine desert sand, with loose grain.',
  init(s) {
    const lo = oklch(0.66, 0.09, 62);
    const hi = oklch(0.86, 0.07, 80);
    return (u, v, o) => {
      const w = fbm(u, v, 3, 4, s);
      const ph = TAU * (3 * u + 16 * v + 2.2 * w);
      const rip = 0.5 + 0.5 * Math.sin(ph) - 0.18 * Math.sin(2 * ph);
      const grain = fbm(u, v, 160, 2, s + 6);
      o.h = clamp(0.3 + 0.45 * rip + 0.08 * grain);
      paint(o, mix3(lo, hi, clamp(0.25 + 0.6 * rip + 0.3 * grain)));
      o.rough = 0.92;
    };
  },
});

const dune = material({
  id: 'dune-crest-wind', name: 'Dune Crest', family: 'sand',
  bump: 0.08, tileM: 6,
  blurb: 'Sharp dune crests with faint ripples on the windward side.',
  init(s) {
    const shade = oklch(0.5, 0.1, 50);
    const lit = oklch(0.88, 0.08, 82);
    return (u, v, o) => {
      const w = fbm(u, v, 2, 4, s + 2);
      const ph = 2 * v + u + 0.7 * (w - 0.5);
      const f = ph - Math.floor(ph);
      const face = f < 0.78 ? (f / 0.78) ** 1.4 : (1 - f) / 0.22;
      const rip = 0.5 + 0.5 * Math.sin(TAU * (30 * v + 15 * u + 3 * w));
      const grain = fbm(u, v, 128, 2, s + 9);
      const lee = f >= 0.78 ? 1 : 0;
      o.h = clamp(0.1 + 0.8 * face + 0.025 * rip * (1 - lee)
        + 0.03 * grain);
      paint(o, mix3(lit, shade, lee * 0.6 + 0.2 * (1 - face)),
        0.95 + 0.1 * grain);
      o.rough = 0.93;
    };
  },
});

const concrete = material({
  id: 'concrete-formwork', name: 'Formwork Concrete', family: 'concrete',
  phase: [0.07, 0.07],
  bump: 0.012, tileM: 2,
  blurb: 'Poured concrete with panel joints, tie holes and bug holes.',
  init(s) {
    const base = oklch(0.62, 0.012, 257);
    const dark = oklch(0.5, 0.015, 257);
    return (u, v, o) => {
      const cloud = fbm(u, v, 5, 5, s);
      const fine = fbm(u, v, 90, 2, s + 4);
      worley(u, v, 40, 40, s + 8, wv, 1);
      const pit = wv.id > 0.82 ? sstep(0.2, 0.08, wv.f1) : 0;
      const pu = (u * 2) % 1;
      const pv = (v * 2) % 1;
      const seam = Math.max(sstep(0.012, 0.0, Math.min(pu, 1 - pu)),
        sstep(0.012, 0.0, Math.min(pv, 1 - pv)));
      const tie = sstep(0.022, 0.014, Math.hypot(pu - 0.2, pv - 0.2)
        * 1) + sstep(0.022, 0.014, Math.hypot(pu - 0.8, pv - 0.8));
      o.h = clamp(0.6 + 0.2 * cloud + 0.06 * fine - 0.4 * pit
        - 0.25 * seam - 0.4 * tie);
      paint(o, mix3(base, dark, cloud * 0.8 + 0.5 * pit), 0.92 + 0.1 * fine);
      o.rough = 0.8 + 0.15 * fine - 0.1 * (1 - cloud);
    };
  },
});

const microcement = material({
  id: 'microcement-trowel', name: 'Trowelled Microcement', family: 'concrete',
  bump: 0.006, tileM: 2,
  blurb: 'Seamless trowelled microcement with soft cloudy tone.',
  init(s) {
    const a = oklch(0.78, 0.01, 250);
    const b = oklch(0.66, 0.014, 257);
    return (u, v, o) => {
      const sw = fbm(u, v, 3, 3, s + 5);
      const cloud = fbm(u + 0.2 * sw, v, 4, 5, s);
      const stroke = fbm(u, v, 12, 3, s + 15, 0.55, 3);
      o.h = 0.5 + 0.3 * stroke + 0.1 * cloud;
      paint(o, mix3(a, b, cloud), 0.96 + 0.06 * stroke);
      o.rough = 0.3 + 0.25 * cloud + 0.1 * stroke;
    };
  },
});

const tadelakt = material({
  id: 'plaster-tadelakt', name: 'Polished Plaster', family: 'plaster',
  bump: 0.004, tileM: 2,
  blurb: 'Burnished lime plaster in a paper tint, soft and glossy.',
  init(s) {
    const base = scale3(PALETTE.paper, 0.86);
    const warm = oklch(0.8, 0.03, 80);
    return (u, v, o) => {
      const sw = fbm(u, v, 2, 3, s + 5);
      const cloud = fbm(u + 0.3 * sw, v + 0.2 * sw, 3, 5, s);
      const burn = fbm(u, v, 9, 3, s + 20, 0.6, 5);
      o.h = 0.5 + 0.2 * burn;
      paint(o, mix3(base, warm, cloud), 0.95 + 0.05 * burn);
      o.rough = 0.22 + 0.3 * cloud + 0.12 * burn;
    };
  },
});

const stucco = material({
  id: 'plaster-lime-rough', name: 'Rough Lime Plaster', family: 'plaster',
  bump: 0.03, tileM: 1.5,
  blurb: 'Hand-applied rough lime plaster, as on old coastal walls.',
  init(s) {
    const base = oklch(0.9, 0.012, 85);
    const dust = oklch(0.78, 0.03, 75);
    return (u, v, o) => {
      const big = fbm(u, v, 6, 4, s);
      const lump = 1 - worley(u, v, 22, 22, s + 3, wv, 1).f1;
      const fine = fbm(u, v, 80, 3, s + 9);
      const trowel = fbm(u, v, 5, 3, s + 14, 0.5, 14);
      o.h = clamp(0.3 + 0.35 * big + 0.15 * lump + 0.1 * fine
        + 0.15 * trowel);
      paint(o, mix3(base, dust, clamp(big * 0.7 + 0.4 * (1 - lump))),
        0.94 + 0.1 * fine);
      o.rough = 0.82 + 0.15 * fine;
    };
  },
});

export const GROUND = [ripples, dune, concrete, microcement, tadelakt,
  stucco];
