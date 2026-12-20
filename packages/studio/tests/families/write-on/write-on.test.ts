import { describe, expect, it } from 'vitest';
import { schemaOf, resolveProps } from '../../../src/component';
import { CASES, DUBAI, DUBAI_AR, propsOf } from
  '../../../src/families/write-on/cases';
import { family, writeOn, writtenAt, plainNodes } from
  '../../../src/families/write-on';
import { walk, type Ctx, type StudioNode } from '../../../src/node';
import { FONTS, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const ctxAt = (frame: number, length = 72): Ctx => ({ clipId: 'c1', frame,
  length, fps: 30, canvas: { width: 1080, height: 1920, fps: 30,
    frames: 240 }, safe: SAFE, fonts: FONTS, sources: {}, derived: {},
measure: fakeMeasure });
const EN = { text: 'Dubai', lang: 'en' };
const AR = { text: 'دبي', lang: 'ar' };
const make = (text: object, o: typeof DUBAI, extra: object = {}) =>
  resolveProps(writeOn, { text, ...propsOf(o), ...extra });
const nodes = (pr: Record<string, unknown>, f: number): StudioNode[] =>
  writeOn.render(pr, ctxAt(f));
const all = (ns: StudioNode[], tag: string): StudioNode[] => {
  const out: StudioNode[] = [];
  walk(ns, (n) => { if (n.tag === tag) out.push(n); });
  return out;
};
const clipRect = (ns: StudioNode[]): { x: number; width: number } =>
  all(ns, 'rect')[0]?.attrs as { x: number; width: number };
const boxOf = (n: StudioNode) => n.style as unknown as { left: number;
  width: number; top: number; height: number };

describe('the final frame', () => {
  it.each([['en', EN, DUBAI], ['ar', AR, DUBAI_AR]] as const)(
    'is the plain frame, %s: the one filled path and nothing else',
    (_n, text, o) => {
      const pr = make(text, o);
      const last = nodes(pr, 71);
      const svg = all(last, 'svg')[0] as StudioNode;
      expect(svg.children).toEqual(plainNodes(pr as never));
      expect(all(last, 'clipPath')).toHaveLength(0);
      expect(all(last, 'path')).toHaveLength(1);
      expect(all(last, 'path')[0]?.attrs?.stroke).toBeUndefined();
    });

  it('is reached when the writing ends and held after it', () => {
    const pr = make(EN, DUBAI);
    expect(writtenAt(pr as never, 6 + 48)).toBe(1);
    expect(JSON.stringify(nodes(pr, 54))).toBe(JSON.stringify(nodes(pr, 71)));
  });
});

describe('the writing', () => {
  it('shows nothing before it starts', () => {
    const pr = make(EN, DUBAI);
    const f0 = nodes(pr, 0);
    expect(clipRect(f0).width).toBe(0);
    for (const e of all(f0, 'path').filter((n) => n.key.startsWith('e'))) {
      expect(e.style?.opacity).toBe(0);
    }
  });

  it('reveals Latin from the left and Arabic from the right', () => {
    const en = clipRect(nodes(make(EN, DUBAI), 36));
    expect(en.x).toBe(0);
    expect(en.width).toBeGreaterThan(0);
    expect(en.width).toBeLessThan(DUBAI.width);
    const ar = clipRect(nodes(make(AR, DUBAI_AR), 36));
    expect(ar.width).toBeGreaterThan(0);
    expect(ar.x + ar.width).toBeCloseTo(DUBAI_AR.width, 6);
    expect(ar.x).toBeGreaterThan(0);
  });

  it('grows the revealed part and never takes it back', () => {
    for (const [text, o] of [[EN, DUBAI], [AR, DUBAI_AR]] as const) {
      const pr = make(text, o);
      let last = 0;
      for (let f = 0; f <= 56; f += 0.5) {
        const w = clipRect(nodes(pr, f))?.width ?? o.width;
        expect(w).toBeGreaterThanOrEqual(last - 1e-9);
        last = w;
      }
    }
  });

  it('draws the first Arabic shape before the last, right to left', () => {
    const edges = (f: number) => all(nodes(make(AR, DUBAI_AR), f), 'path')
      .filter((n) => n.key.startsWith('e'));
    const at = edges(20).map((e) => Number(e.attrs?.['stroke-dashoffset']));
    const xs = edges(20).map((e) => /^M([\d.-]+)/.exec(String(e.attrs?.d))
      ?.[1]).map(Number);
    const right = xs.indexOf(Math.max(...xs));
    const left = xs.indexOf(Math.min(...xs));
    expect(at[right]).toBeLessThanOrEqual(at[left] as number);
  });

  it('gives the same nodes for the same frame, every time', () => {
    for (const f of [0, 10, 33.5, 71]) {
      const a = JSON.stringify(nodes(make(AR, DUBAI_AR), f));
      const b = JSON.stringify(nodes(make(AR, DUBAI_AR), f));
      expect(a).toBe(b);
    }
  });

  it('keeps the word inside the safe zone from the first frame', () => {
    for (const [text, o] of [[EN, DUBAI], [AR, DUBAI_AR]] as const) {
      for (const f of [0, 30, 71]) {
        const box = nodes(make(text, o, { span: 1 }), f)[0] as StudioNode;
        const s = boxOf(box);
        expect(s.left).toBeGreaterThanOrEqual(SAFE.left);
        expect(s.left + s.width).toBeLessThanOrEqual(1080 - SAFE.right + 1e-6);
        expect(s.top - s.height / 2).toBeGreaterThanOrEqual(SAFE.top);
        expect(s.top + s.height / 2).toBeLessThanOrEqual(1920 - SAFE.bottom);
      }
    }
  });
});

describe('the component', () => {
  it('has an example and cases that validate and need no browser', () => {
    const ex = writeOn.meta.example.props;
    expect(schemaOf(writeOn).safeParse(resolveProps(writeOn, ex)).success)
      .toBe(true);
    expect(writeOn.check?.(resolveProps(writeOn, ex) as never, { fps: 30,
      canvas: ctxAt(0).canvas, safe: SAFE, clipFrames: 72 })).toEqual([]);
    expect(family.cases).toBe(CASES);
    for (const c of CASES) {
      expect(c.component).toBe('write-on');
      const r = resolveProps(writeOn, c.props);
      expect(schemaOf(writeOn).safeParse(r).success, c.name).toBe(true);
      expect(writeOn.check?.(r as never, { fps: 30, canvas: ctxAt(0).canvas,
        safe: SAFE, clipFrames: c.length }), c.name).toEqual([]);
    }
  });

  it('refuses in words: two lines, a bad outline, no rest to read in', () => {
    const env = { fps: 30, canvas: ctxAt(0).canvas, safe: SAFE,
      clipFrames: 72 };
    const run = (extra: object, frames = 72) => writeOn.check?.(
      make({ text: 'a\nb', lang: 'en' }, DUBAI, extra) as never,
      { ...env, clipFrames: frames }) ?? [];
    expect(run({}).join(' ')).toMatch(/one line/);
    expect(run({ outline: 'M0 0A1 1 0 0 1 2 2' }).join(' '))
      .toMatch(/property "outline": outline: an arc/);
    expect(run({}, 60).join(' ')).toMatch(/leave 12 frames at rest/);
  });

  it('sits in the band the picture behind it is measured over', () => {
    const b = writeOn.band?.(make(EN, DUBAI) as never,
      { canvas: ctxAt(0).canvas, safe: SAFE });
    expect(b?.y0).toBeLessThan(b?.i0 ?? 0);
    expect(b?.i1).toBeLessThan(b?.y1 ?? 0);
  });
});
