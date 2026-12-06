import { describe, expect, it } from 'vitest';
import {
  marks, rateAt, slowness, sourceFrame, type Speed,
} from '../../../src/families/picture/speed-curve';
import { speedRamp } from '../../../src/families/picture/speed-ramp';

const s: Speed = { rateIn: 1.4, rateSlow: 0.3, rateOut: 1, lead: 20,
  ramp: 9, slow: 30 };
const env = { fps: 30, canvas: { width: 1080, height: 1920, fps: 30,
  frames: 120 }, safe: { top: 0, bottom: 0, left: 0, right: 0 },
clipFrames: 120 };

describe('speed curve', () => {
  it('starts at source frame 0 at the first rate', () => {
    expect(sourceFrame(s, 0)).toBe(0);
    expect(sourceFrame(s, 10)).toBeCloseTo(14, 9);
    expect(rateAt(s, 0)).toBe(1.4);
  });

  it('is continuous and never runs backwards, at fractional frames', () => {
    let last = 0;
    for (let f = 0; f <= 110; f += 0.25) {
      const v = sourceFrame(s, f);
      expect(v).toBeGreaterThanOrEqual(last);
      expect(v - last).toBeLessThan(1.4 * 0.25 + 1e-6);
      last = v;
    }
  });

  it('is the integral of the rate (numerically, within 0.01 frame)', () => {
    let acc = 0;
    const dt = 0.01;
    for (let f = 0; f < 100; f += dt) acc += rateAt(s, f + dt / 2) * dt;
    expect(Math.abs(acc - sourceFrame(s, 100))).toBeLessThan(0.01);
  });

  it('keeps every rate between the slow and the fast one', () => {
    for (let f = 0; f <= 110; f += 0.5) {
      const r = rateAt(s, f);
      expect(r).toBeGreaterThanOrEqual(0.3 - 1e-9);
      expect(r).toBeLessThanOrEqual(1.4 + 1e-9);
    }
    expect(rateAt(s, 30)).toBe(0.3);
    expect(rateAt(s, 200)).toBe(1);
  });

  it('moves in the slow part at the slow rate and is slowest there', () => {
    const [, b, c] = marks(s);
    expect(sourceFrame(s, c) - sourceFrame(s, b)).toBeCloseTo(9, 9);
    expect(slowness(s, 0)).toBe(0);
    expect(slowness(s, (b + c) / 2)).toBe(1);
  });
});

describe('speed-ramp component', () => {
  const base = { ...s };
  it('accepts a timeline that fits and refuses one that does not', () => {
    expect(speedRamp.check?.(base, env)).toEqual([]);
    const long = { ...base, lead: 100 };
    expect(speedRamp.check?.(long, env)?.length).toBe(1);
  });

  it('refuses a slow part that is not slower', () => {
    const bad = { ...base, rateSlow: 1.2 };
    expect(speedRamp.check?.(bad, env)?.length).toBe(1);
  });
});
