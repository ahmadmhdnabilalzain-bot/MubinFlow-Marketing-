import { describe, expect, it } from 'vitest';
import { skillIntro } from '../../../src/catalogue-intro';
import { family } from '../../../src/families/joins-fx';
import { FX_CASES } from '../../../src/families/joins-fx/cases';
import { barRects, area } from '../../../src/families/joins-fx/slices';
import { cellRects } from '../../../src/families/joins-fx/checker';
import { irisClip } from '../../../src/families/joins-fx/iris';
import { joinSchemaOf, resolveJoinProps, type JoinDef } from
  '../../../src/join';

const canvas = { width: 1080, height: 1920, fps: 30, frames: 240 };
const safe = { top: 0, bottom: 0, left: 0, right: 0 };
const STEPS = 48;

const def = (id: string): JoinDef =>
  family.joins.find((j) => j.meta.id === id) as JoinDef;
const run = (kind: string, props: Record<string, unknown>,
  frames: number, t: number) => {
  const j = def(kind);
  return j.apply(resolveJoinProps(j, props), t,
    { fps: 30, frames, canvas, safe });
};
const transform = (s: unknown): number =>
  Number(/scale\(([\d.]+)\)/.exec(String(s ?? ''))?.[1] ?? 1);

describe('joins-fx: the family', () => {
  it('lists five joins that name it as their family', () => {
    expect(family.joins.map((j) => j.meta.id)).toEqual(['ripple',
      'slices', 'iris', 'checker']);
    for (const j of family.joins) expect(j.meta.family).toBe('joins-fx');
  });

  it('has a case for every kind and its example props are valid', () => {
    for (const j of family.joins) {
      expect(FX_CASES.some((c) => c.kind === j.meta.id), j.meta.id)
        .toBe(true);
      const given = resolveJoinProps(j, j.meta.example.props);
      expect(joinSchemaOf(j).safeParse(given).success, j.meta.id)
        .toBe(true);
      expect(j.check?.(given, { fps: 30, frames: j.meta.example.frames,
        canvas, safe })).toEqual([]);
    }
    for (const c of FX_CASES) {
      const j = def(c.kind);
      const given = resolveJoinProps(j, c.props);
      expect(joinSchemaOf(j).safeParse(given).success, c.name).toBe(true);
      expect(j.check?.(given, { fps: 30, frames: c.frames, canvas,
        safe }), c.name).toEqual([]);
    }
  });

  it('refuses a window of the wrong length', () => {
    for (const j of family.joins) {
      const given = resolveJoinProps(j, {});
      const env = { fps: 30, frames: 3, canvas, safe };
      expect(j.check?.(given, env).length, j.meta.id).toBe(1);
    }
  });
});

describe('joins-fx: the ends of the window', () => {
  for (const c of FX_CASES) {
    it(`${c.name}: progress 0 is the old clip`, () => {
      const r = run(c.kind, c.props, c.frames, 0);
      // The old clip is untouched and the new one is not on screen.
      expect(r.out.filters ?? []).toEqual([]);
      expect(r.out.style?.opacity ?? 1).toBe(1);
      expect(r.out.style?.clipPath).toBeUndefined();
      expect(r.in.style?.opacity).toBe(0);
    });

    it(`${c.name}: progress 1 is the new clip`, () => {
      const r = run(c.kind, c.props, c.frames, 1);
      // The new clip is whole: no filter, clip, fade or transform.
      expect(r.in.filters ?? []).toEqual([]);
      expect(r.in.style?.clipPath).toBeUndefined();
      expect(r.in.style?.maskImage).toBeUndefined();
      expect(r.in.style?.opacity ?? 1).toBe(1);
      expect(r.in.style?.transform).toBeUndefined();
      expect(r.in.style?.zIndex).toBeUndefined();
    });
  }
});

describe('joins-fx: no black frame', () => {
  for (const c of FX_CASES) {
    it(`${c.name}: the old clip covers the frame until the new does`,
      () => {
        for (let i = 0; i < STEPS; i++) {
          const r = run(c.kind, c.props, c.frames, i / STEPS);
          expect(r.out.style?.opacity ?? 1).toBe(1);
          expect(r.out.style?.clipPath).toBeUndefined();
          const bend = r.out.filters?.find(
            (f) => f.name === 'feDisplacementMap');
          if (!bend) continue;
          // Bent pictures are grown past the frame by the largest
          // shift, so no empty edge shows.
          const shift = Number(bend.attrs.scale);
          expect(transform(r.out.style?.transform) - 1)
            .toBeGreaterThanOrEqual(shift / canvas.width);
        }
      });
  }

  it('ripple bends nothing at the ends and most mid-window',
    () => {
      for (const kind of ['ripple']) {
        const at = (t: number) => run(kind, {}, 20, t).out.filters ?? [];
        expect(at(0)).toHaveLength(0);
        expect(at(1)).toHaveLength(0);
        expect(at(0.5).length).toBeGreaterThan(0);
        const shift = (t: number) => Number(at(t).find(
          (f) => f.name === 'feDisplacementMap')?.attrs.scale ?? 0);
        expect(shift(0.5)).toBeGreaterThan(shift(0.2));
        expect(shift(0.5)).toBeGreaterThan(shift(0.8));
      }
    });
});

describe('joins-fx: the same input gives the same frames', () => {
  for (const c of FX_CASES) {
    it(`${c.name}: byte-identical on every run`, () => {
      for (let i = 0; i <= STEPS; i++) {
        const a = JSON.stringify(run(c.kind, c.props, c.frames, i / STEPS));
        const b = JSON.stringify(run(c.kind, c.props, c.frames, i / STEPS));
        expect(a).toBe(b);
      }
    });
  }

  it('a different seed is a different ripple', () => {
    for (const kind of ['ripple']) {
      const a = JSON.stringify(run(kind, { seed: 1 }, 20, 0.5));
      const b = JSON.stringify(run(kind, { seed: 2 }, 20, 0.5));
      expect(a).not.toBe(b);
    }
  });
});

describe('joins-fx: the clips grow in and never shrink', () => {
  const grid = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

  it('slices: area is non-decreasing, inside the frame, full at 1', () => {
    const pr = { bars: 8, axis: 'rows' as const, stagger: 0.4,
      reading: 'ltr' as const, ease: 'linear' as const };
    for (const axis of ['rows', 'columns'] as const) {
      let last = 0;
      for (const k of grid) {
        const rs = barRects({ ...pr, axis }, k, 1080, 1920);
        const a = area(rs);
        expect(a).toBeGreaterThanOrEqual(last - 1e-6);
        last = a;
        for (const r of rs) {
          expect(r.x).toBeGreaterThanOrEqual(-1e-6);
          expect(r.y).toBeGreaterThanOrEqual(-1e-6);
          expect(r.x + r.w).toBeLessThanOrEqual(1080 + 1.001);
          expect(r.y + r.h).toBeLessThanOrEqual(1920 + 1.001);
        }
      }
      expect(last).toBeGreaterThanOrEqual(1080 * 1920);
    }
  });

  it('slices: bars open from alternate sides', () => {
    const pr = { bars: 4, axis: 'rows' as const, stagger: 0,
      reading: 'ltr' as const, ease: 'linear' as const };
    const rs = barRects(pr, 0.5, 1080, 1920);
    expect(rs.map((r) => r.x)).toEqual([0, 540, 0, 540]);
  });

  it('slices: an Arabic piece starts columns from the right', () => {
    const pr = { bars: 4, axis: 'columns' as const, stagger: 0.5,
      reading: 'rtl' as const, ease: 'linear' as const };
    const early = barRects(pr, 0.1, 1080, 1920);
    expect(early).toHaveLength(1);
    expect(early[0]?.x).toBeGreaterThan(1080 / 2);
    const ltr = barRects({ ...pr, reading: 'ltr' }, 0.1, 1080, 1920);
    expect(ltr[0]?.x).toBe(0);
  });

  it('checker: area is non-decreasing and full at 1', () => {
    for (const order of ['wave', 'alternate'] as const) {
      const pr = { columns: 8, order, stagger: 0.5,
        reading: 'ltr' as const, ease: 'linear' as const };
      let last = 0;
      for (const k of grid) {
        const a = area(cellRects(pr, k, 1080, 1920));
        expect(a).toBeGreaterThanOrEqual(last - 1e-6);
        last = a;
      }
      expect(last).toBeGreaterThanOrEqual(1080 * 1920);
    }
  });

  it('checker: the cells are close to square and an Arabic wave starts right',
    () => {
      const pr = { columns: 6, order: 'wave' as const, stagger: 0.6,
        reading: 'rtl' as const, ease: 'linear' as const };
      const first = cellRects(pr, 0.1, 1080, 1920);
      expect(first.length).toBeGreaterThan(0);
      for (const c of first) expect(c.x).toBeGreaterThan(1080 * 0.5);
      const full = cellRects(pr, 1, 1080, 1920)[0];
      expect((full?.w ?? 1) / (full?.h ?? 1)).toBeCloseTo(1, 1);
    });

  it('checker: an alternate board opens one colour before the other',
    () => {
      const pr = { columns: 4, order: 'alternate' as const, stagger: 0.5,
        reading: 'ltr' as const, ease: 'linear' as const };
      const half = cellRects(pr, 0.4, 1080, 1920);
      const all = cellRects(pr, 1, 1080, 1920);
      expect(half.length).toBe(all.length / 2);
    });

  it('iris: the aperture covers the frame at 1 and none at 0', () => {
    const pr = { blades: 6, mode: 'open' as const, x: 0.9, y: 0.05,
      turn: 0, rotate: 0, ease: 'linear' as const };
    const clip = (k: number) => String(irisClip(pr, k, canvas).clipPath);
    expect(clip(0)).toContain("path('M");
    const pts = (s: string) => [...s.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)]
      .map((m) => [Number(m[1]), Number(m[2])] as const);
    const far = pts(clip(1));
    // The farthest corner (0, 1920) lies inside the polygon at 1:
    // every vertex is farther from the centre than that corner is.
    const cx = 0.9 * canvas.width;
    const cy = 0.05 * canvas.height;
    const reach = Math.hypot(cx, canvas.height - cy);
    for (const [x, y] of far) {
      expect(Math.hypot(x - cx, y - cy)).toBeGreaterThan(reach);
    }
  });

  it('iris: close cuts the aperture out, so the new picture frames it',
    () => {
      const pr = { blades: 6, mode: 'close' as const, x: 0.5, y: 0.5,
        turn: 0, rotate: 0, ease: 'linear' as const };
      expect(String(irisClip(pr, 0.5, canvas).clipPath))
        .toContain('evenodd');
    });
});

// Liquid is never drawn by code (5bc, 5bd): the shader-edge join is out.
it('no join draws a liquid edge', () => {
  expect(family.joins.map((j) => j.meta.id)).not.toContain('liquid');
});

it('the catalogue intro says the liquid rule once', () => {
  const text = skillIntro('').replace(/\s+/g, ' ');
  expect(text.match(/Liquid and smoke are never drawn by code/g))
    .toHaveLength(1);
  expect(text).toMatch(/supplied model, a Blender render or a generated/);
});
