// The measuring pass's rules, on made-up measurements (no browser).
import { beforeAll, describe, expect, it } from 'vitest';
import { whenStudioReady } from '../src/ready';

beforeAll(async () => { await whenStudioReady(); });
import {
  checkCut, checkGround, checkOverlap, checkSize, groundContrast,
  type Ground, type LayoutRules,
} from '../src/layout-check';
import type { TextBox, Word } from '../src/layout-probe';
import { COMPONENT_LIST } from '../src/registry';
import { sceneAt } from '../src/scene';
import { walk } from '../src/node';
import { validateComposition } from '../src/validate';
import { exampleCompositions, fakeMeasure, prepared } from './helpers';

const RULES: LayoutRules = { canvas: { width: 1080, height: 1920 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 }, minPx: 24,
  minContrast: 4.5 };

const word = (text: string, x: number, y: number, w = 100, h = 40): Word =>
  ({ text, x, y, w, h });

function box(words: Word[], over: Partial<TextBox> = {}): TextBox {
  const x = Math.min(...words.map((w) => w.x));
  const y = Math.min(...words.map((w) => w.y));
  return { clip: 'c1', key: 'k', text: words.map((w) => w.text).join(' '),
    color: 'rgb(255, 255, 255)', size: 48, opacity: 1, x, y,
    w: Math.max(...words.map((w) => w.x + w.w)) - x,
    h: Math.max(...words.map((w) => w.y + w.h)) - y, words, ...over };
}

const ground = (v: number): Ground => ({ width: 1080, height: 1920,
  scale: 1, rgba: new Uint8Array(1080 * 1920 * 4).fill(v) });

describe('cut words', () => {
  it('passes words inside the safe area', () => {
    expect(checkCut(box([word('Open', 100, 400), word('daily', 220, 400)]),
      RULES)).toEqual([]);
  });
  it('names the words the frame cuts, English', () => {
    const f = checkCut(box([word('Open', 100, 400),
      word('weekends', 1000, 400, 200)]), RULES);
    expect(f).toHaveLength(1);
    expect(f[0]?.message).toContain('"weekends"');
    expect(f[0]?.message).toContain('cut by the frame');
    expect(f[0]?.message).not.toContain('"Open"');
  });
  it('names the words the safe area cuts, Arabic', () => {
    const f = checkCut(box([word('مفتوح', 500, 400),
      word('يوميا', 40, 400)], { text: 'مفتوح يوميا' }), RULES);
    expect(f[0]?.message).toContain('"يوميا"');
    expect(f[0]?.message).toContain('safe area');
  });
  it('refuses text under the bottom safe band', () => {
    const f = checkCut(box([word('Call', 100, 1300)]), RULES);
    expect(f[0]?.message).toContain('safe area');
  });
});

describe('overlap', () => {
  it('refuses words that land on each other, naming both', () => {
    const a = box([word('Sale', 100, 400)], { clip: 'a', key: 'a' });
    const b = box([word('Today', 140, 410)], { clip: 'b', key: 'b' });
    const f = checkOverlap([a, b]);
    expect(f).toHaveLength(1);
    expect(f[0]?.message).toContain('"Sale"');
    expect(f[0]?.message).toContain('"Today"');
  });
  it('lets boxes with room between their words stand', () => {
    const a = box([word('Sale', 100, 400)], { clip: 'a' });
    const b = box([word('Today', 100, 460)], { clip: 'b' });
    expect(checkOverlap([a, b])).toEqual([]);
  });
  it('does not take an empty corner of a box for overlap', () => {
    const a = box([word('One', 100, 400), word('two', 100, 600)],
      { clip: 'a' });
    const b = box([word('Mid', 100, 480)], { clip: 'b' });
    expect(checkOverlap([a, b])).toEqual([]);
  });
});

describe('size', () => {
  it('refuses text under the smallest size', () => {
    const f = checkSize(box([word('Terms', 100, 400)], { size: 20 }), RULES);
    expect(f[0]?.message).toContain('20.0 px');
    expect(f[0]?.message).toContain('24.0 px');
  });
  it('scales the smallest size with the canvas', () => {
    const wide = { ...RULES, canvas: { width: 2160, height: 3840 } };
    const at = (size: number) =>
      checkSize(box([word('a', 1, 1)], { size }), wide);
    expect(at(40)).toHaveLength(1);
    expect(at(48)).toEqual([]);
  });
});

describe('ground contrast', () => {
  const b = box([word('Open', 100, 400)]);
  it('refuses white text on a light ground', () => {
    expect(checkGround(b, ground(230), RULES)[0]?.message)
      .toContain('to 1');
  });
  it('passes white text on a dark ground', () => {
    expect(groundContrast(b, ground(20))).toBeGreaterThan(10);
    expect(checkGround(b, ground(20), RULES)).toEqual([]);
  });
  it('is judged by the worst few pixels, not the mean', () => {
    const g = ground(10);
    for (let y = 400; y < 440; y++) {
      for (let x = 100; x < 160; x++) {
        const o = (y * 1080 + x) * 4;
        g.rgba[o] = 255; g.rgba[o + 1] = 255; g.rgba[o + 2] = 255;
      }
    }
    expect(checkGround(b, g, RULES)).toHaveLength(1);
  });
  it('follows a ground drawn at twice the size', () => {
    const g: Ground = { width: 2160, height: 3840, scale: 2,
      rgba: new Uint8Array(2160 * 3840 * 4).fill(20) };
    expect(checkGround(b, g, RULES)).toEqual([]);
  });
});

// LEDGER 4ai: no component lays a plate over a picture. A text clip
// may carry a designed card (radius, flat colour); never a plate.
describe('no plate over a picture (4ai)', () => {
  it('has no plate colour or plate opacity prop in the catalogue', () => {
    const bad = COMPONENT_LIST.flatMap((c) => c.props
      .filter((s) => /plate/i.test(s.name) && s.kind !== 'source')
      .map((s) => `${c.meta.id}.${s.name}`));
    expect(bad).toEqual([]);
  });

  it('renders no plate node over a picture in any example', () => {
    const found: string[] = [];
    for (const { id, raw } of exampleCompositions()) {
      const v = validateComposition(raw);
      if (!v.ok) throw new Error(`${id}: example does not validate`);
      const pre = prepared(v.composition);
      const clip = pre.composition.tracks[0]?.clips[0];
      for (let f = clip?.from ?? 0; f <= (clip?.to ?? 0); f += 6) {
        for (const layer of sceneAt(pre, f, fakeMeasure)) {
          walk(layer.nodes, (n) => {
            if (/plate/i.test(n.key) && n.tag !== 'img') {
              found.push(`${id}:${n.key}`);
            }
          });
        }
      }
    }
    expect([...new Set(found)]).toEqual([]);
  });
});
