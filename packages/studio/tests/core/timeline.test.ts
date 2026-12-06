import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  readingFrames, readingSeconds, solveTimeline, type Item,
} from '../../src/core/timeline';

const ev = (id: string, length: number, more: object = {}): Item =>
  ({ kind: 'event', id, length, ...more }) as Item;

describe('layout', () => {
  it('a plain sequence runs end to start', () => {
    const r = solveTimeline([ev('a', 10), ev('b', 6), ev('c', 4)]);
    expect(r.events.map((e) => [e.from, e.to]))
      .toEqual([[0, 10], [10, 16], [16, 20]]);
    expect(r.total).toBe(20);
  });

  it('overlap is a share of the previous event', () => {
    const r = solveTimeline([ev('a', 20), ev('b', 10, { overlap: 25 })]);
    expect(r.events[1]).toMatchObject({ from: 15, to: 25 });
    expect(r.total).toBe(25);
  });

  it('offset starts after the previous start', () => {
    const r = solveTimeline([ev('a', 20), ev('b', 10, { offset: 4 })]);
    expect(r.events[1]).toMatchObject({ from: 4, to: 14 });
    expect(r.total).toBe(20);
  });

  it('holds and labels', () => {
    const r = solveTimeline([
      ev('a', 10), { kind: 'hold', id: 'h', length: 5 },
      { kind: 'label', name: 'turn' }, ev('b', 8),
      ev('c', 6, { at: { label: 'turn', plus: 2 } }),
    ]);
    expect(r.labels).toEqual({ turn: 15 });
    expect(r.events.find((e) => e.id === 'h')).toMatchObject(
      { kind: 'hold', from: 10, to: 15 });
    expect(r.events.find((e) => e.id === 'c')).toMatchObject({ from: 17 });
    expect(r.total).toBe(23);
  });

  it('parallel children start together; the longest sets the end', () => {
    const r = solveTimeline([
      ev('a', 6),
      { kind: 'parallel', children: [ev('x', 12), ev('y', 20), ev('z', 3)] },
      ev('b', 4),
    ]);
    expect(r.events.filter((e) => ['x', 'y', 'z'].includes(e.id))
      .map((e) => e.from)).toEqual([6, 6, 6]);
    expect(r.events.find((e) => e.id === 'b')).toMatchObject({ from: 26 });
  });

  it('refuses a bad overlap, a lone offset and duplicate ids', () => {
    expect(() => solveTimeline([ev('a', 5, { overlap: 20 })])).toThrow();
    expect(() => solveTimeline([ev('a', 5, { offset: 2 })])).toThrow();
    expect(() => solveTimeline([ev('a', 5), ev('a', 5)])).toThrow();
    expect(() => solveTimeline(
      [ev('a', 5), ev('b', 5, { overlap: 120 })])).toThrow();
    expect(() => solveTimeline(
      [{ kind: 'hold', id: 'h', length: 3 }, ev('b', 5, { overlap: 10 })]))
      .toThrow();
    expect(() => solveTimeline([ev('a', 2.5)])).toThrow();
  });
});

describe('total length', () => {
  it('equals the sum less the overlaps (property)', () => {
    const one = fc.record({
      length: fc.integer({ min: 1, max: 90 }),
      overlap: fc.integer({ min: 0, max: 100 }),
    });
    fc.assert(fc.property(fc.array(one, { minLength: 1, maxLength: 12 }),
      (list) => {
        const items = list.map((x, i) =>
          ev(`e${i}`, x.length, i === 0 ? {} : { overlap: x.overlap }));
        const r = solveTimeline(items);
        let sum = 0;
        let lessOverlap = 0;
        list.forEach((x, i) => {
          sum += x.length;
          if (i > 0) {
            lessOverlap += Math.round(
              (x.overlap / 100) * (list[i - 1] as { length: number }).length);
          }
        });
        // an event shorter than the overlap cannot end before its
        // predecessor, so the sum rule holds when each is longer
        const longer = list.every((x, i) => i === 0 || x.length >=
          Math.round((x.overlap / 100) * (list[i - 1] as { length: number })
            .length));
        return !longer || r.total === sum - lessOverlap;
      }));
  });

  it('equals the sum with no overlap and no holds', () => {
    const r = solveTimeline([ev('a', 7), ev('b', 9), ev('c', 11)]);
    expect(r.total).toBe(27);
  });

  it('no event ends after the piece when the piece is its total', () => {
    const items = [ev('a', 12), ev('b', 30, { overlap: 40 }), ev('c', 8)];
    const r = solveTimeline(items);
    expect(r.problems).toEqual([]);
    for (const e of solveTimeline(items, { piece: r.total }).events) {
      expect(e.to).toBeLessThanOrEqual(r.total);
    }
  });

  it('reports every event that ends after the piece', () => {
    const r = solveTimeline([ev('a', 12), ev('b', 30)], { piece: 30 });
    expect(r.problems).toEqual(['b ends at 42, after the piece (30)']);
  });
});

describe('reading time', () => {
  it('follows the formula: 0.3 + 0.25 per English word', () => {
    expect(readingSeconds({ en: 6 })).toBeCloseTo(1.8);
    expect(readingFrames({ en: 6 })).toBe(54);
  });
  it('Arabic is 0.3 + 0.3 per word; minimum 1 s', () => {
    expect(readingSeconds({ ar: 6 })).toBeCloseTo(2.1);
    expect(readingSeconds({ en: 1 })).toBe(1);
  });
  it('both languages: the longer, plus 0.5 s', () => {
    expect(readingSeconds({ en: 6, ar: 6 })).toBeCloseTo(2.6);
  });

  it('lengthens a text event to motion plus reading', () => {
    const r = solveTimeline(
      [ev('t', 30, { motion: 9, text: { en: 6 } }), ev('n', 5)]);
    const t = r.events[0];
    expect(t).toMatchObject({ rest: 9, reading: 54, extended: true });
    expect(t?.to).toBe(63);
    expect(r.events[1]?.from).toBe(63);
  });

  it('leaves a long enough event alone; reading met for every text', () => {
    fc.assert(fc.property(
      fc.integer({ min: 1, max: 12 }), fc.integer({ min: 0, max: 24 }),
      fc.integer({ min: 1, max: 300 }),
      (words, motion, length) => {
        const r = solveTimeline(
          [ev('t', length, { motion, text: { en: words } })]);
        const t = r.events[0];
        if (!t || t.rest === undefined || t.reading === undefined) return false;
        return t.to - t.rest >= t.reading && t.to >= t.from + length;
      }));
  });
});
