import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import {
  bake, cacheSize, clearBakes, engineReady, keyOf, MAX_BAKES, stats,
  type BakeConfig,
} from '../../../src/families/physics2d/bake';
import { hexPoints, rng } from '../../../src/families/physics2d/bodies';
import {
  bodyNode, configOf, frameOf, physics2d,
} from '../../../src/families/physics2d';
import type { Ctx, StudioNode } from '../../../src/node';

const CFG: BakeConfig = { seed: 7, count: 10, width: 1080, left: 380,
  right: 700, height: 1700,
  frames: 90, fps: 30, gravity: 18, bounce: 0.15,
  palette: ['#e8b04b', '#2f8f83'] };

const ctx = (frame: number): Ctx => ({ clipId: 'c', frame, length: 90,
  fps: 30, canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
  safe: { top: 0, bottom: 220, left: 0, right: 0 }, fonts: [],
  sources: {}, derived: {}, measure: () => 0 });

/** Lowest reach of a body below its centre at this angle, px. */
const drop = (s: { kind: string; half: number }, a: number): number =>
  s.kind === 'circle' ? s.half : s.kind === 'box'
    ? s.half * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)))
    : Math.max(...hexPoints(s.half, a).map((q) => q[1]));

beforeAll(async () => { await engineReady; });
beforeEach(() => { clearBakes(); stats.runs = 0; });

describe('bake', () => {
  it('is seeded: same seed same poses, other seed other poses', () => {
    const a = JSON.stringify(bake(CFG).poses);
    clearBakes();
    expect(JSON.stringify(bake(CFG).poses)).toBe(a);
    clearBakes();
    expect(JSON.stringify(bake({ ...CFG, seed: 8 }).poses)).not.toBe(a);
    expect(rng(3)()).toBe(rng(3)());
  });

  it('is cached: one run per config, the same object back', () => {
    const first = bake(CFG);
    expect(bake({ ...CFG })).toBe(first);
    expect(stats.runs).toBe(1);
    bake({ ...CFG, count: 4 });
    expect(stats.runs).toBe(2);
    expect(keyOf(CFG)).toBe(keyOf({ ...CFG }));
  });

  it('keeps every body in the canvas on every frame after it enters', () => {
    const b = bake(CFG);
    expect(b.poses).toHaveLength(90);
    b.poses.forEach((frame) => frame.forEach((q, i) => {
      const r = drop(b.specs[i] as never, q.angle);
      expect(q.x).toBeGreaterThanOrEqual(CFG.left - 1);
      expect(q.x).toBeLessThanOrEqual(CFG.right + 1);
      expect(q.y + r).toBeLessThanOrEqual(CFG.height + 6);
    }));
  });

  it('lands: bodies start above the frame and rest on the floor', () => {
    const b = bake(CFG);
    expect((b.poses[0] as never[]).every((q: any) => q.y < 0)).toBe(true);
    const last = b.poses[89] as { y: number }[];
    expect(last.every((q) => q.y > 0)).toBe(true);
    expect(Math.max(...last.map((q) => q.y))).toBeGreaterThan(1500);
  });
});

describe('stacking', () => {
  it('piles ten icons in a narrow bin: more than one layer', () => {
    const last = bake(CFG).poses[89] as { y: number }[];
    const floor = Math.max(...last.map((q) => q.y));
    expect(Math.min(...last.map((q) => q.y))).toBeLessThan(floor - 90);
  });
});

describe('replay', () => {
  const key = (n: StudioNode) => n.attrs?.transform;
  it('matches the bake frame for frame', () => {
    const pr = resolveProps(physics2d, { count: 10, seed: 7 }) as never;
    const b = bake(configOf(pr, ctx(0)));
    for (let f = 0; f < 90; f++) {
      const out = physics2d.render(pr, ctx(f));
      const g = (out[0] as StudioNode).children as StudioNode[];
      const want = b.specs.map((s, i) => bodyNode(i, s, b.poses[f]![i]!));
      expect(g.map(key)).toEqual(want.map(key));
      expect(g.map(key)).toEqual(frameOf(b, f).map(key));
    }
    expect(stats.runs).toBe(1);
  });

  it('gives the same nodes when a frame is drawn out of order', () => {
    const pr = resolveProps(physics2d, { count: 5, seed: 2 }) as never;
    const a = JSON.stringify(physics2d.render(pr, ctx(60)));
    physics2d.render(pr, ctx(10));
    expect(JSON.stringify(physics2d.render(pr, ctx(60)))).toBe(a);
  });
});

describe('bake: bounded cache', () => {
  it('keeps at most MAX_BAKES configs, dropping the oldest', () => {
    const small = { ...CFG, count: 2, frames: 3 };
    for (let seed = 1; seed <= MAX_BAKES + 4; seed++) {
      bake({ ...small, seed });
    }
    expect(cacheSize()).toBe(MAX_BAKES);
    const runs = stats.runs;
    bake({ ...small, seed: MAX_BAKES + 4 });
    expect(stats.runs).toBe(runs);
    bake({ ...small, seed: 1 });
    expect(stats.runs).toBe(runs + 1);
  });
});
