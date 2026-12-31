// Ceramic tile and mosaic recipes.
import {
  material, paint, oklch, PALETTE, mix3, sstep, hash2,
  fbm, TAU,
} from './kit.mjs';

const GROUT = oklch(0.8, 0.008, 250);

// Glaze tone for one tile: a pick from a small list plus a wobble.
function glaze(cols, id, wob) {
  const k = Math.floor(id * cols.length) % cols.length;
  const c = cols[k];
  return [c[0] * (0.88 + 0.24 * wob), c[1] * (0.88 + 0.24 * wob),
    c[2] * (0.88 + 0.24 * wob)];
}

// Square tiles, F per side, with a rounded edge and a grout line.
function squares(spec) {
  const { F, gap, cols, rough, crackle } = spec;
  return material({
    ...spec.mat,
    init(s) {
      return (u, v, o) => {
        const gx = u * F;
        const gy = v * F;
        const i = Math.floor(gx);
        const j = Math.floor(gy);
        const x = Math.abs(gx - i - 0.5) * 2;
        const y = Math.abs(gy - j - 0.5) * 2;
        const e = Math.max(x, y);
        const body = sstep(1 - gap, 1 - gap - 0.06, e);
        const dome = sstep(1 - gap, 0.5, e);
        const id = hash2(i % F, j % F, s);
        const cr = fbm(u, v, 24, 3, s + 5);
        const g = glaze(cols, id, cr * crackle + (1 - crackle) * 0.5);
        const gr = fbm(u, v, 200, 2, s + 2);
        paint(o, mix3(GROUT, g, body), 0.95 + 0.1 * gr * (1 - body));
        o.h = 0.2 + 0.6 * body + 0.2 * dome * body;
        o.rough = body * (rough + 0.1 * cr) + (1 - body) * 0.9;
        o.ao = 0.5 + 0.5 * body;
      };
    },
  });
}

const blue = oklch(0.46, 0.09, 257);
const blue2 = oklch(0.52, 0.1, 252);
const zellige = squares({
  F: 6, gap: 0.06, cols: [blue, blue2, oklch(0.42, 0.08, 262)],
  rough: 0.14, crackle: 1,
  mat: {
    id: 'tile-zellige-blue', name: 'Zellige Tile, Ink Blue',
    family: 'tile', bump: 0.02, tileM: 0.6,
    phase: [0.3 / 6, 0.3 / 6],
    blurb: 'Square hand-glazed tiles with uneven tone and a soft edge.',
  },
});
const paperTile = squares({
  F: 4, gap: 0.03, cols: [oklch(0.93, 0.01, 90), oklch(0.9, 0.012, 85)],
  rough: 0.2, crackle: 0.4,
  mat: {
    id: 'tile-ceramic-paper', name: 'Ceramic Tile, Paper',
    family: 'tile', bump: 0.012, tileM: 1.2,
    phase: [0.3 / 4, 0.3 / 4],
    blurb: 'Large matt-gloss ceramic tiles in warm paper white.',
  },
});

const hex = material({
  id: 'tile-hexagon-ink', name: 'Hexagon Tile', family: 'tile',
  bump: 0.02, tileM: 0.6, phase: [0.2 / 12, 0],
  blurb: 'Hexagonal glazed tiles in ink, paper and gold.',
  init(s) {
    const cols = [PALETTE.ink2, oklch(0.9, 0.01, 90), PALETTE.ink,
      oklch(0.78, 0.12, 88), oklch(0.5, 0.06, 257)];
    const FX = 12;
    const FY = 7;
    const R3 = Math.sqrt(3);
    return (u, v, o) => {
      const x = u * FX;
      const y = v * FY;
      const ax = Math.floor(x) + 0.5;
      const ay = Math.floor(y) + 0.5;
      const bx = Math.floor(x + 0.5);
      const by = Math.floor(y + 0.5);
      const da = Math.hypot(x - ax, (y - ay) * R3);
      const db = Math.hypot(x - bx, (y - by) * R3);
      const useA = da < db;
      const cx = useA ? ax : bx;
      const cy = useA ? ay : by;
      const px = Math.abs(x - cx);
      const py = Math.abs(y - cy) * R3;
      const d = Math.max(px, px * 0.5 + py * 0.866) * 2;
      const body = sstep(0.96, 0.9, d);
      const id = hash2(Math.floor(cx * 2) % (FX * 2),
        Math.floor(cy * 2) % (FY * 2), s);
      const cr = fbm(u, v, 24, 3, s + 5);
      const g = glaze(cols, id, cr);
      paint(o, mix3(GROUT, g, body), 1);
      o.h = 0.2 + 0.7 * body + 0.1 * sstep(0.9, 0.4, d) * body;
      o.rough = body * (0.16 + 0.1 * cr) + (1 - body) * 0.9;
      o.ao = 0.5 + 0.5 * body;
    };
  },
});

const mosaic = material({
  id: 'tile-mosaic-gold-ink', name: 'Glass Mosaic', family: 'tile',
  bump: 0.02, tileM: 0.4, phase: [0.3 / 40, 0.3 / 40],
  blurb: 'Small glass tesserae in ink, slate, paper and gold.',
  init(s) {
    const cols = [PALETTE.ink2, oklch(0.4, 0.07, 257), PALETTE.ink,
      oklch(0.82, 0.14, 88), oklch(0.9, 0.01, 90), oklch(0.55, 0.06, 257)];
    const F = 40;
    return (u, v, o) => {
      const gx = u * F;
      const gy = v * F;
      const i = Math.floor(gx);
      const j = Math.floor(gy);
      const x = Math.abs(gx - i - 0.5) * 2;
      const y = Math.abs(gy - j - 0.5) * 2;
      const e = Math.max(x, y);
      const body = sstep(0.93, 0.85, e);
      const id = hash2(i % F, j % F, s);
      const wob = hash2(i % F, j % F, s + 4);
      const sheen = 0.5 + 0.5 * Math.sin(TAU * (gx * 0.5 + gy * 0.25 + id));
      paint(o, mix3(GROUT, glaze(cols, id, wob), body), 0.9 + 0.2 * sheen);
      o.h = 0.2 + 0.7 * body + 0.1 * (1 - e) * body;
      o.rough = body * (0.1 + 0.15 * wob) + (1 - body) * 0.9;
      o.ao = 0.4 + 0.6 * body;
      o.metal = 0;
    };
  },
});

export const TILE = [zellige, paperTile, hex, mosaic];
