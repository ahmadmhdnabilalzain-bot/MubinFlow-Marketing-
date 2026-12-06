import { describe, expect, it } from 'vitest';
import { shot, shotAt } from '../../../src/families/camera/shot';
import { parallax, PLANE_DEPTHS } from '../../../src/families/camera/parallax';
import { dollyZoomMove, dollyZoom, planeScale }
  from '../../../src/families/camera/dolly-zoom';
import { handheld, noise, envelope }
  from '../../../src/families/camera/handheld';
import { focusPull, focusAt, blurOf }
  from '../../../src/families/camera/focus-pull';
import { zoomToCover, peakSlope } from '../../../src/families/camera/cover';
import { cameraBox } from '../../../src/camera';
import { moveExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import { resolveMoveProps, type MoveDef } from '../../../src/camera';

const canvas = { width: 1080, height: 1920, fps: 30, frames: 240 };
const safe = { top: 0, bottom: 0, left: 0, right: 0 };
const env = (frames: number) => ({ fps: 30, frames, canvas, safe });
const props = (d: MoveDef, o: Record<string, unknown> = {}) =>
  resolveMoveProps(d, { ...d.meta.example.props, ...o });
const at = (d: MoveDef, o: Record<string, unknown>, t: number, n = 120) =>
  d.at(props(d, o), t, env(n));

describe('every camera move validates its worked example', () => {
  for (const d of [shot, parallax, dollyZoomMove, handheld, focusPull]) {
    it(d.meta.id, () => {
      expect(validateComposition(moveExample(d)).ok).toBe(true);
      expect(d.check?.(props(d), env(
        d.meta.example.to - d.meta.example.from + 1))).toEqual([]);
    });
  }
});

describe('zoomToCover', () => {
  it('is 1 with no shift or roll, and grows with both', () => {
    expect(zoomToCover(1, 0, 0, 0, 1080, 1920)).toBe(1);
    expect(zoomToCover(1, 0, 54, 0, 1080, 1920)).toBeCloseTo(1.1111, 3);
    expect(zoomToCover(1, 1, 0, 0, 1080, 1920)).toBeGreaterThan(1.03);
  });

  it('leaves no edge showing: the plate covers every corner', () => {
    for (const [d, roll, x, y] of [[1, 0, 40, 0], [0.7, 0.3, 20, 10],
      [2, 1.5, 0, 30]] as const) {
      const z = zoomToCover(d, roll, x, y, 1080, 1920);
      const k = 1 + (z - 1) / d;
      const c = Math.cos(roll * Math.PI / 180);
      const s = Math.sin(roll * Math.PI / 180);
      const corners: [number, number][] = [[540, 960], [-540, 960],
        [540, -960], [-540, -960]];
      for (const [cx, cy] of corners) {
        // Back through rotate, scale, shift: must land inside the plate.
        const u = (c * cx + s * cy) / k + x / d;
        const v = (c * cy - s * cx) / k + y / d;
        expect(Math.abs(u)).toBeLessThanOrEqual(540 + 1e-6);
        expect(Math.abs(v)).toBeLessThanOrEqual(960 + 1e-6);
      }
    }
  });
});

describe('shot', () => {
  it('push starts at rest and ends at its amount; pull is the reverse', () => {
    expect(at(shot, { move: 'push', amount: 8 }, 0).zoom).toBeCloseTo(1, 9);
    expect(at(shot, { move: 'push', amount: 8 }, 1).zoom).toBeCloseTo(1.08, 9);
    expect(at(shot, { move: 'pull', amount: 8 }, 0).zoom).toBeCloseTo(1.08, 9);
    expect(at(shot, { move: 'pull', amount: 8 }, 1).zoom).toBeCloseTo(1, 9);
  });

  it('is monotone and smooth, and ends gently', () => {
    let last = 1;
    let step = 0;
    for (let i = 0; i <= 200; i++) {
      const z = at(shot, { move: 'push', amount: 10 }, i / 200).zoom as number;
      expect(z).toBeGreaterThanOrEqual(last - 1e-12);
      step = Math.max(step, z - last);
      last = z;
    }
    expect(step).toBeLessThan(0.1 / 200 * 6);
    const a = at(shot, { move: 'push' }, 0.999).zoom as number;
    const b = at(shot, { move: 'push' }, 1).zoom as number;
    expect(b - a).toBeLessThan(1e-4);
  });

  it('trucks about the centre, with the zoom that covers the frame', () => {
    const a = at(shot, { move: 'truck-right', amount: 4 }, 0);
    const b = at(shot, { move: 'truck-right', amount: 4 }, 1);
    expect(a.x).toBeCloseTo(-21.6, 6);
    expect(b.x).toBeCloseTo(21.6, 6);
    expect(a.zoom).toBe(b.zoom);
    expect(at(shot, { move: 'truck-left', amount: 4 }, 1).x)
      .toBeCloseTo(-21.6, 6);
    expect(at(shot, { move: 'pedestal-down', amount: 3 }, 1).y)
      .toBeGreaterThan(0);
  });

  it('shotAt agrees with at', () => {
    const pr = props(shot, { move: 'roll-right', amount: 1 }) as never;
    const s = shotAt(pr, 1, 1080, 1920);
    expect(s.roll).toBeCloseTo(0.5, 9);
    expect(s.zoom).toBeGreaterThan(1.01);
  });

  it('refuses a fast, a short or a heavily rolled move', () => {
    const run = (o: Record<string, unknown>, n: number) =>
      shot.check?.(props(shot, o), env(n)) ?? [];
    expect(run({ move: 'push', amount: 15 }, 50).join())
      .toMatch(/per cent a second/);
    expect(run({ move: 'push', amount: 3 }, 30).join()).toMatch(/jolt/);
    expect(run({ move: 'roll-left', amount: 3 }, 120).join())
      .toMatch(/degrees of roll/);
    expect(run({ move: 'truck-left', amount: 15 }, 50)).toEqual([]);
    expect(run({ move: 'push', amount: 6 }, 120)).toEqual([]);
  });

  it('an ease-out peaks no higher than the study allows', () => {
    expect(peakSlope('ease-out')).toBeLessThan(2.6);
    expect(peakSlope('ease-in-out')).toBeLessThan(2);
  });
});

describe('parallax', () => {
  it('moves near planes more than far; hero not less than ground', () => {
    const s = at(parallax, {}, 1, 150);
    const px = (d: number) => cameraBox({ x: s.x as number, y: 0,
      zoom: s.zoom as number, roll: 0 }, d, false, 1080);
    const t = (d: number) => /translate\((-?[\d.]+)px/.exec(
      (px(d)?.style?.transform as string) ?? '')?.[1];
    const near = Math.abs(Number(t(PLANE_DEPTHS.foreground)));
    const hero = Math.abs(Number(t(PLANE_DEPTHS.hero)));
    const far = Math.abs(Number(t(PLANE_DEPTHS.far)));
    expect(near).toBeGreaterThan(hero);
    expect(hero).toBeGreaterThan(far);
  });

  it('starts and ends symmetric about the centre', () => {
    expect(at(parallax, { truck: 30 }, 0, 150).x).toBeCloseTo(-15, 9);
    expect(at(parallax, { truck: 30 }, 1, 150).x).toBeCloseTo(15, 9);
  });

  it('refuses a window too short to read as depth', () => {
    expect(parallax.check?.(props(parallax), env(40)).join())
      .toMatch(/60 frames/);
    expect(parallax.check?.(props(parallax, { push: 8 }), env(61)))
      .toEqual([]);
  });
});

describe('dolly zoom', () => {
  it('is neutral at ratio 1 and swells the backdrop when it backs away', () => {
    expect(dollyZoom(1, 2)).toBeCloseTo(1, 12);
    const z = at(dollyZoomMove, { ratio: 1.6, plane: 2 }, 1, 60).zoom as number;
    expect(1 + (z - 1) / 2).toBeCloseTo(planeScale(1.6, 2), 9);
    expect(planeScale(1.6, 2)).toBeGreaterThan(1);
  });

  it('holds the subject: the subject plane never changes size', () => {
    expect(planeScale(1.7, 1)).toBeCloseTo(1, 12);
  });

  it('a farther backdrop grows by more than a nearer one', () => {
    expect(planeScale(1.6, 4)).toBeGreaterThan(planeScale(1.6, 1.5));
  });

  it('refuses a collapse that would show the edge, unless bled', () => {
    const bad = dollyZoomMove.check?.(
      props(dollyZoomMove, { ratio: 0.7 }), env(60)) ?? [];
    expect(bad.join()).toMatch(/shows its edge/);
    expect(dollyZoomMove.check?.(props(dollyZoomMove,
      { ratio: 0.7, bleed: 1.6 }), env(60))).toEqual([]);
  });
});

describe('handheld', () => {
  it('is deterministic for equal seeds and differs between seeds', () => {
    const a = at(handheld, { seed: 3 }, 0.4);
    expect(at(handheld, { seed: 3 }, 0.4)).toEqual(a);
    expect(at(handheld, { seed: 4 }, 0.4)).not.toEqual(a);
  });

  it('fades in and out: neutral at both ends of the window', () => {
    for (const t of [0, 1]) {
      const s = at(handheld, {}, t);
      expect(Math.abs(s.x as number)).toBeLessThan(1e-9);
      expect(s.zoom).toBeCloseTo(1, 9);
    }
    expect(envelope(0.5, 120, 15)).toBe(1);
  });

  it('stays within its amplitude and keeps energy under 4 Hz', () => {
    const run = (n: number) => Array.from({ length: n }, (_, i) =>
      noise(5, 0, 1.2, 2, i / 30));
    const xs = run(600);
    expect(Math.max(...xs.map(Math.abs))).toBeLessThanOrEqual(1);
    // Energy by a plain DFT: above 4 Hz nothing.
    const power = (hz: number) => {
      let re = 0;
      let im = 0;
      xs.forEach((v, i) => {
        re += v * Math.cos(2 * Math.PI * hz * i / 30);
        im += v * Math.sin(2 * Math.PI * hz * i / 30);
      });
      return re * re + im * im;
    };
    const low = [0.5, 1, 1.5, 2, 2.5, 3].map(power).reduce((a, b) => a + b);
    const high = [5, 6, 7, 8].map(power).reduce((a, b) => a + b);
    expect(high).toBeLessThan(low * 0.01);
  });

  it('a hit decays: later swings are smaller', () => {
    const swing = (t: number) => Math.abs(
      at(handheld, { amplitude: 0.1, impact: 2, impactAt: 0.3 }, t)
        .x as number);
    const early = Math.max(...[0.31, 0.32, 0.33, 0.34].map(swing));
    const late = Math.max(...[0.6, 0.61, 0.62, 0.63].map(swing));
    expect(early).toBeGreaterThan(late);
  });

  it('is smooth between frames', () => {
    const a = at(handheld, {}, 0.5).x as number;
    const b = at(handheld, {}, 0.5 + 0.01 / 119).x as number;
    expect(Math.abs(a - b)).toBeLessThan(0.1);
  });

  it('refuses movement too fast to be a hand', () => {
    expect(handheld.check?.(props(handheld, { speed: 3, octaves: 3 }),
      env(120)).join()).toMatch(/Hz/);
  });
});

describe('focus pull', () => {
  const pr = props(focusPull) as never;
  it('holds, pulls over its frames, and holds on the new plane', () => {
    expect(focusAt(pr, 0)).toBeCloseTo(3, 9);
    expect(focusAt(pr, 20)).toBeCloseTo(3, 9);
    expect(focusAt(pr, 38)).toBeCloseTo(1, 9);
    expect(focusAt(pr, 80)).toBeCloseTo(1, 9);
    const mid = focusAt(pr, 29);
    expect(mid).toBeGreaterThan(1);
    expect(mid).toBeLessThan(3);
  });

  it('blurs by depth: the focused plane is sharp, others by distance', () => {
    expect(blurOf(12, 3, 3)).toBe(0);
    expect(blurOf(12, 1, 3)).toBeCloseTo(8, 9);
    expect(blurOf(12, 1, 3)).toBeGreaterThan(blurOf(12, 2, 3));
  });

  it('sets focus and aperture, and refuses what cannot work', () => {
    const s = at(focusPull, {}, 0.5, 90);
    expect(s.aperture).toBe(12);
    expect(s.focus).toBeGreaterThan(0);
    const c = (o: Record<string, unknown>, n = 90) =>
      focusPull.check?.(props(focusPull, o), env(n)) ?? [];
    expect(c({}, 50).join()).toMatch(/15 frames/);
    expect(c({ to: 3 }).join()).toMatch(/nothing to pull/);
    expect(c({ aperture: 60 }).join()).toMatch(/limit/);
  });
});
