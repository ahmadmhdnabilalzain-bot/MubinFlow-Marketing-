import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  bounceContacts, bounceHeight, bounceValue, exitVelocity,
  moveThenOvershoot, overshootOffset, overshootPeak, overshootRest,
  squashStretch,
} from '../../src/core/settle';
import { cubicBezier, bezier } from '../../src/core/curves';
import peaks from './golden/overshoot-peaks.json';

describe('overshoot', () => {
  it('peak is within 0.5 per cent of the stored table', () => {
    for (const row of peaks) {
      const p = overshootPeak(row.velocity, row);
      expect(p.offset / row.peak).toBeGreaterThan(0.995);
      expect(p.offset / row.peak).toBeLessThan(1.005);
    }
  });

  it('peak equals the largest value found by scanning', () => {
    for (const row of peaks) {
      let top = 0;
      for (let t = 0; t < 1; t += 1e-5) {
        top = Math.max(top, overshootOffset(row.velocity, t, row));
      }
      expect(overshootPeak(row.velocity, row).offset / top)
        .toBeCloseTo(1, 4);
    }
  });

  it('higher frequency gives lower overshoot', () => {
    const o = (freq: number) =>
      overshootPeak(2, { freq, decay: 5 }).offset;
    expect(o(2)).toBeGreaterThan(o(3));
    expect(o(3)).toBeGreaterThan(o(4));
  });

  it('speed at the join is continuous within 2 per cent', () => {
    const curves: ((p: number) => number)[] = [
      (p) => p,
      (p) => bezier(cubicBezier(0.5, 0, 0.9, 0.6), p),
      (p) => bezier(cubicBezier(0.4, 0.1, 0.7, 0.5), p),
    ];
    for (const curve of curves) {
      const frames = 12;
      const at = (f: number) =>
        moveThenOvershoot(0, 100, frames, curve, f, { freq: 3, decay: 5 });
      const h = 0.01;
      const before = (at(frames) - at(frames - h)) / h;
      const after = (at(frames + h) - at(frames)) / h;
      expect(Math.abs(after - before) / Math.abs(before)).toBeLessThan(0.02);
    }
  });

  it('exit velocity of a straight move is travel over time', () => {
    expect(exitVelocity((p) => p, 60, 12, 30)).toBeCloseTo(150, 3);
  });

  it('no speed at the join gives no overshoot', () => {
    const f = (f: number) => moveThenOvershoot(
      0, 1, 10, (p) => bezier([0.2, 0, 0, 1], p), f);
    expect(Math.abs(f(14) - 1)).toBeLessThan(0.002);
  });

  it('rests under a limit after the stated time', () => {
    const t = overshootRest(3, 0.01, { freq: 3, decay: 5 });
    for (let s = t; s < t + 1; s += 0.01) {
      expect(Math.abs(overshootOffset(3, s))).toBeLessThanOrEqual(0.0101);
    }
  });
});

describe('bounce', () => {
  const b = { strength: 0.5, bounces: 4, squash: 2 };

  it('starts high, lands on every contact and ends at rest', () => {
    expect(bounceHeight(b, 0)).toBe(1);
    expect(bounceHeight(b, 1)).toBeCloseTo(0, 12);
    for (const c of bounceContacts(b)) {
      expect(bounceHeight(b, c)).toBeCloseTo(0, 9);
    }
  });

  it('never goes below the floor', () => {
    fc.assert(fc.property(
      fc.double({ min: 0, max: 1, noNaN: true }),
      fc.integer({ min: 1, max: 6 }),
      fc.double({ min: 0, max: 1, noNaN: true }),
      (p, bounces, strength) => {
        const k = { strength, bounces };
        return bounceHeight(k, p) >= 0 && bounceValue(k, p) <= 1;
      }));
  });

  it('stays on or above the floor at every contact, to the last bit', () => {
    for (let bounces = 1; bounces <= 6; bounces++) {
      for (let i = 0; i <= 20; i++) {
        const k = { strength: i / 20, bounces };
        for (const c of bounceContacts(k)) {
          for (const x of [c, c - Number.EPSILON, c + Number.EPSILON,
            c * (1 + 1e-15), c * (1 - 1e-15)]) {
            expect(bounceHeight(k, x)).toBeGreaterThanOrEqual(0);
            expect(bounceValue(k, x)).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  });

  it('loses height each time and the repeats come faster', () => {
    const c = bounceContacts(b);
    const gaps = c.slice(1).map((x, i) => x - (c[i] as number));
    for (let i = 1; i < gaps.length; i++) {
      expect(gaps[i]).toBeLessThan(gaps[i - 1] as number);
    }
    const top = (i: number) => {
      const mid = ((c[i] as number) + (c[i + 1] as number)) / 2;
      return bounceHeight(b, mid);
    };
    expect(top(1)).toBeCloseTo(0.25, 9);
    expect(top(1)).toBeLessThan(top(0));
    expect(top(2)).toBeLessThan(top(1));
  });

  it('first rebound is (1 - strength) of the drop', () => {
    const c = bounceContacts({ strength: 0.4, bounces: 3 });
    const mid = ((c[0] as number) + (c[1] as number)) / 2;
    expect(bounceHeight({ strength: 0.4, bounces: 3 }, mid))
      .toBeCloseTo(0.6, 9);
  });

  it('squash keeps volume and flattens on the first hit', () => {
    const hit = bounceContacts(b)[0] as number;
    const s = squashStretch(b, hit);
    expect(s.sy).toBeCloseTo(0.87, 2);
    expect(s.sx * s.sy).toBeCloseTo(1, 12);
    expect(squashStretch(b, 0).sy).toBeCloseTo(1, 4);
    const flight = squashStretch(b, hit * 0.8);
    expect(flight.sy).toBeGreaterThan(1);
  });

  it('squash 0 leaves the object alone', () => {
    const k = { strength: 0.5, bounces: 3, squash: 0 };
    for (const p of [0, 0.2, 0.5, 0.9]) {
      expect(squashStretch(k, p)).toEqual({ sx: 1, sy: 1 });
    }
  });

  it('refuses bad parameters', () => {
    expect(() => bounceHeight({ strength: 1.5, bounces: 3 }, 0.5)).toThrow();
    expect(() => bounceHeight({ strength: 0.5, bounces: 0 }, 0.5)).toThrow();
  });
});

// LEDGER 4ae: a finished piece carries depth of field and motion blur.
// The check reads a composition and names what is missing.
interface Piece {
  render?: { blurSamples?: number };
  camera?: { moves?: { aperture?: number; focus?: number }[] };
}

function finishGaps(piece: Piece): string[] {
  const gaps: string[] = [];
  if ((piece.render?.blurSamples ?? 1) < 2) {
    gaps.push('no motion blur: set render.blurSamples to 2 or more');
  }
  const dof = (piece.camera?.moves ?? []).some((m) =>
    (m.aperture ?? 0) > 0 && m.focus !== undefined);
  if (!dof) gaps.push('no depth of field: a camera move needs focus '
    + 'and aperture');
  return gaps;
}

describe('the finish check: depth of field and motion blur', () => {
  const done: Piece = { render: { blurSamples: 4 },
    camera: { moves: [{ focus: 1.8, aperture: 8 }] } };

  it('passes a piece with both', () => {
    expect(finishGaps(done)).toEqual([]);
  });

  it('fails a piece without motion blur', () => {
    expect(finishGaps({ ...done, render: { blurSamples: 1 } }))
      .toEqual([expect.stringContaining('motion blur')]);
  });

  it('fails a piece without depth of field', () => {
    expect(finishGaps({ ...done, camera: { moves: [] } }))
      .toEqual([expect.stringContaining('depth of field')]);
  });
});
