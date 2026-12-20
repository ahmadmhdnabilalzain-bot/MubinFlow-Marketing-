import { describe, expect, it } from 'vitest';
import { amountAt, layoutOf, textWarp } from
  '../../../src/families/text-warp/text-warp';
import { family } from '../../../src/families/text-warp';
import { resolveProps } from '../../../src/component';
import type { Ctx, StudioNode } from '../../../src/node';
import { FONTS, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });

function ctxAt(frame: number): Ctx {
  return { clipId: 'c', frame, length: 90, fps: 30,
    canvas: { width: 1080, height: 1920, fps: 30, frames: 240 },
    safe: SAFE, fonts: FONTS as unknown as Ctx['fonts'], sources: {},
    derived: {}, measure: fakeMeasure };
}

const propsOf = (o: Record<string, unknown>) => resolveProps(textWarp, o);
const nodes = (o: Record<string, unknown>, f: number): StudioNode[] =>
  textWarp.render(propsOf(o), ctxAt(f));

/** A canvas double that records what is drawn and read back. */
function fakeCanvas(log: { text: string[]; put: Uint8ClampedArray[] }) {
  const flats: Uint8ClampedArray[] = [];
  const c2d = {
    fillText: (t: string) => { log.text.push(t); },
    getImageData: (_x: number, _y: number, w: number, h: number) => {
      const data = new Uint8ClampedArray(w * h * 4)
        .map((_v, i) => (i * 37) % 251);
      flats.push(data);
      return { data };
    },
    createImageData: (w: number, h: number) =>
      ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (d: { data: Uint8ClampedArray }) => { log.put.push(d.data); },
  } as unknown as CanvasRenderingContext2D;
  const scratch = { getContext: () => c2d, width: 0, height: 0 };
  const cv = { ownerDocument: { createElement: () => scratch },
    getContext: () => c2d } as unknown as HTMLCanvasElement;
  return { cv, flats };
}

describe('text-warp, safe zone', () => {
  const kinds = ['arc', 'wave', 'flag', 'bulge'];
  for (const lang of ['en', 'ar'] as const) {
    for (const kind of kinds) {
      for (const y of [0, 0.5, 1]) {
        it(`${lang} ${kind} y=${y} stays inside the safe zone`, () => {
          const text = lang === 'en' ? EN('Dubai after dark\nopen late')
            : AR('دبي تنبض بالحياة\nمفتوح حتى متأخر');
          const lay = layoutOf(propsOf({ text, kind, y, size: 200,
            amount: kind === 'bulge' ? 1.5 : 1 }) as never, ctxAt(40));
          expect(lay.left).toBeGreaterThanOrEqual(SAFE.left);
          expect(lay.left + lay.w).toBeLessThanOrEqual(1080 - SAFE.right);
          expect(lay.top).toBeGreaterThanOrEqual(SAFE.top);
          expect(lay.top + lay.h).toBeLessThanOrEqual(1920 - SAFE.bottom);
        });
      }
    }
  }

  it('shrinks a long line to the safe width, as other type does', () => {
    const lay = layoutOf(propsOf({ text: EN('A very long line of words '
      + 'that cannot fit'), size: 360 }) as never, ctxAt(40));
    expect(lay.w).toBeLessThanOrEqual(1080 - SAFE.left - SAFE.right);
  });
});

describe('text-warp, one run', () => {
  it('Arabic is one canvas node and each line is drawn whole', () => {
    const text = 'دبي تنبض بالحياة';
    const out = nodes({ text: AR(`${text}\nمفتوح`), kind: 'wave' }, 30);
    expect(out).toHaveLength(1);
    expect(out[0]?.children).toHaveLength(1);
    const cv = out[0]?.children?.[0];
    expect(cv?.tag).toBe('canvas');
    const log = { text: [] as string[], put: [] as Uint8ClampedArray[] };
    cv?.draw?.(fakeCanvas(log).cv);
    expect(log.text).toEqual([text, 'مفتوح']);
    expect(log.text.every((t) => t.length > 1)).toBe(true);
  });

  it('an Arabic line is never split into letters or words', () => {
    const out = nodes({ text: AR('دبي تنبض بالحياة'), kind: 'arc' }, 30);
    const log = { text: [] as string[], put: [] as Uint8ClampedArray[] };
    out[0]?.children?.[0]?.draw?.(fakeCanvas(log).cv);
    expect(log.text).toEqual(['دبي تنبض بالحياة']);
  });

  it('draws right to left for Arabic and left to right for English', () => {
    expect(nodes({ text: AR('دبي') }, 3)[0]?.dir).toBe('rtl');
    expect(nodes({ text: EN('Dubai') }, 3)[0]?.dir).toBe('ltr');
  });
});

describe('text-warp, flat at the start', () => {
  it('has strength 0 at frame 0 and the full amount after buildIn', () => {
    const pr = propsOf({ text: EN('Dubai'), amount: 0.6, buildIn: 20 });
    expect(amountAt(pr as never, 0)).toBe(0);
    expect(amountAt(pr as never, 20)).toBeCloseTo(0.6, 9);
    expect(amountAt(pr as never, 10)).toBeGreaterThan(0);
    expect(amountAt(pr as never, 10)).toBeLessThan(0.6);
  });

  it('puts the flat pixels as they are at amount 0', () => {
    for (const kind of ['arc', 'wave', 'flag', 'bulge']) {
      const out = nodes({ text: EN('Dubai'), kind, amount: 0 }, 5);
      const log = { text: [] as string[], put: [] as Uint8ClampedArray[] };
      const { cv, flats } = fakeCanvas(log);
      out[0]?.children?.[0]?.draw?.(cv);
      expect(log.put).toHaveLength(1);
      const got = log.put[0] as Uint8ClampedArray;
      expect(Buffer.from(got).equals(Buffer.from(flats[0] as never)))
        .toBe(true);
    }
  });
});

describe('text-warp, bent', () => {
  it('moves pixels once the amount is above 0', () => {
    for (const kind of ['arc', 'wave', 'flag', 'bulge']) {
      const out = nodes({ text: EN('Dubai'), kind, amount: 0.8 }, 40);
      const log = { text: [] as string[], put: [] as Uint8ClampedArray[] };
      const { cv, flats } = fakeCanvas(log);
      out[0]?.children?.[0]?.draw?.(cv);
      const got = log.put[0] as Uint8ClampedArray;
      expect(Buffer.from(got).equals(Buffer.from(flats[0] as never)))
        .toBe(false);
    }
  });
});

describe('text-warp, refusals and family', () => {
  const env = { fps: 30, canvas: ctxAt(0).canvas, safe: SAFE,
    clipFrames: 90 };
  it('refuses three lines, a folded bulge and a build past the clip', () => {
    const chk = (o: Record<string, unknown>) =>
      textWarp.check?.(propsOf(o) as never, env) ?? [];
    expect(chk({ text: EN('a\nb\nc') }).join()).toContain('3 lines');
    expect(chk({ text: EN('a'), kind: 'bulge', amount: -0.9 }).join())
      .toContain('folds');
    expect(chk({ text: EN('a'), buildIn: 90 }).join()).toContain('buildIn');
    expect(chk({ text: EN('a\nb') })).toEqual([]);
  });

  it('is one family with an example and cases in both languages', () => {
    expect(family.components.map((c) => c.meta.id)).toEqual(['text-warp']);
    const langs = new Set(family.cases.map((c) =>
      (c.props.text as { lang: string }).lang));
    expect([...langs].sort()).toEqual(['ar', 'en']);
  });
});
