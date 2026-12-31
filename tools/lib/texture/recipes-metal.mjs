// Metal, glass and carbon recipes.
import {
  material, paint, oklch, PALETTE, mix3, scale3, clamp, sstep,
  vnoise, fbm, worley,
} from './kit.mjs';

const wv = {};

// Long scratches along x: value noise stretched hard in x.
function brush(u, v, s) {
  return 0.5 * vnoise(u, v, 3, 700, s) + 0.3 * vnoise(u, v, 5, 330, s + 1)
    + 0.2 * vnoise(u, v, 9, 150, s + 2);
}

function brushed(id, name, colour, blurb, rough) {
  return material({
    id, name, family: 'metal', bump: 0.004, tileM: 0.6, blurb,
    init(s) {
      return (u, v, o) => {
        const b = brush(u, v, s);
        const tone = fbm(u, v, 3, 3, s + 9);
        paint(o, colour, 0.88 + 0.2 * b + 0.06 * tone);
        o.h = 0.5 + 0.3 * b;
        o.metal = 1;
        o.rough = rough + 0.22 * b + 0.06 * tone;
      };
    },
  });
}

const steel = brushed('steel-brushed', 'Brushed Steel',
  oklch(0.8, 0.005, 257), 'Satin brushed stainless steel, fine lines.',
  0.2);
const brass = brushed('brass-brushed', 'Brushed Brass',
  oklch(0.8, 0.12, 86), 'Satin brushed brass in a warm gold tone.', 0.22);

const copper = material({
  id: 'copper-hammered', name: 'Hammered Copper', family: 'metal',
  bump: 0.03, tileM: 0.5,
  blurb: 'Hand-hammered copper with a faint green patina in the dents.',
  init(s) {
    const cu = oklch(0.74, 0.12, 52);
    const patina = oklch(0.62, 0.07, 175);
    return (u, v, o) => {
      worley(u, v, 11, 11, s, wv, 0.85);
      const dent = sstep(0.62, 0.1, wv.f1);
      const w = fbm(u, v, 6, 4, s + 4);
      const pat = sstep(0.55, 0.8, w) * (0.4 + 0.6 * (1 - dent));
      o.h = clamp(0.35 + 0.5 * dent + 0.05 * wv.id);
      paint(o, mix3(cu, patina, pat * 0.7), 0.85 + 0.2 * wv.id * dent);
      o.metal = 1 - 0.7 * pat;
      o.rough = 0.25 + 0.25 * pat + 0.1 * w;
    };
  },
});

const anodised = material({
  id: 'aluminium-anodised-ink', name: 'Anodised Aluminium', family: 'metal',
  bump: 0.003, tileM: 0.5,
  blurb: 'Bead-blasted anodised aluminium in a deep ink blue.',
  init(s) {
    const c = oklch(0.5, 0.045, 257);
    return (u, v, o) => {
      const g = fbm(u, v, 200, 2, s);
      const tone = fbm(u, v, 4, 3, s + 7);
      paint(o, c, 0.8 + 0.4 * g + 0.15 * tone);
      o.h = 0.5 + 0.2 * g;
      o.metal = 1;
      o.rough = 0.42 + 0.2 * g + 0.08 * tone;
    };
  },
});

const tread = material({
  id: 'steel-tread-plate', name: 'Tread Plate', family: 'metal',
  phase: [0.3 / 8, 0.3 / 8],
  bump: 0.04, tileM: 0.5,
  blurb: 'Diamond tread plate with light scratches.',
  init(s) {
    const c = oklch(0.74, 0.006, 257);
    return (u, v, o) => {
      const F = 8;
      const gx = u * F;
      const gy = v * F;
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const x = gx - i - 0.5;
      const y = gy - j - 0.5;
      const flip = (i + j) % 2 === 0;
      const a = flip ? x : y;
      const b = flip ? y : x;
      const d = Math.hypot(a * 0.9, b * 3.1) * 1.2;
      const bar = sstep(0.62, 0.35, d);
      const sc = brush(v, u, s);
      o.h = 0.2 + 0.6 * bar + 0.05 * sc;
      paint(o, c, 0.8 + 0.25 * sc);
      o.metal = 1;
      o.rough = 0.3 + 0.2 * sc + 0.15 * (1 - bar);
    };
  },
});

const screen = material({
  id: 'mashrabiya-brass-screen', name: 'Mashrabiya Screen', family: 'metal',
  phase: [0.37 / 6, 0.37 / 6],
  bump: 0.05, tileM: 0.8,
  blurb: 'Perforated brass screen with eight-point star openings. '
    + 'Openings are baked dark: there is no alpha map.',
  init(s) {
    const c = oklch(0.78, 0.11, 85);
    return (u, v, o) => {
      const F = 6;
      const p = (u * F) % 1 - 0.5;
      const q = (v * F) % 1 - 0.5;
      const ax = Math.abs(p);
      const ay = Math.abs(q);
      const star = Math.min(Math.max(ax, ay), (ax + ay) * 0.7071);
      const dp = Math.abs(((u * F + 0.5) % 1) - 0.5);
      const dq = Math.abs(((v * F + 0.5) % 1) - 0.5);
      const dia = dp + dq;
      const hole = Math.max(sstep(0.34, 0.31, star),
        sstep(0.2, 0.17, dia));
      const g = brush(u, v, s);
      o.h = 0.9 - 0.9 * hole + 0.05 * g;
      paint(o, c, (0.85 + 0.2 * g) * (1 - 0.97 * hole));
      o.metal = 1 - hole;
      o.rough = 0.3 + 0.2 * g + 0.6 * hole;
      o.ao = 1 - 0.9 * hole;
    };
  },
});

const frost = material({
  id: 'glass-frosted', name: 'Frosted Glass', family: 'glass',
  bump: 0.004, tileM: 0.5,
  blurb: 'Sand-blasted glass: pale body with a mottled satin surface.',
  init(s) {
    const c = scale3(PALETTE.paper, 0.8);
    const tint = oklch(0.86, 0.02, 215);
    return (u, v, o) => {
      const g = fbm(u, v, 220, 2, s);
      const m = fbm(u, v, 7, 4, s + 5);
      paint(o, mix3(c, tint, m * 0.7), 0.92 + 0.1 * g);
      o.h = 0.5 + 0.3 * g;
      o.rough = 0.4 + 0.3 * g + 0.12 * m;
    };
  },
});

const fluted = material({
  id: 'glass-fluted', name: 'Fluted Glass', family: 'glass',
  phase: [0.37 / 20, 0],
  bump: 0.05, tileM: 0.5,
  blurb: 'Reeded glass with rounded vertical flutes and a pale green edge.',
  init() {
    const c = oklch(0.88, 0.03, 190);
    return (u, v, o) => {
      const t = (u * 20) % 1 - 0.5;
      const prof = Math.sqrt(Math.max(0, 1 - 4 * t * t));
      o.h = prof;
      paint(o, c, 0.9 + 0.1 * (1 - prof));
      o.rough = 0.08 + 0.1 * (1 - prof);
    };
  },
});

const carbon = material({
  id: 'carbon-fibre-twill', name: 'Carbon Fibre Twill', family: 'composite',
  phase: [0.37 / 20, 0.37 / 20],
  bump: 0.02, tileM: 0.2,
  blurb: '2x2 twill carbon weave under a clear coat.',
  init(s) {
    const c = oklch(0.2, 0.01, 257);
    return (u, v, o) => {
      const F = 20;
      const gx = u * F;
      const gy = v * F;
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const warp = (i + j) % 4 < 2;
      const t = warp ? gx - i : gy - j;
      const prof = Math.sin(Math.PI * t);
      const fibre = warp ? vnoise(u, v, 4, 600, s) : vnoise(u, v, 600, 4, s);
      const lit = 0.55 + 0.45 * prof;
      o.h = 0.4 + 0.45 * prof * (warp ? 1 : 0.85);
      paint(o, c, (0.7 + 0.6 * fibre) * lit * (warp ? 1.15 : 0.85));
      o.rough = 0.18 + 0.1 * (1 - prof);
    };
  },
});

export const METAL = [steel, brass, copper, anodised, tread, screen, frost,
  fluted, carbon];
