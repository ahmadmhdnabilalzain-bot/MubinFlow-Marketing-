// Fabric, wood, leather and cork recipes.
import {
  material, paint, oklch, PALETTE, mix3, clamp, sstep, hash2,
  vnoise, fbm, worley,
} from './kit.mjs';

const wv = {};

// Plain weave on an F by F grid; slub varies each thread's weight.
function weave(F, u, v, s, slub) {
  const gx = u * F;
  const gy = v * F;
  const i = Math.floor(gx);
  const j = Math.floor(gy);
  const over = (i + j) % 2 === 0; // warp over weft when true
  const t = over ? gx - i : gy - j;
  const id = over ? hash2(i % F, 0, s) : hash2(0, j % F, s + 3);
  const k = (over ? i : j) % F;
  const thick = 1 - slub * hash2(k, over ? 1 : 2, s + 8);
  const prof = Math.sin(Math.PI * t) * thick;
  return { prof, id, over };
}

function fabric(id, name, colour, F, slub, blurb, rough) {
  return material({
    id, name, family: 'fabric', bump: 0.03, tileM: 0.3, blurb,
    phase: [0.3 / F, 0.3 / F],
    init(s) {
      return (u, v, o) => {
        const w = weave(F, u, v, s, slub);
        const fuzz = fbm(u, v, 220, 2, s + 4);
        const tone = 0.85 + 0.3 * w.id;
        paint(o, colour, tone * (0.5 + 0.5 * w.prof) * (0.9 + 0.2 * fuzz));
        o.h = 0.25 + 0.6 * w.prof + 0.1 * fuzz;
        o.rough = rough + 0.1 * fuzz;
        o.ao = 0.55 + 0.45 * w.prof;
      };
    },
  });
}

const canvas = fabric('fabric-canvas-ecru', 'Ecru Canvas',
  oklch(0.86, 0.025, 88), 48,
  0.15, 'Tight plain-weave cotton canvas in ecru.', 0.88);
const linen = fabric('fabric-linen-oat', 'Oat Linen',
  oklch(0.76, 0.03, 80), 32,
  0.5, 'Loose linen with slubs and uneven threads.', 0.92);
const inkCanvas = fabric('fabric-twill-ink', 'Ink Weave',
  PALETTE.ink2, 40, 0.25,
  'Dense woven upholstery cloth in MubinFlow ink.', 0.85);

const velvet = material({
  id: 'fabric-velvet-ink', name: 'Ink Velvet', family: 'fabric',
  bump: 0.012, tileM: 0.4,
  blurb: 'Short-pile velvet in deep ink, with brushed pile marks.',
  init(s) {
    const c = oklch(0.3, 0.05, 257);
    return (u, v, o) => {
      const pile = fbm(u, v, 300, 2, s);
      const brushd = fbm(u + 0.1 * fbm(u, v, 3, 3, s + 5), v, 6, 3, s + 9,
        0.5, 18);
      paint(o, c, 0.55 + 0.7 * brushd + 0.3 * pile);
      o.h = 0.5 + 0.3 * pile + 0.1 * brushd;
      o.rough = 0.97;
      o.ao = 0.7 + 0.3 * pile;
    };
  },
});

// Boards laid along u; each board has its own grain and tone.
function planks(id, name, cols, rows, blurb) {
  return material({
    id, name, family: 'wood', bump: 0.012, tileM: 1.2, blurb,
    phase: [0, 0.5 / rows],
    init(s) {
      return (u, v, o) => {
        const bv = v * rows;
        const row = Math.floor(bv) % rows;
        const lv = bv - Math.floor(bv);
        const j1 = 0.1 + 0.3 * hash2(row, 1, s);
        const j2 = j1 + 0.35 + 0.15 * hash2(row, 2, s);
        const uf = u - Math.floor(u);
        const piece = uf >= j1 && uf < j2 ? 0 : 1;
        const bs = s + 100 + (row * 3 + piece) * 7;
        const w = fbm(u, v, 3, 3, bs);
        const ring = (lv * 3.2 + 2.4 * w + hash2(row, piece, s) * 5) % 1;
        const r2 = Math.min(ring, 1 - ring) * 2;
        const pore = vnoise(u, v, 4, 480, bs + 3);
        const tone = 0.8 + 0.4 * hash2(row, piece, s + 9);
        paint(o, mix3(cols[0], cols[1], r2 * 0.8 + 0.3 * pore), tone);
        const edge = sstep(0.0, 0.03, lv) * sstep(1.0, 0.97, lv);
        const gap = Math.min(edge,
          sstep(0.0, 0.004, Math.abs(uf - j1)),
          sstep(0.0, 0.004, Math.abs(uf - j2)));
        o.h = (0.55 + 0.1 * r2 - 0.1 * pore) * gap;
        o.r *= 0.4 + 0.6 * gap;
        o.g *= 0.4 + 0.6 * gap;
        o.b *= 0.4 + 0.6 * gap;
        o.rough = 0.45 + 0.2 * pore;
        o.ao = 0.4 + 0.6 * gap;
      };
    },
  });
}

const oak = planks('wood-oak-planks', 'Oak Planks',
  [oklch(0.68, 0.07, 72), oklch(0.55, 0.08, 62)], 6,
  'Wide oak floor boards with open grain and tight joints.');
const walnut = planks('wood-walnut-planks', 'Walnut Planks',
  [oklch(0.4, 0.05, 50), oklch(0.28, 0.05, 42)], 5,
  'Dark walnut boards with flowing grain.');

const palm = material({
  id: 'wood-date-palm-trunk', name: 'Date Palm Trunk', family: 'wood',
  phase: [0.07, 0.11],
  bump: 0.06, tileM: 1,
  blurb: 'Date palm trunk, fibrous, with diamond leaf-base scars.',
  init(s) {
    const a = oklch(0.5, 0.05, 60);
    const b = oklch(0.32, 0.04, 50);
    return (u, v, o) => {
      const F = 5;
      const p = (u + v) * F;
      const q = (u - v) * F;
      const dx = Math.abs((p % 1 + 1) % 1 - 0.5) * 2;
      const dy = Math.abs((q % 1 + 1) % 1 - 0.5) * 2;
      const boss = sstep(1.0, 0.25, Math.max(dx, dy));
      const fibre = fbm(u, v, 120, 3, s, 0.55, 6);
      o.h = clamp(0.2 + 0.55 * boss + 0.25 * fibre);
      paint(o, mix3(b, a, 0.3 + 0.5 * boss + 0.4 * fibre));
      o.rough = 0.88;
      o.ao = 0.4 + 0.6 * boss;
    };
  },
});

function leather(id, name, colour, blurb, rough) {
  return material({
    id, name, family: 'leather', bump: 0.02, tileM: 0.3, blurb,
    init(s) {
      return (u, v, o) => {
        const w = 0.012 * (fbm(u, v, 8, 3, s + 5) - 0.5);
        worley(u + w, v + w, 56, 56, s, wv, 0.95);
        const crease = sstep(0.0, 0.16, wv.f2 - wv.f1);
        const wr = fbm(u, v, 5, 4, s + 8);
        o.h = 0.2 + 0.6 * crease + 0.1 * wr;
        paint(o, colour, (0.7 + 0.35 * crease) * (0.88 + 0.24 * wr));
        o.rough = rough + 0.2 * (1 - crease) + 0.1 * wr;
        o.ao = 0.5 + 0.5 * crease;
      };
    },
  });
}

const tan = leather('leather-tan-grain', 'Tan Leather',
  oklch(0.55, 0.1, 60),
  'Full-grain tan leather with a pebbled surface.', 0.38);
const inkLeather = leather('leather-ink-grain', 'Ink Leather',
  oklch(0.28, 0.035, 257),
  'Pebbled leather in a deep ink tone with a soft sheen.', 0.42);

const cork = material({
  id: 'cork-granulated', name: 'Natural Cork', family: 'organic',
  bump: 0.03, tileM: 0.4,
  blurb: 'Granulated cork board, tan with darker flecks.',
  init(s) {
    const a = oklch(0.66, 0.08, 68);
    const b = oklch(0.46, 0.07, 55);
    return (u, v, o) => {
      worley(u, v, 38, 38, s, wv, 1);
      const grain = fbm(u, v, 100, 2, s + 6);
      const pit = sstep(0.12, 0.04, wv.f1) * (wv.id > 0.7 ? 1 : 0);
      o.h = clamp(0.5 + 0.25 * (wv.id - 0.5) - 0.4 * pit + 0.1 * grain);
      paint(o, mix3(a, b, clamp(wv.id * 0.9 + 0.5 * pit)),
        0.85 + 0.3 * grain);
      o.rough = 0.85;
      o.ao = 1 - 0.5 * pit;
    };
  },
});

export const CRAFT = [canvas, linen, inkCanvas, velvet, oak, walnut, palm,
  tan, inkLeather, cork];
