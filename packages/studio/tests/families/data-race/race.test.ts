import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import type { Ctx, StudioNode } from '../../../src/node';
import { barRace } from '../../../src/families/data-race/race';
import {
  endOf, parseSteps, ranksOf, scaleOf, slotOf, valuesAt,
} from '../../../src/families/data-race/racekit';
import { FONTS, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const ctxAt = (frame: number): Ctx => ({ clipId: 'c', frame, length: 140,
  fps: 30, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 },
  safe: SAFE, fonts: FONTS, sources: {}, derived: {},
  measure: fakeMeasure });

const names = (n: number, lang: 'en' | 'ar') => Array.from({ length: n },
  (_, i) => ({ text: lang === 'en' ? `Brand ${i + 1}` : `علامة ${i + 1}`,
    lang }));
const steps = (rows: number, n: number): string => Array.from({ length: n },
  (_, s) => Array.from({ length: rows }, (_, r) =>
    ((r * 7 + s * (r % 5 + 2) * 3) % 90) + 10).join(', ')).join('; ');

const race = (rows: number, n: number, lang: 'en' | 'ar' = 'en',
  extra: object = {}) => resolveProps(barRace, {
  values: steps(rows, n), labels: names(rows, lang),
  stepLabels: names(n, lang), stepFrames: 10, delay: 4,
  digits: lang === 'ar' ? 'eastern' : 'western', ...extra,
}) as never;

const drawn = (pr: never, f: number): StudioNode[] =>
  (barRace.render(pr, ctxAt(f))[0] as StudioNode).children as StudioNode[];
const bars = (nodes: StudioNode[]) => nodes.filter((n) =>
  /^b\d+$/.test(n.key)).map((n) => ({ key: n.key,
  left: n.style?.left as number, top: n.style?.top as number,
  width: n.style?.width as number, height: n.style?.height as number }));

describe('ranks', () => {
  it('stay unique in every frame, ties included', () => {
    expect([...ranksOf([5, 5, 5, 9])].sort()).toEqual([0, 1, 2, 3]);
    expect(ranksOf([5, 5, 5, 9])).toEqual([1, 2, 3, 0]);
    const pr = race(12, 8);
    const st = parseSteps((pr as { values: string }).values);
    for (let f = 0; f <= endOf({ stepFrames: 10, delay: 4 }, 8) + 8;
      f += 0.5) {
      const r = ranksOf(valuesAt(st, { stepFrames: 10, delay: 4 }, f));
      expect([...r].sort((a, b) => a - b))
        .toEqual(Array.from({ length: 12 }, (_, i) => i));
    }
  });

  it('are drawn as one distinct slot a row in every frame', () => {
    for (let f = 0; f < 100; f++) {
      const tops = bars(drawn(race(12, 8), f)).map((b) => b.top);
      expect(new Set(tops).size, `frame ${f}`).toBe(12);
    }
  });
});

describe('bars never overlap', () => {
  it('keep their slots apart in every frame, in both languages', () => {
    for (const lang of ['en', 'ar'] as const) {
      for (let f = 0; f < 110; f++) {
        const b = bars(drawn(race(12, 8, lang), f))
          .sort((x, y) => x.top - y.top);
        b.forEach((x, i) => {
          expect(x.height, `${lang} ${f}`).toBeGreaterThan(0);
          const next = b[i + 1];
          if (next) expect(x.top + x.height, `${lang} ${f}`)
            .toBeLessThan(next.top);
        });
      }
    }
  });

  it('give slots that fit the area for any row count', () => {
    for (const rows of [2, 5, 12]) {
      for (let r = 0; r < rows; r++) {
        const s = slotOf(r, rows, 1000);
        expect(s.top).toBeGreaterThan(0);
        expect(s.top + s.height).toBeLessThan(1000);
      }
    }
  });
});

describe('Arabic', () => {
  const at = (lang: 'en' | 'ar') => bars(drawn(race(6, 4, lang), 60));

  it('reads right to left: bars grow from one shared right edge', () => {
    const edges = at('ar').map((b) => Math.round(b.left + b.width));
    expect(new Set(edges).size).toBe(1);
    const en = at('en').map((b) => Math.round(b.left));
    expect(new Set(en).size).toBe(1);
    expect(edges[0]).toBeGreaterThan(en[0] as number);
  });

  it('sets names on the right, right-aligned, and values to the left',
    () => {
    const nodes = drawn(race(6, 4, 'ar'), 60);
    const label = nodes.find((n) => n.key === 'l0') as StudioNode;
    const value = nodes.find((n) => n.key === 'v0') as StudioNode;
    const bar = bars(nodes).find((b) => b.key === 'b0') as { left: number };
    expect(label.dir).toBe('rtl');
    expect(label.style?.textAlign).toBe('right');
    expect(value.style?.textAlign).toBe('right');
    expect((value.style?.left as number)
      + (value.style?.width as number)).toBeLessThan(bar.left);
    expect(value.text).toMatch(/[٠-٩]/);
  });
});

describe('one scale', () => {
  it('keeps 12 rows over 8 steps on a single scale', () => {
    const pr = race(12, 8);
    const st = parseSteps((pr as { values: string }).values);
    const top = scaleOf(st);
    expect(top).toBe(Math.max(...st.flat()));
    const widthAt = new Map<number, number>();
    let room = 0;
    for (let f = 0; f <= 100; f += 3) {
      const v = valuesAt(st, { stepFrames: 10, delay: 4 }, f);
      bars(drawn(pr, f)).forEach((b, i) => {
        if (i === 0 && f === 0) room = b.width / ((v[0] as number) / top);
        expect(b.width).toBeCloseTo(room * ((v[i] as number) / top), 3);
        const key = Math.round((v[i] as number) * 1000);
        if (widthAt.has(key)) {
          expect(b.width).toBeCloseTo(widthAt.get(key) as number, 3);
        }
        widthAt.set(key, b.width);
      });
    }
    const last = bars(drawn(pr, 100));
    expect(Math.max(...last.map((b) => b.width)))
      .toBeLessThanOrEqual(room + 1e-6);
  });

  it('lands on the data at each step and holds after the last', () => {
    const st = parseSteps('10, 20; 30, 5; 12, 40');
    const t = { stepFrames: 10, delay: 4 };
    expect(valuesAt(st, t, 0)).toEqual([10, 20]);
    expect(valuesAt(st, t, 14)).toEqual([30, 5]);
    expect(valuesAt(st, t, 24)).toEqual([12, 40]);
    expect(valuesAt(st, t, 500)).toEqual([12, 40]);
  });
});

describe('refusals', () => {
  const bad = (o: object) => barRace.check?.(race(4, 3, 'en', o),
    { fps: 30, canvas: ctxAt(0).canvas, safe: SAFE, clipFrames: 140 });
  it('names the property for each fault', () => {
    expect(bad({ values: '1, 2; 3, x' })?.join()).toMatch(/values/);
    expect(bad({ values: '1, 2, 3, 4; 1, 2' })?.join())
      .toMatch(/step 2 has 2 numbers for 4 labels/);
    expect(bad({ max: 5 })?.join()).toMatch(/"max"/);
    expect(bad({ stepFrames: 90 })?.join()).toMatch(/last step/);
    expect(bad({})).toEqual([]);
  });
});
