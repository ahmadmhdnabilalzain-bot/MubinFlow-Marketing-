// Stone, marble and terrazzo recipes (all procedural, all ours).
import {
  material, paint, oklch, PALETTE, mix3, scale3, clamp, sstep,
  hash2, fbm, ridged, worley, TAU,
} from './kit.mjs';

const wv = {};

const limestone = material({
  id: 'limestone-honed', name: 'Honed Limestone', family: 'stone',
  bump: 0.012, tileM: 1.2,
  blurb: 'Soft sand-toned limestone with fine pores, as in majlis '
    + 'floors and cladding.',
  init(s) {
    const base = oklch(0.84, 0.035, 82);
    const dark = oklch(0.7, 0.045, 76);
    return (u, v, o) => {
      const cloud = fbm(u, v, 4, 5, s);
      const grain = fbm(u, v, 64, 2, s + 3);
      worley(u, v, 48, 48, s + 9, wv, 1);
      const pore = wv.f1 < 0.16 && wv.id > 0.55 ? 1 : 0;
      o.h = 0.55 + 0.25 * cloud + 0.1 * grain - 0.3 * pore;
      paint(o, mix3(base, dark, sstep(0.35, 0.75, cloud) * 0.6
        + pore * 0.5), 0.92 + 0.16 * grain);
      o.rough = 0.62 + 0.2 * cloud - 0.1 * pore;
    };
  },
});

const travertine = material({
  id: 'travertine-banded', name: 'Banded Travertine', family: 'stone',
  bump: 0.02, tileM: 1.2,
  blurb: 'Cream travertine with long horizontal bands and open pores.',
  init(s) {
    const cream = oklch(0.88, 0.03, 85);
    const tan = oklch(0.72, 0.06, 70);
    return (u, v, o) => {
      const w = fbm(u, v, 3, 4, s);
      const band = 0.5 + 0.5 * Math.sin(TAU * (7 * v + 1.4 * w));
      worley(u, v, 10, 60, s + 2, wv, 1);
      const pore = sstep(0.42, 0.2, wv.f1) * (wv.id > 0.45 ? 1 : 0);
      const fine = fbm(u, v, 96, 2, s + 7);
      o.h = 0.6 + 0.12 * band + 0.1 * fine - 0.45 * pore;
      paint(o, mix3(cream, tan, band * 0.55 + 0.25 * w), 0.95 + 0.1 * fine);
      scaleDark(o, pore * 0.45);
      o.rough = 0.5 + 0.2 * band + 0.25 * pore;
    };
  },
});

function scaleDark(o, k) {
  o.r *= 1 - k;
  o.g *= 1 - k;
  o.b *= 1 - k;
}

const granite = material({
  id: 'granite-grey', name: 'Polished Grey Granite', family: 'stone',
  bump: 0.004, tileM: 0.8,
  blurb: 'Fine-grained polished granite with salt-and-pepper flecks.',
  init(s) {
    const cols = [oklch(0.25, 0.01, 257), oklch(0.82, 0.01, 80),
      oklch(0.55, 0.015, 257), oklch(0.4, 0.02, 30)];
    return (u, v, o) => {
      worley(u, v, 110, 110, s, wv, 1);
      const k = Math.floor(wv.id * 4);
      const tone = fbm(u, v, 6, 3, s + 4);
      paint(o, mix3(cols[k], cols[2], 0.62), 0.85 + 0.3 * tone);
      o.h = 0.5 + 0.04 * wv.id + 0.05 * tone;
      o.rough = 0.22 + 0.12 * wv.f1 + 0.1 * (k === 1 ? 1 : 0);
    };
  },
});

const jebel = material({
  id: 'jebel-rock-face', name: 'Jebel Rock Face', family: 'stone',
  bump: 0.07, tileM: 2,
  blurb: 'Cracked mountain rock in the colours of the Hajar range.',
  init(s) {
    const a = oklch(0.52, 0.03, 60);
    const b = oklch(0.36, 0.025, 50);
    const c = oklch(0.66, 0.05, 70);
    return (u, v, o) => {
      const r = ridged(u, v, 3, 5, s);
      const wu = u + 0.05 * (fbm(u, v, 4, 3, s + 60) - 0.5);
      const wvv = v + 0.05 * (fbm(u, v, 4, 3, s + 61) - 0.5);
      worley(wu, wvv, 7, 7, s + 3, wv, 1);
      const crack = sstep(0.14, 0.02, wv.f2 - wv.f1);
      const grain = fbm(u, v, 50, 3, s + 8);
      o.h = clamp(0.25 + 0.6 * r + 0.2 * wv.id - 0.35 * crack
        + 0.06 * grain);
      const t = clamp(r * 1.3 - 0.2 + 0.3 * (wv.id - 0.5));
      paint(o, mix3(mix3(b, a, t), c, sstep(0.6, 0.9, grain) * 0.4));
      scaleDark(o, crack * 0.6);
      o.rough = 0.85 + 0.12 * grain;
    };
  },
});

const sandstone = material({
  id: 'sandstone-strata', name: 'Sandstone Strata', family: 'stone',
  bump: 0.03, tileM: 1.5,
  blurb: 'Layered desert sandstone with wind-worn bedding lines.',
  init(s) {
    const lo = oklch(0.62, 0.09, 55);
    const hi = oklch(0.82, 0.07, 72);
    return (u, v, o) => {
      const w = fbm(u, v, 3, 4, s);
      const fine = 0.5 + 0.5 * Math.sin(TAU * (22 * v + 2.5 * w));
      const coarse = 0.5 + 0.5 * Math.sin(TAU * (5 * v + 1.2 * w + 0.3));
      const grain = fbm(u, v, 128, 2, s + 6);
      o.h = 0.4 + 0.25 * coarse + 0.12 * fine + 0.1 * grain;
      paint(o, mix3(lo, hi, 0.5 * coarse + 0.3 * fine + 0.2 * grain),
        0.93 + 0.12 * grain);
      o.rough = 0.9;
    };
  },
});

function veins(u, v, s, f, sharp) {
  const wx = fbm(u, v, 3, 4, s);
  const wy = fbm(u, v, 3, 4, s + 40);
  const n = fbm(u + 0.35 * (wx - 0.5), v + 0.35 * (wy - 0.5), f, 4, s + 9);
  return (1 - Math.abs(2 * n - 1)) ** sharp;
}

const marbleWhite = material({
  id: 'marble-white-veined', name: 'White Veined Marble', family: 'marble',
  bump: 0.003, tileM: 1.2,
  blurb: 'Polished white marble with soft grey veining.',
  init(s) {
    const white = scale3(PALETTE.paper, 0.97);
    const grey = oklch(0.55, 0.01, 257);
    return (u, v, o) => {
      const main = veins(u, v, s, 2, 12);
      const hair = veins(u, v, s + 77, 5, 22) * 0.5;
      const cloud = fbm(u, v, 5, 4, s + 3);
      const t = clamp(main * 0.9 + hair);
      paint(o, mix3(white, grey, t * 0.7 + 0.06 * cloud));
      o.h = 0.5 + 0.02 * cloud;
      o.rough = 0.1 + 0.08 * t + 0.04 * cloud;
    };
  },
});

const marbleNero = material({
  id: 'marble-nero-gold', name: 'Black Marble, Gold Vein', family: 'marble',
  bump: 0.003, tileM: 1.2,
  blurb: 'Deep ink marble with thin gold veins that read as metal.',
  init(s) {
    const black = scale3(PALETTE.ink, 0.8);
    const gold = oklch(0.8, 0.13, 88);
    const white = oklch(0.8, 0.005, 257);
    return (u, v, o) => {
      const gv = veins(u, v, s, 3, 60);
      const wv2 = veins(u, v, s + 50, 4, 30) * 0.5;
      const cloud = fbm(u, v, 6, 4, s + 3);
      const isGold = sstep(0.3, 0.55, gv);
      paint(o, mix3(mix3(black, white, wv2 * 0.55 + 0.1 * cloud),
        gold, isGold));
      o.h = 0.5 + 0.02 * cloud + 0.03 * isGold;
      o.metal = isGold * 0.85;
      o.rough = 0.12 + 0.2 * isGold + 0.05 * cloud;
    };
  },
});

function terrazzo(id, name, ground, chips, blurb) {
  return material({
    id, name, family: 'terrazzo', bump: 0.012, tileM: 1,
    blurb,
    init(s) {
      return (u, v, o) => {
        const base = fbm(u, v, 8, 3, s + 21);
        paint(o, ground, 0.92 + 0.12 * base);
        o.h = 0.5;
        o.rough = 0.32 + 0.08 * base;
        for (let L = 0; L < 3; L++) {
          const f = [9, 17, 31][L];
          worley(u, v, f, f, s + L * 13, wv, 0.9);
          const ang = Math.atan2(v - wv.cy, u - wv.cx);
          const edge = 0.2 + 0.18 * hash2(f, f, s + L)
            + 0.05 * Math.sin(ang * 2 + wv.id * TAU)
            + 0.04 * Math.sin(ang * 5 + wv.id * 40);
          if (wv.id > 0.35 && wv.f1 < edge * (L ? 0.7 : 1)) {
            paint(o, chips[Math.floor(wv.id * 97) % chips.length],
              0.9 + 0.2 * hash2(f, 3, s));
            o.h = 0.56 + 0.04 * L;
            o.rough = 0.2;
          }
        }
      };
    },
  });
}

const terrazzoWarm = terrazzo('terrazzo-paper', 'Terrazzo, Paper Ground',
  scale3(PALETTE.paper, 0.9), [PALETTE.ink2, PALETTE.mark,
    oklch(0.7, 0.02, 257), oklch(0.5, 0.05, 257), PALETTE.text3],
  'Light terrazzo in the MubinFlow palette: ink, gold and slate chips.');
const terrazzoInk = terrazzo('terrazzo-ink', 'Terrazzo, Ink Ground',
  scale3(PALETTE.ink2, 1.1), [PALETTE.paper, PALETTE.mark,
    PALETTE.onInk2, oklch(0.5, 0.06, 257), oklch(0.85, 0.05, 90)],
  'Dark terrazzo in the MubinFlow palette: paper and gold on ink.');

export const STONE = [limestone, travertine, granite, jebel, sandstone,
  marbleWhite, marbleNero, terrazzoWarm, terrazzoInk];
