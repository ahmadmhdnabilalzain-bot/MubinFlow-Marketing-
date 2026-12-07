import { describe, expect, it } from 'vitest';
import {
  fills, matchPose, shapeMatch,
} from '../../../src/families/joins/shape-match';
import { joinExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const canvas = { width: 1080, height: 1920, fps: 30, frames: 240 };
const env = { fps: 30, frames: 9, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas };
const pr = { ax: 0.4, ay: 0.35, aw: 0.2, ah: 0.1, bx: 0.423, by: 0.3615,
  bw: 0.154, bh: 0.0769 };

describe('shape-match', () => {
  it('shows the old picture until the cut, then the new', () => {
    const a = shapeMatch.apply(pr, 0, env);
    expect([a.out.style?.opacity, a.in.style?.opacity]).toEqual([1, 0]);
    const b = shapeMatch.apply(pr, 1 / 8, env);
    expect([b.out.style?.opacity, b.in.style?.opacity]).toEqual([0, 1]);
  });

  it('lines the centres of the two shapes up on the cut', () => {
    const { s, tx, ty } = matchPose(pr, 1080, 1920);
    const cx = (pr.bx + pr.bw / 2) * 1080 * s + tx;
    const cy = (pr.by + pr.bh / 2) * 1920 * s + ty;
    expect(cx).toBeCloseTo((pr.ax + pr.aw / 2) * 1080, 6);
    expect(cy).toBeCloseTo((pr.ay + pr.ah / 2) * 1920, 6);
    expect(Math.abs(s * pr.bw - pr.aw) / pr.aw).toBeLessThan(0.05);
  });

  it('settles to the picture at rest and stays', () => {
    const r = shapeMatch.apply(pr, 1, env).in.style;
    expect(r?.transform).toBe('translate(0px, 0px) scale(1)');
  });

  it('refuses a placement that would show the frame edge', () => {
    const bad = { ...pr, bx: 0.1, by: 0.1 };
    expect(fills(bad, 1080, 1920)).toBe(false);
    expect(shapeMatch.check?.(bad, env)?.[0]).toContain('fill the frame');
    expect(shapeMatch.check?.(pr, env)).toEqual([]);
  });

  it('refuses shapes of very different size', () => {
    const bad = { ...pr, bw: 0.04, bh: 0.02 };
    expect(shapeMatch.check?.(bad, env)?.[0]).toContain('2 to 1');
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(joinExample(shapeMatch)).ok).toBe(true);
  });
});
