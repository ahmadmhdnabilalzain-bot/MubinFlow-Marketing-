import { describe, expect, it } from 'vitest';
import {
  checkLevel, derive, type Level, type MotionFact,
} from '../../src/core/level-guard';
import { LEVEL_RULES } from '../../src/core/level-table';
import corpus from './golden/level-corpus.json';

interface Case {
  level: Level;
  facts: MotionFact[];
  refusals: string[][];
}

describe('the table', () => {
  it('names a source file for every rule and exists on disk', async () => {
    const fs = await import('node:fs');
    for (const r of LEVEL_RULES) {
      expect(r.file.length).toBeGreaterThan(0);
      expect(fs.existsSync(new URL(`../../../../${r.file}`, import.meta.url)))
        .toBe(true);
    }
  });
  it('never allows more at a lower level', () => {
    for (const r of LEVEL_RULES) {
      for (const l of [2, 3, 4] as const) {
        const lo = r.max[(l - 1) as Level];
        const hi = r.max[l];
        if (lo !== null && hi !== null) expect(hi).toBeGreaterThanOrEqual(lo);
      }
    }
  });
});

describe('corpus that must pass', () => {
  for (const [i, c] of (corpus.pass as Case[]).entries()) {
    it(`case ${i}: level ${c.level}`, () => {
      const v = checkLevel(c.level, c.facts);
      expect(v.refusals).toEqual([]);
      expect(v.ok).toBe(true);
    });
  }
});

describe('corpus that must fail, with the sentence', () => {
  for (const [i, c] of (corpus.fail as Case[]).entries()) {
    it(`case ${i}: level ${c.level}`, () => {
      const v = checkLevel(c.level, c.facts);
      expect(v.ok).toBe(false);
      expect(v.refusals).toEqual(c.refusals.map((p) => p.join('')));
    });
  }
});

describe('derived values', () => {
  it('counts flashes in any second and any two seconds', () => {
    const d = derive({ subject: 'x', flashFrames: [0, 10, 20, 100, 110] });
    expect(d.flashesInAnySecond).toBe(3);
    expect(d.flashPerTwoSeconds).toBe(3);
    const e = derive({ subject: 'x', flashFrames: [0, 90] });
    expect(e.flashPerTwoSeconds).toBe(1);
  });
  it('step share uses the blurred limit only when blurred', () => {
    const a = derive({ subject: 'x', stepPxPerFrame: 60, frameWidthPx: 1080 });
    const b = derive({
      subject: 'x', stepPxPerFrame: 60, frameWidthPx: 1080, blurred: true,
    });
    expect(a.stepShare).toBeCloseTo(0.0556, 3);
    expect(b.stepShareBlurred).toBeCloseTo(0.0556, 3);
  });
  it('refuses an unknown level', () => {
    expect(() => checkLevel(5 as Level, [])).toThrow(RangeError);
  });
});
