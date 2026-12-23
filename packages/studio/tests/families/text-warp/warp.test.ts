import { describe, expect, it } from 'vitest';
import {
  KINDS, reachPx, sourceAt, warpPixels, type WarpSpec,
} from '../../../src/families/text-warp/field';

const W = 64;
const H = 40;
const spec = (o: Partial<WarpSpec> = {}): WarpSpec => ({
  kind: 'arc', amount: 0, size: 20, cycles: 1.5, phase: 0.2, w: W, h: H,
  rtl: false, ...o });

/** A block of soft white strokes on transparent, seeded and fixed. */
function block(): Uint8ClampedArray {
  const px = new Uint8ClampedArray(W * H * 4);
  let s = 7;
  for (let i = 0; i < W * H; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const a = s % 3 === 0 ? (s >> 4) % 256 : 0;
    px.set([255, 255, 255, a], i * 4);
  }
  return px;
}

describe('warp 0 is flat text', () => {
  for (const kind of KINDS) {
    it(`${kind} at amount 0 equals the flat block pixel for pixel`, () => {
      const src = block();
      const out = warpPixels(src, spec({ kind }));
      expect(Buffer.from(out).equals(Buffer.from(src))).toBe(true);
    });
  }

  it('reaches nothing at amount 0', () => {
    for (const kind of KINDS) expect(reachPx(kind, 0, 130, 140)).toBe(0);
  });
});

describe('the field', () => {
  it('an arc lifts the middle and leaves the ends', () => {
    const s = spec({ kind: 'arc', amount: 1 });
    const mid = sourceAt(s, W / 2 - 0.5, 10)[1];
    const end = sourceAt(s, 0, 10)[1];
    expect(mid - 10).toBeGreaterThan(10);
    expect(Math.abs(end - 10)).toBeLessThan(2);
  });

  it('a flag is pinned where reading starts, by direction', () => {
    const ltr = sourceAt(spec({ kind: 'flag', amount: 1 }), 0, 10);
    const rtl = sourceAt(spec({ kind: 'flag', amount: 1, rtl: true }),
      W - 1, 10);
    expect(Math.abs(ltr[1] - 10)).toBeLessThan(1);
    expect(Math.abs(rtl[1] - 10)).toBeLessThan(1);
    const far = sourceAt(spec({ kind: 'flag', amount: 1 }), W - 8, 10);
    expect(Math.abs(far[1] - 10)).toBeGreaterThan(2);
  });

  it('a wave travels with phase and repeats each cycle', () => {
    const a = sourceAt(spec({ kind: 'wave', amount: 1, phase: 0 }), 9, 5);
    const b = sourceAt(spec({ kind: 'wave', amount: 1, phase: 0.25 }), 9, 5);
    const c = sourceAt(spec({ kind: 'wave', amount: 1, phase: 1 }), 9, 5);
    expect(Math.abs(a[1] - b[1])).toBeGreaterThan(1);
    expect(c[1]).toBeCloseTo(a[1], 9);
  });

  it('a bulge magnifies the centre and keeps the rim', () => {
    const s = spec({ kind: 'bulge', amount: 1 });
    const near = sourceAt(s, W / 2 + 7.5, H / 2 + 0.5);
    expect(Math.abs(near[0] - (W / 2 + 7.5))).toBeGreaterThan(2);
    expect(sourceAt(s, 0, 0)).toEqual([0, 0]);
  });

  it('is the same on every call', () => {
    const s = spec({ kind: 'wave', amount: 0.7, phase: 0.31 });
    const a = warpPixels(block(), s);
    const b = warpPixels(block(), s);
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
  });
});

describe('moving the pixels', () => {
  it('keeps colour pure at a soft edge (premultiplied weights)', () => {
    const out = warpPixels(block(), spec({ kind: 'wave', amount: 0.8 }));
    for (let i = 0; i < out.length; i += 4) {
      if ((out[i + 3] as number) > 0) {
        expect(out[i]).toBeGreaterThanOrEqual(254);
      }
    }
  });

  it('moves ink without losing or gaining much of it', () => {
    const src = block();
    const sum = (b: Uint8ClampedArray) => b.reduce(
      (t, v, i) => (i % 4 === 3 ? t + v : t), 0);
    const out = warpPixels(src, spec({ kind: 'arc', amount: 0.2 }));
    expect(sum(out) / sum(src)).toBeGreaterThan(0.85);
    expect(sum(out) / sum(src)).toBeLessThan(1.15);
  });

  it('a mid amount lies between flat and the full amount', () => {
    const flat = sourceAt(spec({ kind: 'arc', amount: 0 }), 32, 10)[1];
    const half = sourceAt(spec({ kind: 'arc', amount: 0.5 }), 32, 10)[1];
    const full = sourceAt(spec({ kind: 'arc', amount: 1 }), 32, 10)[1];
    expect(half).toBeGreaterThan(flat);
    expect(half).toBeLessThan(full);
  });

  it('reach grows with amount and size', () => {
    expect(reachPx('wave', 1, 100, 100)).toBeGreaterThan(
      reachPx('wave', 0.5, 100, 100));
    expect(reachPx('arc', 1, 200, 100)).toBeGreaterThan(
      reachPx('arc', 1, 100, 100));
  });
});
