import { describe, expect, it } from 'vitest';
import { push } from '../../../src/families/camera/push';
import { moveExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';

const env = { fps: 30, frames: 100, safe: { top: 0, bottom: 0, left: 0,
  right: 0 }, canvas: { width: 1080, height: 1920, fps: 30, frames: 240 } };
const pr = { zoom: 1.4, dx: 100, dy: -50, travel: 0.5,
  ease: 'linear' as const, aperture: 0 };

describe('push', () => {
  it('starts at rest and arrives at the end state', () => {
    const s0 = push.at(pr, 0, env);
    expect([s0.zoom ?? 0, s0.x ?? 0, s0.y ?? 0].map(Math.abs))
      .toEqual([1, 0, 0]);
    const end = push.at(pr, 0.5, env);
    expect(end.zoom).toBeCloseTo(1.4, 9);
    expect(end.x).toBeCloseTo(100, 9);
    expect(end.y).toBeCloseTo(-50, 9);
  });

  it('holds the end state for the rest of the window', () => {
    expect(push.at(pr, 1, env)).toEqual(push.at(pr, 0.5, env));
    expect(push.at(pr, 0.75, env)).toEqual(push.at(pr, 0.5, env));
  });

  it('pulls out when zoom is under 1, and is smooth between frames', () => {
    expect(push.at({ ...pr, zoom: 0.8 }, 0.5, env).zoom).toBeCloseTo(0.8, 9);
    const a = push.at({ ...pr, ease: 'sineInOut' }, 0.2501, env);
    const b = push.at({ ...pr, ease: 'sineInOut' }, 0.25, env);
    expect(Math.abs(a.x as number - (b.x as number))).toBeLessThan(0.1);
  });

  it('sets focus and aperture only when focus is given', () => {
    expect(push.at(pr, 0.2, env).focus).toBeUndefined();
    const s = push.at({ ...pr, focus: 2, aperture: 6 }, 0.2, env);
    expect([s.focus, s.aperture]).toEqual([2, 6]);
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(moveExample(push)).ok).toBe(true);
  });
});
