import { describe, expect, it } from 'vitest';
import { DUBAI, DUBAI_AR } from '../../../src/families/write-on/cases';
import { contoursOf, type Contour } from
  '../../../src/families/write-on/outline';
import {
  dirOf, drawnAt, edgeOpacity, fillOf, ranksOf, readingOrder, sweepBox,
  traceOf,
} from '../../../src/families/write-on/reveal';

const box = (x0: number, x1: number): Contour =>
  ({ d: '', x0, x1, y0: 0, y1: 1 });
const row = [box(0, 10), box(20, 30), box(40, 50)];

describe('reading order', () => {
  it('runs left to right for Latin and right to left for Arabic', () => {
    expect(dirOf('en')).toBe('ltr');
    expect(dirOf('ar')).toBe('rtl');
    expect(readingOrder(row, 'ltr')).toEqual([0, 1, 2]);
    expect(readingOrder(row, 'rtl')).toEqual([2, 1, 0]);
    expect(ranksOf(row, 'rtl')).toEqual([2, 1, 0]);
  });

  it('puts the right-most shape of the Arabic word first', () => {
    const cs = contoursOf(DUBAI_AR.d);
    const first = cs[readingOrder(cs, 'rtl')[0] as number] as Contour;
    const last = cs[readingOrder(cs, 'rtl').at(-1) as number] as Contour;
    expect((first.x0 + first.x1) / 2).toBeGreaterThan((last.x0 + last.x1) / 2);
    const en = contoursOf(DUBAI.d);
    const e0 = en[readingOrder(en, 'ltr')[0] as number] as Contour;
    expect((e0.x0 + e0.x1) / 2).toBeLessThan(DUBAI.width / 2);
  });

  it('is stable for shapes level with each other', () => {
    const level = [box(0, 10), box(0, 10), box(0, 10)];
    expect(readingOrder(level, 'rtl')).toEqual([0, 1, 2]);
  });
});

describe('the sweep', () => {
  it('starts at the right edge for Arabic and grows leftward', () => {
    expect(sweepBox('rtl', 0.25, 100)).toEqual({ x: 75, w: 25 });
    expect(sweepBox('rtl', 1, 100)).toEqual({ x: 0, w: 100 });
    expect(sweepBox('ltr', 0.25, 100)).toEqual({ x: 0, w: 25 });
    expect(sweepBox('ltr', 0, 100).w).toBe(0);
  });
});

describe('the trace', () => {
  it('draws shapes in rank order and every one ends at 1', () => {
    for (const n of [1, 2, 5, 30]) {
      for (let r = 0; r < n; r++) {
        expect(drawnAt(r, n, 0)).toBeLessThanOrEqual(drawnAt(r, n, 0.5));
        expect(drawnAt(r, n, 1)).toBe(1);
      }
    }
    expect(drawnAt(0, 5, 0.2)).toBeGreaterThan(drawnAt(4, 5, 0.2));
    expect(drawnAt(4, 5, 0)).toBe(0);
  });

  it('never goes back and is calm between samples', () => {
    let last = 0;
    for (let i = 0; i <= 200; i++) {
      const v = drawnAt(2, 6, i / 200);
      expect(v).toBeGreaterThanOrEqual(last);
      expect(v - last).toBeLessThan(0.1);
      last = v;
    }
  });

  it('leads the fill, and the edge is gone when the writing ends', () => {
    expect(traceOf(0.75)).toBe(1);
    expect(fillOf(0.75)).toBeLessThan(1);
    expect(fillOf(0.25)).toBe(0);
    expect(fillOf(1)).toBe(1);
    expect(edgeOpacity(0.5)).toBe(1);
    expect(edgeOpacity(1)).toBe(0);
  });
});
