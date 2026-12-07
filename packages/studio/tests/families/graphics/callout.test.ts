import { describe, expect, it } from 'vitest';
import {
  grown, leader, shaken, strokesOf, windows, type Kind,
} from '../../../src/families/graphics/calloutkit';
import { callout, labelBox } from '../../../src/families/graphics/callout';
import { lengthOf } from '../../../src/families/graphics/pathkit';
import { resolveProps } from '../../../src/component';

const T = { x: 400, y: 800, w: 280, h: 120 };
const KINDS: Kind[] = ['circle', 'underline', 'box', 'bracket',
  'highlight', 'crossed-off'];

describe('marks', () => {
  it('pads the target on every side', () => {
    expect(grown(T, 12)).toEqual({ x: 388, y: 788, w: 304, h: 144 });
  });

  it('keeps every mark within the padded box (a little for the lap)', () => {
    const b = grown(T, 12);
    for (const k of KINDS) {
      for (const s of strokesOf(k, b, false)) {
        for (const m of s) {
          for (let i = 0; i < m.v.length; i += 2) {
            expect(m.v[i] as number, k).toBeGreaterThanOrEqual(b.x - 8);
            expect(m.v[i] as number, k).toBeLessThanOrEqual(b.x + b.w + 8);
            expect(m.v[i + 1] as number, k).toBeGreaterThanOrEqual(b.y - 8);
            expect(m.v[i + 1] as number, k)
              .toBeLessThanOrEqual(b.y + b.h + 14);
          }
        }
      }
    }
  });

  it('mirrors the bracket and the underline for right to left', () => {
    const b = grown(T, 12);
    const en = strokesOf('bracket', b, false)[0]?.[0]?.v[0] as number;
    const ar = strokesOf('bracket', b, true)[0]?.[0]?.v[0] as number;
    expect(en).toBeLessThan(b.x + b.w / 2);
    expect(ar).toBeGreaterThan(b.x + b.w / 2);
    const u = strokesOf('underline', b, true)[0]?.[0]?.v[0] as number;
    expect(u).toBe(b.x + b.w);
  });

  it('crosses off with two strokes, one after the other', () => {
    expect(strokesOf('crossed-off', grown(T, 8), false)).toHaveLength(2);
    expect(windows(2)).toEqual([[0, 0.5], [0.5, 1]]);
  });
});

describe('the hand', () => {
  const s = strokesOf('box', grown(T, 12), false);
  it('is the same for the same seed and clean at roughness 0', () => {
    expect(shaken(s, 3, 7)).toEqual(shaken(s, 3, 7));
    expect(shaken(s, 3, 7)).not.toEqual(shaken(s, 3, 8));
    expect(shaken(s, 0, 7)).toEqual(s);
  });

  it('moves a point by no more than the amount', () => {
    const j = shaken(s, 3, 7);
    j[0]?.forEach((m, i) => m.v.forEach((v, q) => {
      const was = s[0]?.[i]?.v[q] as number;
      expect(Math.abs(v - was)).toBeLessThanOrEqual(3);
    }));
  });
});

describe('leader and label', () => {
  it('runs from the mark to the label with an elbow', () => {
    const l = leader([100, 100], [300, 400]);
    expect(l).toHaveLength(4);
    expect(lengthOf(l)).toBeCloseTo(150 + 200 + 150, 6);
  });

  it('keeps the label inside the safe zone', () => {
    const ctx = { canvas: { width: 1080, height: 1920 },
      safe: { top: 269, bottom: 672, left: 65, right: 65 } } as never;
    const pr = resolveProps(callout, { x: 0.9, y: 0.01, w: 0.08, h: 0.03,
      label: { text: 'x', lang: 'en' }, labelSide: 'above' }) as never;
    const b = labelBox(pr, ctx, { x: 900, y: 20, w: 80, h: 40 }, 400, 100);
    expect(b.x).toBeGreaterThanOrEqual(65);
    expect(b.x + b.w).toBeLessThanOrEqual(1080 - 65);
    expect(b.y).toBeGreaterThanOrEqual(269);
  });
});

describe('check', () => {
  const env = { fps: 30, clipFrames: 30, canvas: { width: 1080,
    height: 1920, fps: 30, frames: 30 },
  safe: { top: 0, bottom: 0, left: 0, right: 0 } };
  it('refuses a target off the canvas and a label that comes too late',
    () => {
      const off = callout.check?.(resolveProps(callout, { x: 0.8, y: 0.2,
        w: 0.4, h: 0.1 }) as never, env) ?? [];
      expect(off.join(' ')).toMatch(/runs past the canvas/);
      const late = callout.check?.(resolveProps(callout, { x: 0.2, y: 0.2,
        w: 0.4, h: 0.1, draw: 30 }) as never, env) ?? [];
      expect(late.join(' ')).toMatch(/clip is 30/);
    });
});
