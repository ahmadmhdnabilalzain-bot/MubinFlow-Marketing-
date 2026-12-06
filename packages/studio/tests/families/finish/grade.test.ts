import { describe, expect, it } from 'vitest';
import { grade } from '../../../src/families/finish/grade';
import { finishExample } from '../../../src/examples';
import { validateComposition } from '../../../src/validate';
import { resolveFinishProps } from '../../../src/finish';
import { at, env, flat } from './kit';

const run = (img: ReturnType<typeof flat>, given: Record<string, unknown>) =>
  grade.apply(img, resolveFinishProps(grade, given) as never, env());
const flatten = { contrast: 0 };

describe('grade', () => {
  it('leaves a picture alone with neutral settings', () => {
    const img = run(flat(8, 8, 0.3), flatten);
    expect(at(img, 3, 3)).toBeCloseTo(0.3, 3);
  });

  it('gain scales the highlights, lift raises the shadows', () => {
    expect(at(run(flat(4, 4, 0.5), { ...flatten, gain: 1.2 }), 0, 0))
      .toBeCloseTo(0.6, 2);
    expect(at(run(flat(4, 4, 0.0), { ...flatten, lift: 0.05 }), 0, 0))
      .toBeCloseTo(0.05, 3);
  });

  it('warmth moves red up and blue down, green not at all', () => {
    const img = run(flat(4, 4, 0.4), { ...flatten, warmth: 1 });
    expect(at(img, 0, 0, 0)).toBeGreaterThan(0.4);
    expect(at(img, 0, 0, 2)).toBeLessThan(0.4);
    expect(at(img, 0, 0, 1)).toBeCloseTo(0.4, 3);
  });

  it('contrast is an S: darker shadows, lighter highlights, mid held', () => {
    const lo = at(run(flat(4, 4, 0.05), { contrast: 1 }), 0, 0);
    const hi = at(run(flat(4, 4, 0.7), { contrast: 1 }), 0, 0);
    expect(lo).toBeLessThan(0.05);
    expect(hi).toBeGreaterThan(0.7);
  });

  it('less saturation moves a colour toward its grey', () => {
    const img = flat(4, 4, 0.2);
    for (let i = 0; i < img.data.length; i += 4) img.data[i] = 0.8;
    const out = run(img, { ...flatten, saturation: 0.6 });
    expect(at(out, 0, 0, 0) - at(out, 0, 0, 1))
      .toBeLessThan(0.6 * 0.99);
  });

  it('holds a protected brand colour within 2 levels of 255', () => {
    // #c8102e as linear light
    const lin = (v: number) => ((v / 255 + 0.055) / 1.055) ** 2.4;
    const brand = [200, 16, 46].map(lin);
    const img = flat(4, 4, 0);
    for (let i = 0; i < img.data.length; i += 4) {
      brand.forEach((v, c) => { img.data[i + c] = v; });
    }
    const out = run(img, { warmth: 1, contrast: 1, saturation: 1.4,
      gain: 1.3, protect: '#c8102e', protectRange: 0.2 });
    brand.forEach((v, c) => expect(Math.abs(at(out, 1, 1, c) - v))
      .toBeLessThan(0.002));
  });

  it('has a worked example that validates', () => {
    expect(validateComposition(finishExample(grade)).ok).toBe(true);
  });
});
