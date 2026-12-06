import { describe, expect, it } from 'vitest';
import {
  openShare, revealState, type RevealIn,
} from '../../../src/families/picture/reveal-geometry';
import { bezier, EASE_PRESETS } from '../../../src/core';
import { maskReveal } from '../../../src/families/picture/mask-reveal';

const base: RevealIn = { shape: 'rounded', grow: 'point', width: 1080,
  height: 1920, ox: 0.5, oy: 0.5, rtl: false, frame: 0, frames: 18,
  inset: 0, radius: 48, feather: 0, curve: 'emphasised' };
const at = (o: Partial<RevealIn>, frame: number) =>
  revealState({ ...base, ...o, frame });
const share = (o: Partial<RevealIn>, f: number) =>
  openShare(at(o, f), 1080, 1920);

describe('mask reveal geometry', () => {
  it('starts closed and ends open, for every shape', () => {
    for (const shape of ['rounded', 'circle', 'slit'] as const) {
      expect(share({ shape }, 0)).toBeLessThan(0.01);
      expect(share({ shape }, 18)).toBeCloseTo(1, 6);
      expect(share({ shape }, 40)).toBeCloseTo(1, 6);
    }
  });

  it('follows the curve: box area is the curve squared', () => {
    for (const f of [2, 5, 9, 13]) {
      const k = bezier(EASE_PRESETS.emphasised, f / 18);
      expect(Math.abs(share({}, f) - k * k)).toBeLessThan(0.01);
    }
  });

  it('opens monotonically and smoothly at fractional frames', () => {
    for (const grow of ['point', 'line', 'edge'] as const) {
      let last = -1;
      for (let f = 0; f <= 18; f += 0.5) {
        const s = share({ grow }, f);
        expect(s).toBeGreaterThanOrEqual(last - 1e-9);
        last = s;
      }
    }
    const a = share({}, 6.01);
    expect(Math.abs(a - share({}, 6))).toBeLessThan(0.01);
  });

  it('a line opens wide before it opens tall', () => {
    const s = at({ grow: 'line' }, 4);
    expect(s.right - s.left).toBeGreaterThan(400);
    expect(s.bottom - s.top).toBeLessThan(40);
  });

  it('an edge opens from the reading start side', () => {
    const l = at({ grow: 'edge' }, 3);
    const r = at({ grow: 'edge', rtl: true }, 3);
    expect(l.left).toBe(0);
    expect(r.right).toBe(1080);
    expect(l.right).toBeGreaterThan(0);
    expect(r.left).toBeLessThan(1080);
  });

  it('keeps its inset at rest and loses its radius at full bleed', () => {
    expect(at({ inset: 40 }, 30).left).toBe(40);
    expect(at({ inset: 40 }, 30).radius).toBe(48);
    expect(at({}, 30).radius).toBe(0);
  });

  it('refuses a reveal longer than the clip', () => {
    const env = { fps: 30, canvas: { width: 1080, height: 1920, fps: 30,
      frames: 60 }, safe: { top: 0, bottom: 0, left: 0, right: 0 },
    clipFrames: 10 };
    const out = maskReveal.check?.({ frames: 18, shape: 'rounded',
      feather: 0 }, env);
    expect(out?.length).toBe(1);
  });
});
