import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import { ellipse } from '../../../src/families/graphics/pathkit';
import {
  between, frameAt, pairOf, polygonD, weightAt, type Timing,
} from '../../../src/families/path-morph/morph';
import { pathMorph } from '../../../src/families/path-morph';
import {
  contourOf, loopLength, matchStart, resample, winding,
} from '../../../src/families/path-morph/resample';

const SQUARE = 'M0 0 L100 0 L100 100 L0 100 Z';
const MARK = 'M0 60 L30 0 L60 40 L90 0 L120 60 L60 120 Z';
const BOX = { x: 100, y: 100, w: 400, h: 400 };
const TM: Timing = { delay: 0, duration: 24, ease: 'standard', back: false };
const dist = (a: readonly number[], b: readonly number[]) =>
  Math.hypot((a[0] as number) - (b[0] as number),
    (a[1] as number) - (b[1] as number));

describe('resample', () => {
  it('gives paths of unequal point count the same count', () => {
    const a = contourOf(SQUARE);
    const b = contourOf(MARK);
    expect(a.length).not.toBe(b.length);
    expect(resample(a, 96)).toHaveLength(96);
    expect(resample(b, 96)).toHaveLength(96);
  });

  it('spaces points equally along the length', () => {
    const r = resample(contourOf(SQUARE), 40);
    const gaps = r.map((q, i) => dist(q, r[(i + 1) % r.length] as never));
    for (const g of gaps) expect(g).toBeCloseTo(10, 6);
    expect(loopLength(r)).toBeCloseTo(400, 6);
  });

  it('keeps the first point and refuses a count under 3', () => {
    expect(resample(contourOf(MARK), 50)[0]).toEqual([0, 60]);
    expect(() => resample(contourOf(MARK), 2)).toThrow(/3 or more/);
  });
});

describe('start point and winding', () => {
  it('turns the second contour to the cheapest start', () => {
    const a = resample(contourOf(SQUARE), 64);
    const b = resample(contourOf(SQUARE), 64);
    const turned = [...b.slice(20), ...b.slice(0, 20)];
    expect(matchStart(a, turned)).toEqual(a);
  });

  it('reverses a contour that winds the other way', () => {
    const a = resample(contourOf(SQUARE), 64);
    const rev = a.slice().reverse();
    expect(winding(a) * winding(rev)).toBeLessThan(0);
    const m = matchStart(a, rev);
    expect(winding(m) * winding(a)).toBeGreaterThan(0);
    m.forEach((q, i) => expect(dist(q, a[i] as never)).toBeLessThan(1e-9));
  });

  it('matches no worse than the unmatched start', () => {
    const a = resample(contourOf(MARK), 96);
    const raw = resample(contourOf(ellipse(BOX).map((m) =>
      `${m.c}${m.v.join(' ')}`).join(' ')), 96);
    const cost = (x: readonly (readonly number[])[]) =>
      x.reduce((s, q, i) => s + dist(q, a[i] as never) ** 2, 0);
    expect(cost(matchStart(a, raw))).toBeLessThanOrEqual(cost(raw));
  });
});

describe('frames', () => {
  const pair = pairOf({ kind: 'path', path: MARK }, { kind: 'circle' },
    BOX, 96);

  it('starts on the first shape and ends on the second', () => {
    expect(frameAt(pair, TM, 0)).toEqual(pair.from);
    expect(frameAt(pair, TM, 24)).toEqual(pair.to);
    expect(frameAt(pair, TM, 99)).toEqual(pair.to);
  });

  it('puts the middle frame between both, point by point', () => {
    const mid = between(pair.from, pair.to, 0.5);
    mid.forEach((q, i) => {
      const a = pair.from[i] as never;
      const b = pair.to[i] as never;
      expect(dist(q, a)).toBeCloseTo(dist(q, b), 9);
      expect(dist(q, a) + dist(q, b)).toBeCloseTo(dist(a, b), 9);
    });
    const half = frameAt(pair, { ...TM, ease: 'linear' }, 12);
    expect(half).toEqual(mid);
  });

  it('returns to the first shape when asked to go back', () => {
    const back = { ...TM, back: true };
    expect(weightAt(back, 24)).toBe(1);
    expect(frameAt(pair, back, 48)).toEqual(pair.from);
    expect(weightAt(back, 12)).toBeCloseTo(weightAt(back, 36), 9);
  });

  it('gives the same frames for the same input', () => {
    const again = pairOf({ kind: 'path', path: MARK }, { kind: 'circle' },
      BOX, 96);
    const run = (pr: typeof pair) =>
      Array.from({ length: 24 }, (_, f) => polygonD(frameAt(pr, TM, f)));
    expect(run(again)).toEqual(run(pair));
  });
});

describe('component', () => {
  const props = (o: Record<string, unknown> = {}) =>
    resolveProps(pathMorph, { fromPath: MARK, ...o }) as never;
  const env = { clipFrames: 60 } as never;

  it('refuses a bad path and a morph longer than its clip', () => {
    const bad = pathMorph.check?.(props({ fromPath: 'm0 0 l5 5' }), env);
    expect(bad?.join(' ')).toMatch(/fromPath.*absolute/);
    const long = pathMorph.check?.(props({ duration: 40, back: true }), env);
    expect(long?.join(' ')).toMatch(/ends at frame 80/);
    expect(pathMorph.check?.(props({ back: true }), env)).toEqual([]);
  });
});
