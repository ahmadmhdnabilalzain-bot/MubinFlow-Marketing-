import { describe, expect, it } from 'vitest';
import { family } from '../../../src/families/stylise';
import { FRAME_BUDGET_MS, LOOKS } from '../../../src/families/stylise/cases';
import { cutTone } from '../../../src/families/stylise/posterise';
import { bayer } from '../../../src/families/stylise/dither';
import { inkShare } from '../../../src/families/stylise/ink-edge';
import { dotRadius } from '../../../src/families/stylise/halftone';
import { resolveFinishProps, type FinishImage } from '../../../src/finish';
import { clone, env, flat, same } from '../finish/kit';

const W = 96;
const H = 128;

/** A picture with tone, colour and edges: a gradient, a disc, a bar. */
function scene(w = W, h = H): FinishImage {
  const img = flat(w, h, 0.2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const g = 0.05 + 0.8 * (x / w);
      const disc = Math.hypot(x - w / 2, y - h / 2) < w / 5;
      img.data[i] = disc ? 0.9 : g;
      img.data[i + 1] = disc ? 0.2 : g * 0.6;
      img.data[i + 2] = y > h * 0.8 ? 0.7 : g * 0.3;
    }
  }
  return img;
}

const run = (look: (typeof LOOKS)[number], img: FinishImage,
  g: Record<string, unknown> = {}, frame = 0): FinishImage =>
  look.step.apply(img, resolveFinishProps(look.step, { ...look.props, ...g }),
    env(frame, img.width, img.height));

const finite = (i: FinishImage): boolean =>
  i.data.every((v) => Number.isFinite(v) && v >= 0 && v <= 1.0001);

describe('the family', () => {
  it('lists four finish steps and no component', () => {
    expect(family.id).toBe('stylise');
    expect(family.finishes.map((f) => f.meta.id)).toEqual(
      ['halftone', 'dither', 'posterise', 'ink-edge']);
    expect(family.components).toHaveLength(0);
    expect(LOOKS.length).toBeGreaterThanOrEqual(8);
  });
});

describe('every look is a pure function of the frame', () => {
  for (const look of LOOKS) {
    it(`${look.id}: same frame in, same frame out; input not shared`, () => {
      const a = run(look, clone(scene()), {}, 7);
      const b = run(look, clone(scene()), {}, 7);
      expect(same(a, b)).toBe(true);
      expect(finite(a)).toBe(true);
      expect(same(a, scene())).toBe(false);
      expect(a.width).toBe(W);
      expect(a.data.length).toBe(W * H * 4);
    });

    it(`${look.id}: strength 0 is the identity`, () => {
      const src = scene();
      expect(same(run(look, clone(src), { strength: 0 }), src)).toBe(true);
    });

    it(`${look.id}: half strength lies between none and full`, () => {
      const src = scene();
      const full = run(look, clone(src));
      const half = run(look, clone(src), { strength: 0.5 });
      for (let k = 0; k < src.data.length; k += 4) {
        const lo = Math.min(src.data[k] as number, full.data[k] as number);
        const hi = Math.max(src.data[k] as number, full.data[k] as number);
        expect(half.data[k] as number).toBeGreaterThanOrEqual(lo - 1e-5);
        expect(half.data[k] as number).toBeLessThanOrEqual(hi + 1e-5);
      }
    });

    it(`${look.id}: a blank frame stays defined`, () => {
      for (const v of [0, 1, 0.5]) {
        const out = run(look, flat(40, 30, v));
        expect(finite(out)).toBe(true);
        expect(out.data.length).toBe(40 * 30 * 4);
      }
      const odd = flat(7, 5, 0.4);
      odd.data[9] = Number.NaN;
      expect(finite(run(look, odd))).toBe(true);
      for (let i = 3; i < flat(40, 30).data.length; i += 4) {
        expect(run(look, flat(40, 30)).data[i]).toBe(1);
      }
    });
  }

  it('a flat frame has no ink lines', () => {
    const edge = LOOKS.find((l) => l.id === 'ink-edge-line');
    const out = run(edge as never, flat(40, 30, 0.6), { flatten: 0 });
    expect(out.data[0]).toBeCloseTo(0.6, 4);
    expect(out.data[(15 * 40 + 20) * 4]).toBeCloseTo(0.6, 4);
  });

  it('only the dither moves with the frame number, and only on boil', () => {
    const dl = LOOKS.find((l) => l.id === 'dither-bayer-duotone');
    const a = run(dl as never, scene(), {}, 0);
    expect(same(a, run(dl as never, scene(), {}, 5))).toBe(true);
    const b = run(dl as never, scene(), { boil: true }, 1);
    expect(same(b, run(dl as never, scene(), { boil: true }, 0))).toBe(false);
    for (const look of LOOKS.filter((l) => l.step !== dl?.step)) {
      expect(same(run(look, scene(), {}, 0), run(look, scene(), {}, 9)))
        .toBe(true);
    }
  });
});

describe('the frame mathematics', () => {
  it('cuts tones to the levels asked, hard or soft', () => {
    const hard = [0, 0.2, 0.26, 0.5, 0.74, 0.76, 1].map(
      (v) => cutTone(v, 5, 0));
    expect(hard).toEqual([0, 0.25, 0.25, 0.5, 0.75, 0.75, 1]);
    for (let v = 0; v <= 1; v += 0.01) {
      const q = cutTone(v, 4, 0.6);
      expect(q).toBeGreaterThanOrEqual(0);
      expect(q).toBeLessThanOrEqual(1);
    }
    expect(cutTone(0.5, 2, 0.6)).toBeCloseTo(0.5, 6);
  });

  it('builds square Bayer screens holding each rank once', () => {
    for (const n of [2, 4, 8]) {
      const m = bayer(n).flat().sort((a, b) => a - b);
      expect(m).toEqual(Array.from({ length: n * n }, (_, k) => k));
    }
  });

  it('makes bigger dots in darker cells and none on white', () => {
    expect(dotRadius(10, 1)).toBe(0);
    expect(dotRadius(10, 0)).toBeCloseTo(7.071, 3);
    expect(dotRadius(10, 0.3)).toBeGreaterThan(dotRadius(10, 0.6));
  });

  it('draws ink only above the threshold', () => {
    expect(inkShare(0.05, 0.1)).toBe(0);
    expect(inkShare(0.1, 0.1)).toBe(0);
    expect(inkShare(1, 0.1)).toBe(1);
    expect(inkShare(0.25, 0.1)).toBeGreaterThan(0);
  });

  it('leaves two tones only in a two-tone dither', () => {
    const dl = LOOKS.find((l) => l.id === 'dither-bayer-duotone');
    const out = run(dl as never, scene());
    const seen = new Set<number>();
    for (let i = 0; i < out.data.length; i += 4) {
      seen.add(Math.round((out.data[i] as number) * 1e4));
    }
    expect(seen.size).toBe(2);
  });

  it('keeps an edge: ink on the disc outline, none on the gradient', () => {
    const el = LOOKS.find((l) => l.id === 'ink-edge-line');
    const src = scene();
    const out = run(el as never, clone(src),
      { flatten: 0, threshold: 0.05 });
    const g = (i: FinishImage, x: number, y: number): number =>
      i.data[(y * W + x) * 4 + 1] as number;
    const rim = Math.round(W / 2 + W / 5);
    const dark = [-2, -1, 0, 1, 2].map(
      (k) => g(src, rim + k, H / 2) - g(out, rim + k, H / 2));
    expect(Math.max(...dark)).toBeGreaterThan(0.1);
    expect(g(out, 10, 10)).toBeCloseTo(g(src, 10, 10), 5);
    expect(g(out, W / 2, H - 2)).toBeCloseTo(g(src, W / 2, H - 2), 5);
  });
});

describe('the frame budget', () => {
  // The cost of a look is the processor time of this thread: a wall clock
  // also counts the wait while the suites beside it use the machine. A
  // busy processor still adds a little, so the best of three rounds is
  // read: a look that is really over the budget is over it in all three.
  const spent = () => {
    const c = process.threadCpuUsage();
    return (c.user + c.system) / 1000;
  };
  type Look = (typeof LOOKS)[number];
  const round = (look: Look, src: ReturnType<typeof scene>) => {
    const t0 = spent();
    for (let f = 0; f < 30; f++) run(look, clone(src), {}, f);
    return (spent() - t0) / 30;
  };
  it('runs 30 frames of every look under the budget', () => {
    const src = scene(540, 960);
    for (const look of LOOKS) {
      let per = round(look, src);
      for (let n = 0; n < 2 && per >= FRAME_BUDGET_MS; n++) {
        per = Math.min(per, round(look, src));
      }
      expect(per, look.id).toBeLessThan(FRAME_BUDGET_MS);
    }
  }, 240000);
});
