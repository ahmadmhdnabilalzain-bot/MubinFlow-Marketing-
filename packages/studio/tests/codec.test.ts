// The finish chain's picture path: PNG, linear light, and back.
import { describe, expect, it } from 'vitest';
import {
  decodePng, encodePng, fromLinear, toLinear, type Raw,
} from '../src/pngcodec';
import { finishFrame } from '../src/finishrun';
import { validateComposition } from '../src/validate';
import { composition } from './helpers';

/** A picture of every 8-bit level in each channel, plus noise rows. */
function levels(): Raw {
  const w = 256;
  const h = 6;
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const k = y % 3;
      rgba[i] = k === 0 ? x : (x * 7 + y) & 255;
      rgba[i + 1] = k === 1 ? x : (x * 13 + y * 5) & 255;
      rgba[i + 2] = k === 2 ? x : 255 - x;
      rgba[i + 3] = 255;
    }
  }
  return { width: w, height: h, rgba };
}

const comp = (finish: unknown[]) => {
  const v = validateComposition(composition([], { finish }));
  if (!v.ok) {
    // a composition needs a clip: give it one
    const r = composition([{ id: 'g', component: 'glow', from: 0, to: 9,
      props: {} }], { finish });
    const w = validateComposition(r);
    if (!w.ok) throw new Error(w.refusals.map((x) => x.message).join(';'));
    return w.composition;
  }
  return v.composition;
};

describe('png and linear light', () => {
  it('reads back exactly what it wrote', () => {
    const r = levels();
    const back = decodePng(encodePng(r));
    expect(back.width).toBe(r.width);
    expect(Buffer.from(back.rgba).equals(Buffer.from(r.rgba))).toBe(true);
  });

  it('turns every 8-bit level to linear and back to the same level', () => {
    const r = levels();
    const back = fromLinear(toLinear(r));
    expect(Buffer.from(back.rgba).equals(Buffer.from(r.rgba))).toBe(true);
  });

  it('puts mid grey at its linear value, 0 at 0 and 255 at 1', () => {
    const img = toLinear({ width: 3, height: 1, rgba: Uint8Array.from(
      [0, 128, 255, 255, 128, 128, 128, 255, 255, 0, 0, 255]) });
    expect(img.data[0]).toBe(0);
    expect(img.data[1]).toBeCloseTo(0.2158, 3);
    expect(img.data[2]).toBeCloseTo(1, 6);
  });

  it('refuses what it cannot read', () => {
    expect(() => decodePng(Buffer.from('nope'))).toThrow('not a PNG');
  });
});

describe('the finish chain on a frame', () => {
  const png = encodePng(levels());

  it('passes a frame through untouched with no step', () => {
    expect(finishFrame(comp([]), 3, png)).toBe(png);
  });

  it('passes it through outside a step\'s frames', () => {
    const c = comp([{ id: 'e', kind: 'vignette', from: 5, to: 8,
      props: {} }]);
    expect(finishFrame(c, 2, png)).toBe(png);
    expect(finishFrame(c, 9, png)).toBe(png);
  });

  it('gives the same bytes every time, and changes the corners', () => {
    const c = comp([{ id: 'e', kind: 'vignette',
      props: { amount: 0.8, radius: 0 } }]);
    const a = finishFrame(c, 1, png);
    expect(a.equals(finishFrame(c, 1, png))).toBe(true);
    expect(a.equals(png)).toBe(false);
  });
});
