import { describe, expect, it } from 'vitest';
import * as core from '../../src/core';
import { DOC } from '../../src/core/doc';

const round = (x: unknown, digits = 4): unknown => {
  if (typeof x === 'number') return Number(x.toFixed(digits));
  if (Array.isArray(x)) return x.map((v) => round(v, digits));
  if (x && typeof x === 'object') {
    return Object.fromEntries(Object.entries(x)
      .map(([k, v]) => [k, round(v, digits)]));
  }
  return x;
};

const run = (call: string): unknown => {
  const names = [...Object.keys(core), 'round'];
  const values = [...Object.values(core), round];
  return new Function(...names, `return ${call};`)(...values);
};

const PUBLIC = [
  'ease', 'cubicBezier', 'linearThrough', 'steps', 'msToFrames',
  'isMonotone', 'peakOf', 'springAt', 'springValue', 'framesToRest',
  'peakOvershoot', 'peakFrame', 'dampingRatio', 'springByBounce',
  'stagger', 'overshootOffset', 'overshootPeak', 'overshootRest',
  'exitVelocity', 'moveThenOvershoot', 'bounceHeight', 'bounceValue',
  'bounceContacts', 'squashStretch', 'solveTimeline', 'readingFrames',
  'readingSeconds', 'checkLevel',
];

describe('DOC', () => {
  it('documents every public function once', () => {
    expect(DOC.map((d) => d.name).sort()).toEqual([...PUBLIC].sort());
    for (const n of PUBLIC) expect(typeof (core as never)[n]).toBe('function');
  });

  it('gives each entry its purpose, not-for, params and numbers', () => {
    for (const d of DOC) {
      expect(d.purpose.length, d.name).toBeGreaterThan(10);
      expect(d.notFor.length, d.name).toBeGreaterThan(5);
      expect(d.params.length, d.name).toBeGreaterThan(0);
      expect(d.numbers.length, d.name).toBeGreaterThan(0);
      for (const q of d.params) {
        expect(q.limits.length, `${d.name} ${q.name}`).toBeGreaterThan(0);
      }
    }
  });

  for (const d of DOC) {
    it(`worked call of ${d.name} gives the stated result`, () => {
      expect(round(run(d.call))).toEqual(d.expected);
    });
  }
});
