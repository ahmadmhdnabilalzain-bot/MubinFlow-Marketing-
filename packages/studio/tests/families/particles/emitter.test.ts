import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import type { Ctx, StudioNode } from '../../../src/node';
import {
  clampTo, mulberry32, slotsOf, type Env, type Props,
} from '../../../src/families/particles/emitter';
import {
  aliveAt, paint, particles,
} from '../../../src/families/particles';
import { KIND_IDS } from '../../../src/families/particles/kinds';
import { FONTS, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const CANVAS = { width: 1080, height: 1920, fps: 30, frames: 240 };
const ENV: Env = { canvas: CANVAS, safe: SAFE, fps: 30 };
const ctxAt = (frame: number): Ctx => ({ clipId: 'c', frame, length: 90,
  fps: 30, canvas: CANVAS, safe: SAFE, fonts: FONTS, sources: {},
  derived: {}, measure: fakeMeasure });

const make = (extra: object = {}): Props => resolveProps(particles,
  extra as Record<string, unknown>) as unknown as Props;

/** A 2d context that only counts what is drawn. */
function recorder(): { c: CanvasRenderingContext2D; shapes: () => number } {
  let n = 0;
  const grad = { addColorStop: () => undefined };
  const c = new Proxy({}, {
    get: (_t, k) => {
      if (k === 'fillRect' || k === 'fill' || k === 'stroke') {
        return () => { n++; };
      }
      if (k === 'createRadialGradient') return () => grad;
      return () => undefined;
    },
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { c, shapes: () => n };
}

const FRAMES = Array.from({ length: 360 }, (_, i) => i * 0.25);

describe('seeded', () => {
  it('gives the same frames on every run', () => {
    for (const kind of KIND_IDS) {
      const a = make({ kind, seed: 42, count: 150, loop: true });
      const b = make({ kind, seed: 42, count: 150, loop: true });
      for (const f of [0, 3, 17.5, 40, 89]) {
        expect(aliveAt(a, ENV, f)).toEqual(aliveAt(b, ENV, f));
      }
    }
  });

  it('is a function of the frame alone, in any order', () => {
    const pr = make({ seed: 9, count: 100 });
    const first = aliveAt(pr, ENV, 33);
    aliveAt(pr, ENV, 70);
    aliveAt(pr, ENV, 5);
    expect(aliveAt(pr, ENV, 33)).toEqual(first);
  });

  it('draws the same shapes on every run', () => {
    const pr = make({ seed: 3, count: 80 });
    const one = recorder();
    const two = recorder();
    paint(one.c, pr, aliveAt(pr, ENV, 20));
    paint(two.c, pr, aliveAt(pr, ENV, 20));
    expect(one.shapes()).toBe(two.shapes());
    expect(one.shapes()).toBeGreaterThan(0);
  });

  it('changes with the seed', () => {
    const a = aliveAt(make({ seed: 1 }), ENV, 20);
    const b = aliveAt(make({ seed: 2 }), ENV, 20);
    expect(a).not.toEqual(b);
  });

  it('keeps the generator in the unit interval', () => {
    const r = mulberry32(5);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('renders one canvas whose draw reads only the closed frame', () => {
    const pr = make({ seed: 4, count: 60 });
    const nodes = particles.render(pr as never, ctxAt(12)) as StudioNode[];
    expect(nodes).toHaveLength(1);
    expect(nodes[0]?.tag).toBe('canvas');
    const rec = recorder();
    const cv = { getContext: () => rec.c } as unknown as HTMLCanvasElement;
    nodes[0]?.draw?.(cv);
    expect(rec.shapes()).toBe(aliveAt(pr, ENV, 12).length);
  });
});

describe('the cap', () => {
  it('is never passed, in any frame, for any kind', () => {
    for (const kind of KIND_IDS) {
      const pr = make({ kind, count: 400, cap: 37, loop: true,
        burst: 0, life: 40 });
      expect(slotsOf(pr)).toBe(37);
      for (const f of FRAMES) {
        expect(aliveAt(pr, ENV, f).length).toBeLessThanOrEqual(37);
      }
    }
  });

  it('holds in what is drawn, not only in what is counted', () => {
    const pr = make({ count: 400, cap: 25, burst: 0 });
    for (const f of [0, 10, 30, 60]) {
      const rec = recorder();
      paint(rec.c, pr, aliveAt(pr, ENV, f));
      expect(rec.shapes()).toBeLessThanOrEqual(25);
    }
  });

  it('reaches the cap when the count asks for more', () => {
    const pr = make({ count: 300, cap: 60, burst: 0, life: 200 });
    expect(aliveAt(pr, ENV, 5).length).toBe(60);
  });

  it('lets a smaller count stand', () => {
    const pr = make({ count: 12, cap: 200, burst: 0, life: 200 });
    expect(aliveAt(pr, ENV, 5).length).toBe(12);
  });

  it('is refused in words when count is above cap', () => {
    const msg = particles.check?.(make({ count: 300, cap: 100 }) as never,
      { fps: 30, canvas: CANVAS, safe: SAFE, clipFrames: 90 });
    expect(msg?.join(' ')).toMatch(/count 300 is above cap 100/);
    expect(particles.check?.(make({ count: 100, cap: 100 }) as never,
      { fps: 30, canvas: CANVAS, safe: SAFE, clipFrames: 90 })).toEqual([]);
  });
});

describe('clamp', () => {
  const inside = (q: { x: number; y: number; r: number }): boolean =>
    q.x - q.r >= SAFE.left - 1e-6
    && q.x + q.r <= CANVAS.width - SAFE.right + 1e-6
    && q.y - q.r >= SAFE.top - 1e-6
    && q.y + q.r <= CANVAS.height - SAFE.bottom + 1e-6;

  it('keeps every particle inside the safe canvas when on', () => {
    for (const kind of KIND_IDS) {
      const pr = make({ kind, clamp: true, count: 200, speed: 3,
        spread: 360, loop: true, life: 60, x: 0.5, y: 0.5 });
      for (const f of FRAMES.filter((_, i) => i % 3 === 0)) {
        for (const q of aliveAt(pr, ENV, f)) expect(inside(q)).toBe(true);
      }
    }
  });

  it.each([1, 18, 120])('keeps a spark tail inside the edge too, '
    + 'at size %i (120 is the largest)', (size) => {
    // The tail is what is painted behind the head: its end, and the
    // round cap, must sit inside the safe canvas as well.
    const pr = make({ kind: 'sparks', clamp: true, size, count: 300,
      cap: 300, speed: 4, spread: 360, loop: true, life: 60, gravity: 3,
      x: 0.5, y: 0.5, burst: 30 });
    const pts: { x: number; y: number }[] = [];
    let width = 0;
    const c = new Proxy({}, {
      get: (_t, k) => (k === 'moveTo' || k === 'lineTo')
        ? (x: number, y: number) => { pts.push({ x, y }); }
        : () => undefined,
      set: (_t, k, v) => { if (k === 'lineWidth') width = v as number;
        return true; },
    }) as unknown as CanvasRenderingContext2D;
    let worst = 0;
    let seen = 0;
    for (const f of FRAMES.filter((_, i) => i % 3 === 0)) {
      for (const q of aliveAt(pr, ENV, f)) {
        pts.length = 0;
        paint(c, pr, [q]);
        seen++;
        const m = width / 2;
        for (const p of pts) {
          worst = Math.max(worst, SAFE.left - (p.x - m),
            p.x + m - (CANVAS.width - SAFE.right), SAFE.top - (p.y - m),
            p.y + m - (CANVAS.height - SAFE.bottom));
        }
      }
    }
    expect(seen).toBeGreaterThan(500);
    expect(worst).toBeLessThanOrEqual(1e-6);
  });

  it('lets them leave when off, so the test above can fail', () => {
    const pr = make({ kind: 'confetti', clamp: false, count: 200,
      speed: 3, spread: 360, life: 60 });
    const out = FRAMES.some((f) => aliveAt(pr, ENV, f)
      .some((q) => !inside(q)));
    expect(out).toBe(true);
  });

  it('centres a particle too big for the zone', () => {
    const [x] = clampTo(10, 10, 600, ENV);
    expect(x).toBe((SAFE.left + 600 + CANVAS.width - SAFE.right - 600) / 2);
  });
});

describe('life', () => {
  it('has nothing alive before the delay and after the last life', () => {
    const pr = make({ delay: 20, burst: 4, life: 30 });
    expect(aliveAt(pr, ENV, 10)).toEqual([]);
    expect(aliveAt(pr, ENV, 20 + 4 + 31)).toEqual([]);
    expect(aliveAt(pr, ENV, 30).length).toBeGreaterThan(0);
  });

  it('keeps looping dust alive for ever', () => {
    const pr = make({ kind: 'dust', loop: true, count: 80, life: 40 });
    for (const f of [100, 500, 1000]) {
      expect(aliveAt(pr, ENV, f).length).toBeGreaterThan(20);
    }
  });

  it('draws only visible strengths', () => {
    for (const q of aliveAt(make({ count: 200 }), ENV, 25)) {
      expect(q.alpha).toBeGreaterThan(0);
      expect(q.alpha).toBeLessThanOrEqual(1);
    }
  });
});
