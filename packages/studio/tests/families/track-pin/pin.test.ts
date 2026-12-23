import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import type { Ctx, StudioNode } from '../../../src/node';
import { trackPin } from '../../../src/families/track-pin';
import {
  firstGap, keepInside, pointAt, readPin, toCanvas,
} from '../../../src/families/track-pin/pin';
import { FONTS, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const ctxAt = (frame: number, width = 1080): Ctx => ({ clipId: 'c', frame,
  length: 60, fps: 30, canvas: { width, height: width * 16 / 9, fps: 30,
    frames: 240 }, safe: SAFE, fonts: FONTS, sources: {}, derived: {},
measure: fakeMeasure });

const points = (n: number, lost: number[] = []) => Array.from({ length: n },
  (_, i) => (lost.includes(i) ? null : [300 + 6 * i, 900 + 2 * i]));
const trackOf = (pts: unknown[], width = 1080, height = 1920) =>
  JSON.stringify({ width, height, fps: 30, points: pts });

const pin = (track: string, lang: 'en' | 'ar' = 'en', extra: object = {}) =>
  resolveProps(trackPin, { track, text: { text: lang === 'en' ? 'Marina'
    : 'المرسى', lang }, ...extra }) as never;
const nodes = (pr: never, f: number): StudioNode[] =>
  trackPin.render(pr, ctxAt(f));
const dot = (ns: StudioNode[]) => ns.find((n) => n.key === 'dot');

describe('the stored track', () => {
  it('is read, or refused in words', () => {
    expect('pin' in readPin(trackOf(points(3)))).toBe(true);
    expect(readPin('{nope')).toEqual({ fault: expect.stringMatching(
      /not valid JSON/) });
    expect(readPin(trackOf([]))).toEqual({ fault: expect.stringMatching(
      /"points" list/) });
    expect(readPin(trackOf([[1, 2], [3]]))).toEqual({ fault:
      'point 1 must be [x, y] or null' });
    expect(readPin(JSON.stringify({ width: 0, height: 1, fps: 30,
      points: [[1, 1]] }))).toEqual({ fault:
      'the track needs a positive "width"' });
  });

  it('refuses JSON that is not a track, in words, never throws', () => {
    for (const j of ['null', '7', '"x"', '[]', 'true']) {
      expect(readPin(j)).toEqual({ fault: expect.stringMatching(/track/) });
    }
  });

  it('maps track pixels to canvas pixels', () => {
    const r = readPin(trackOf(points(2), 540, 960));
    expect('pin' in r && toCanvas(r.pin, [100, 50], 1080)).toEqual([200, 100]);
  });
});

describe('the pin applies the stored track', () => {
  it('puts the dot on the stored point of every frame', () => {
    const pr = pin(trackOf(points(60)));
    for (const f of [0, 1, 17, 59]) {
      const d = dot(nodes(pr, f)) as StudioNode;
      const [x, y] = [300 + 6 * f, 900 + 2 * f];
      expect((d.style?.left as number) + (d.style?.width as number) / 2)
        .toBeCloseTo(x, 6);
      expect((d.style?.top as number) + (d.style?.height as number) / 2)
        .toBeCloseTo(y, 6);
    }
  });

  it('scales with the canvas and honours trackFrom', () => {
    const pr = pin(trackOf(points(60)), 'en', { trackFrom: 10 });
    const d = trackPin.render(pr, ctxAt(5, 540))
      .find((n) => n.key === 'dot') as StudioNode;
    expect((d.style?.left as number) + (d.style?.width as number) / 2)
      .toBeCloseTo((300 + 6 * 15) / 2, 6);
  });

  it('draws nothing where the track was lost, and never holds', () => {
    const pr = pin(trackOf(points(60, [20, 21, 22])));
    expect(nodes(pr, 19)).not.toHaveLength(0);
    for (const f of [20, 21, 22]) expect(nodes(pr, f)).toEqual([]);
    expect(nodes(pr, 23)).not.toHaveLength(0);
    expect(nodes(pr, 80)).toEqual([]);
  });

  it('refuses a clip that runs into a lost frame, in words', () => {
    const env = { fps: 30, canvas: ctxAt(0).canvas, safe: SAFE,
      clipFrames: 60 };
    const bad = trackPin.check?.(pin(trackOf(points(60, [30]))), env);
    expect(bad).toEqual([expect.stringMatching(
      /clip frame 30 has no point: the track was lost there/)]);
    const short = trackPin.check?.(pin(trackOf(points(40))), env);
    expect(short?.[0]).toMatch(/clip frame 40 .*the track ends at frame 40/);
    expect(trackPin.check?.(pin(trackOf(points(60))), env)).toEqual([]);
    const wide = trackPin.check?.(pin(trackOf(points(60), 1920, 1080)), env);
    expect(wide?.[0]).toMatch(/different shape/);
  });

  it('finds the first gap from the clip start', () => {
    const r = readPin(trackOf(points(50, [12])));
    expect('pin' in r && firstGap(r.pin, 5, 30)?.frame).toBe(7);
    expect('pin' in r && pointAt(r.pin, 5, 7)).toBeNull();
  });
});

describe('the label', () => {
  const label = (ns: StudioNode[]) =>
    ns.find((n) => n.key === 'label') as StudioNode;
  const edges = (n: StudioNode) => ({ l: n.style?.left as number,
    r: (n.style?.left as number) + (n.style?.width as number),
    t: n.style?.top as number,
    b: (n.style?.top as number) + (n.style?.height as number) });

  it('stays in the safe zone when the point is at a corner', () => {
    for (const pt of [[2, 2], [1078, 2], [2, 1918], [1078, 1918]]) {
      const pr = pin(trackOf([pt]), 'en', { dy: 0 });
      const e = edges(label(nodes(pr, 0)));
      expect(e.l).toBeGreaterThanOrEqual(SAFE.left - 1e-6);
      expect(e.r).toBeLessThanOrEqual(1080 - SAFE.right + 1e-6);
      expect(e.t).toBeGreaterThanOrEqual(SAFE.top - 1e-6);
      expect(e.b).toBeLessThanOrEqual(1920 - SAFE.bottom + 1e-6);
    }
  });

  it('reads right to left for Arabic and is ink', () => {
    const n = label(nodes(pin(trackOf(points(3)), 'ar'), 1));
    expect(n.dir).toBe('rtl');
    expect(n.lang).toBe('ar');
    expect(n.ink).toBe(true);
  });

  it('centres a label wider than the safe zone and shrinks it to fit',
    () => {
      const long = { text: 'A very long place name that cannot fit on '
        + 'one line of this picture at the size asked for', lang: 'en' };
      for (const pt of [[2, 900], [540, 900], [1078, 900]]) {
        const pr = resolveProps(trackPin, { track: trackOf([pt]),
          text: long, dy: 0 }) as never;
        const n = label(nodes(pr, 0));
        const e = edges(n);
        expect(e.l).toBeGreaterThanOrEqual(SAFE.left - 1e-6);
        expect(e.r).toBeLessThanOrEqual(1080 - SAFE.right + 1e-6);
        expect((e.l + e.r) / 2).toBeCloseTo(540, 6);
        expect(n.style?.fontSize as number).toBeLessThan(44);
      }
    });

  it('keeps the size asked for when the label fits', () => {
    const n = label(nodes(pin(trackOf([[540, 900]])), 0));
    expect(n.style?.fontSize).toBe(44);
  });

  it('centres a box that is wider than its range', () => {
    expect(keepInside(0, 1000, 50, 500)).toBe(275);
    expect(keepInside(900, 450, 50, 500)).toBe(275);
  });

  it('keeps a box inside a range', () => {
    expect(keepInside(0, 100, 50, 500)).toBe(100);
    expect(keepInside(900, 100, 50, 500)).toBe(450);
    expect(keepInside(200, 100, 50, 500)).toBe(200);
  });
});
