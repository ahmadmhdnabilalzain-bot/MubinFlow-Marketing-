import { describe, expect, it } from 'vitest';
import { problems } from '../../../src/families/graphics/chart';
import {
  pointsOf, sharesOf, spanOf,
} from '../../../src/families/graphics/chartline';
import { arcs, swept } from '../../../src/families/graphics/chartdonut';
import {
  digitsOf, endOf, figure, fmt, growth, labelIn, mix, parseValues,
} from '../../../src/families/graphics/chartkit';

const T = { stagger: 3, grow: 15, labelFrames: 6 };
const base = { type: 'bar', layout: 'rows', values: '1, 2, 3',
  labels: ['a', 'b', 'c'].map((text) => ({ text, lang: 'en' })),
  highlight: -1, decimals: 0, y: 0.5, panel: '#000000', bar: '#888888',
  accent: '#ffaa00', color: '#ffffff', digits: 'western', stagger: 3,
  grow: 15, labelFrames: 6, exitFrames: 0 } as never;
const with_ = (o: object) => ({ ...(base as object), ...o }) as never;

describe('data', () => {
  it('parses numbers and refuses the rest in a sentence', () => {
    expect(parseValues('42, 58,75.5')).toEqual([42, 58, 75.5]);
    expect(() => parseValues('1,,2')).toThrow(/separated by commas/);
    expect(() => parseValues('1, x')).toThrow(/numbers/);
  });

  it('formats with grouping and in the numerals of the sheet', () => {
    expect(fmt(12345.6, 1, 'western')).toBe('12,345.6');
    expect(digitsOf('2025', 'eastern')).toBe('٢٠٢٥');
    expect(figure(91, 0, '%', 'eastern')).toEqual({ text: '٩١٪',
      lang: 'ar' });
    expect(figure(91, 0, '%', 'western').lang).toBe('en');
  });

  it('mixes colours from one end to the other', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  });
});

describe('growth', () => {
  it('starts at zero, ends at exactly one and never passes it', () => {
    for (let i = 0; i < 4; i++) {
      expect(growth(T, i, 0)).toBe(0);
      expect(growth(T, i, i * 3 + 15)).toBe(1);
      let last = 0;
      for (let f = 0; f <= 60; f += 0.25) {
        const g = growth(T, i, f);
        expect(g).toBeLessThanOrEqual(1);
        expect(g).toBeGreaterThanOrEqual(last);
        last = g;
      }
    }
  });

  it('staggers marks by the stagger and brings the label in after', () => {
    expect(growth(T, 1, 3)).toBe(0);
    expect(growth(T, 1, 6)).toBeGreaterThan(0);
    expect(labelIn(T, 0, 15)).toBe(0);
    expect(labelIn(T, 0, 21)).toBe(1);
    expect(endOf(T, 4)).toBe(30);
  });
});

describe('donut', () => {
  it('splits the circle by share and closes it', () => {
    const a = arcs([50, 25, 25]);
    expect(a[0]).toEqual([0, 0.5]);
    expect(a[2]?.[1]).toBeCloseTo(1, 12);
  });

  it('sweeps from nothing to the whole circle, once', () => {
    expect(swept(T, 4, 0)).toBe(0);
    expect(swept(T, 4, 15 + 9)).toBe(1);
  });
});

describe('refusals', () => {
  it('accepts the worked data', () => {
    expect(problems(base, 90)).toEqual([]);
  });

  it('names the property and what to do', () => {
    expect(problems(with_({ values: '1, 2' }), 90).join(' '))
      .toMatch(/"labels".*give one label for each/);
    expect(problems(with_({ values: '1, -2, 3' }), 90).join(' '))
      .toMatch(/starts at zero/);
    expect(problems(with_({ max: 2 }), 90).join(' '))
      .toMatch(/"max".*below the largest/);
    expect(problems(with_({ values: '1, 2, x' }), 90).join(' '))
      .toMatch(/"values"/);
    expect(problems(base, 20).join(' ')).toMatch(/at rest before/);
  });

  it('refuses mixed languages in one chart', () => {
    const labels = [{ text: 'a', lang: 'en' }, { text: 'ب', lang: 'ar' },
      { text: 'c', lang: 'en' }];
    expect(problems(with_({ labels }), 90).join(' '))
      .toMatch(/mix no languages/);
  });
});

describe('line', () => {
  const ctx = { safe: { top: 269, bottom: 672, left: 65, right: 65 },
    canvas: { width: 1080, height: 1920 } } as never;

  it('puts the largest value at the top of the plot and zero on the base',
    () => {
      const pts = pointsOf(ctx, [0, 50, 100], 100, false);
      expect(pts[0]?.[1]).toBeGreaterThan(pts[2]?.[1] as number);
      expect(pts[2]?.[1]).toBeCloseTo(44 + 70, 9);
      expect(pts[0]?.[1]).toBeCloseTo(760 - 44 - 70, 9);
    });

  it('runs left to right, and right to left for Arabic labels', () => {
    const en = pointsOf(ctx, [1, 2, 3], 3, false);
    const ar = pointsOf(ctx, [1, 2, 3], 3, true);
    expect((en[0]?.[0] as number)).toBeLessThan(en[2]?.[0] as number);
    expect((ar[0]?.[0] as number)).toBeGreaterThan(ar[2]?.[0] as number);
  });

  it('shares of the length rise from 0 to 1, so dots follow the line',
    () => {
      const s = sharesOf(pointsOf(ctx, [10, 40, 20, 90], 100, false));
      expect(s[0]).toBe(0);
      expect(s[3]).toBeCloseTo(1, 12);
      for (let i = 1; i < s.length; i++) {
        expect(s[i] as number).toBeGreaterThan(s[i - 1] as number);
      }
      expect(spanOf(T, 6)).toBe(30);
    });
});
