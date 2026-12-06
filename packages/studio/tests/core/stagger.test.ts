import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { stagger } from '../../src/core/stagger';

describe('stagger, one row', () => {
  it('first: start i is each x i', () => {
    const r = stagger({ count: 5, each: 3 });
    expect(r.starts).toEqual([0, 3, 6, 9, 12]);
    expect(r.spread).toBe(12);
  });

  it('last, centre, edges and an index', () => {
    expect(stagger({ count: 4, each: 2, from: 'last' }).frames)
      .toEqual([6, 4, 2, 0]);
    expect(stagger({ count: 5, each: 2, from: 'centre' }).frames)
      .toEqual([4, 2, 0, 2, 4]);
    expect(stagger({ count: 5, each: 2, from: 'edges' }).frames)
      .toEqual([0, 2, 4, 2, 0]);
    expect(stagger({ count: 5, each: 1, from: 1 }).frames)
      .toEqual([1, 0, 1, 2, 3]);
  });

  it('amount sets the total spread whatever the count', () => {
    const r = stagger({ count: 7, amount: 12 });
    expect(r.starts[0]).toBe(0);
    expect(r.starts[6]).toBeCloseTo(12);
    expect(r.spread).toBe(12);
  });

  it('reverse swaps the sides for right-to-left scripts', () => {
    expect(stagger({ count: 4, each: 3, reverse: true }).frames)
      .toEqual([9, 6, 3, 0]);
  });

  it('a curve reshapes the spread, ends stay put', () => {
    const lin = stagger({ count: 6, amount: 15 }).starts;
    const eased = stagger({ count: 6, amount: 15, ease: 'expoOut' }).starts;
    expect(eased[0]).toBe(0);
    expect(eased[5]).toBeCloseTo(15);
    expect((eased[1] as number)).toBeGreaterThan(lin[1] as number);
  });

  it('returns the frame the last item finishes', () => {
    const r = stagger({ count: 4, each: 3, itemLength: 12 });
    expect(r.lastFinish).toBe(9 + 12);
  });

  it('refuses nonsense', () => {
    expect(() => stagger({ count: 0 })).toThrow(RangeError);
    expect(() => stagger({ count: 3, each: 1, amount: 4 })).toThrow();
    expect(() => stagger({ count: 5, grid: { rows: 2, columns: 2 } }))
      .toThrow();
  });
});

describe('random', () => {
  it('is a permutation, the same for the same seed', () => {
    const a = stagger({ count: 9, each: 1, from: 'random', seed: 7 });
    const b = stagger({ count: 9, each: 1, from: 'random', seed: 7 });
    const c = stagger({ count: 9, each: 1, from: 'random', seed: 8 });
    expect(a.frames).toEqual(b.frames);
    expect(a.frames).not.toEqual(c.frames);
    expect([...a.frames].sort((x, y) => x - y))
      .toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('grid', () => {
  const grid = { rows: 2, columns: 3 };
  it('rows by columns, from first, along both axes', () => {
    const r = stagger({ count: 6, each: 1, grid });
    expect(r.starts[0]).toBe(0);
    expect(r.starts[1]).toBeCloseTo(1);
    expect(r.starts[5]).toBeCloseTo(Math.hypot(1, 2));
  });
  it('axis x uses columns only, y rows only', () => {
    expect(stagger({ count: 6, each: 2, grid: { ...grid, axis: 'x' } })
      .frames).toEqual([0, 2, 4, 0, 2, 4]);
    expect(stagger({ count: 6, each: 2, grid: { ...grid, axis: 'y' } })
      .frames).toEqual([0, 0, 0, 2, 2, 2]);
  });
  it('reverse mirrors the columns', () => {
    expect(stagger({
      count: 6, each: 2, reverse: true, grid: { ...grid, axis: 'x' },
    }).frames).toEqual([4, 2, 0, 4, 2, 0]);
  });
  it('centre of a grid is where the first item starts', () => {
    const r = stagger({
      count: 9, each: 3, from: 'centre', grid: { rows: 3, columns: 3 },
    });
    expect(r.starts[4]).toBe(0);
    expect(Math.max(...r.starts)).toBeCloseTo(3 * Math.SQRT2);
  });
});

describe('properties', () => {
  it('starts stay within 0 to the spread', () => {
    fc.assert(fc.property(
      fc.integer({ min: 1, max: 40 }),
      fc.double({ min: 0, max: 20, noNaN: true }),
      fc.constantFrom('first', 'last', 'centre', 'edges', 'random'),
      (n, amount, from) => {
        const r = stagger({ count: n, amount, from, seed: 3 });
        const lo = Math.min(...r.starts);
        const hi = Math.max(...r.starts);
        return lo >= -1e-9 && hi <= amount + 1e-9;
      }));
  });
});
