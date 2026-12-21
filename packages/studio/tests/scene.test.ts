import {
  afterEach, beforeAll, describe, expect, it, vi,
} from 'vitest';
import { whenStudioReady } from '../src/ready';
import { clipLive, sceneAt } from '../src/scene';
import { walk, type StudioNode } from '../src/node';
import {
  LANG_GAP, readingFrames, neededFrames,
} from '../src/components/endcard';
import { formatNumber } from '../src/components/counter';
import { validateComposition } from '../src/validate';
import type { TextValue } from '../src/props';
import {
  composition, exampleCompositions, fakeMeasure, prepared,
} from './helpers';

function build(raw: unknown) {
  const v = validateComposition(raw);
  if (!v.ok) throw new Error(v.refusals.map((r) => r.message).join('; '));
  return prepared(v.composition);
}

const frames = (raw: unknown, f: number) =>
  sceneAt(build(raw), f, fakeMeasure);
const EN = (text: string): TextValue => ({ text, lang: 'en' });
const AR = (text: string): TextValue => ({ text, lang: 'ar' });

beforeAll(async () => { await whenStudioReady(); });
afterEach(() => vi.restoreAllMocks());

describe('every component is a pure function of props and frame', () => {
  for (const { id, raw } of exampleCompositions()) {
    it(`${id}: same frame twice is identical, with no clock or chance`,
      () => {
        const pre = build(raw);
        const last = pre.composition.tracks[0]?.clips[0]?.to ?? 0;
        const probe = [0, 1, 7, Math.floor(last / 2), last];
        const first = probe.map((f) => sceneAt(pre, f, fakeMeasure));
        vi.spyOn(Date, 'now').mockImplementation(() => {
          throw new Error('clock read');
        });
        vi.spyOn(Math, 'random').mockImplementation(() => {
          throw new Error('chance read');
        });
        const second = probe.map((f) => sceneAt(pre, f, fakeMeasure));
        expect(JSON.stringify(second)).toBe(JSON.stringify(first));
      });

    it(`${id}: keys are unique and numbers are finite in every frame`,
      () => {
        const pre = build(raw);
        const clip = pre.composition.tracks[0]?.clips[0];
        for (let f = clip?.from ?? 0; f <= (clip?.to ?? 0); f += 3) {
          for (const layer of sceneAt(pre, f, fakeMeasure)) {
            const keys = new Set<string>();
            walk(layer.nodes, (n) => {
              expect(keys.has(n.key), `${n.key} at ${f}`).toBe(false);
              keys.add(n.key);
              for (const v of Object.values(n.style ?? {})) {
                if (typeof v === 'number') {
                  expect(Number.isFinite(v)).toBe(true);
                }
                if (typeof v === 'string') expect(v).not.toContain('NaN');
              }
            });
          }
        }
      });
  }
});

function leaves(nodes: StudioNode[]): string[] {
  const out: string[] = [];
  walk(nodes, (n) => {
    if (n.text !== undefined && !n.children) out.push(n.text);
  });
  return out;
}

describe('headline', () => {
  const mk = (text: object, build: string) => composition([{ id: 'h',
    component: 'headline', from: 0, to: 119,
    props: { text, build, size: 120, stagger: 5, duration: 10 } }]);

  it('builds word by word: later words arrive later', () => {
    const raw = mk(EN('one two three'), 'word');
    const at = (f: number) => (frames(raw, f)[0]?.nodes[0]?.children ?? [])
      .flatMap((l) => l.children ?? [])
      .map((w) => Number(w.style?.opacity));
    expect(at(0)).toEqual([0, 0, 0]);
    const mid = at(7);
    expect(mid[0]).toBeGreaterThan(mid[1] as number);
    expect(mid[1]).toBeGreaterThan(mid[2] as number);
    expect(at(60)).toEqual([1, 1, 1]);
  });

  it('builds by letter in Latin: one node per letter', () => {
    const raw = mk(EN('Hi you'), 'letter');
    const l = leaves(frames(raw, 90)[0]?.nodes ?? []).filter((t) => t !== ' ');
    expect(l).toEqual(['H', 'i', 'y', 'o', 'u']);
  });

  it('never splits Arabic: every leaf is a whole word', () => {
    const text = 'صُنعت ببطء تستحق الانتظار';
    for (const build of ['word', 'line']) {
      const raw = mk(AR(text), build);
      const parts = leaves(frames(raw, 90)[0]?.nodes ?? [])
        .map((t) => t.trim()).filter(Boolean);
      const whole = text.split(' ');
      if (build === 'word') expect(parts).toEqual(whole);
      else expect(parts.join(' ')).toBe(text);
    }
  });

  it('refuses to render Arabic by letter even if validation is skipped', () => {
    const pre = build(mk(AR('مرحبا'), 'word'));
    const clip = pre.composition.tracks[0]?.clips[0];
    if (clip) clip.props.build = 'letter';
    expect(() => sceneAt(pre, 5, fakeMeasure)).toThrow(/never split/);
  });

  it('gives Arabic no letter-spacing and right-to-left direction', () => {
    const nodes = frames(mk(AR('مرحبا بكم'), 'word'), 60)[0]?.nodes ?? [];
    expect(nodes[0]?.dir).toBe('rtl');
    expect(nodes[0]?.style?.letterSpacing).toBe(0);
    expect(nodes[0]?.style?.direction).toBe('rtl');
  });

  it('shrinks the size to fit the safe width', () => {
    const raw = composition([{ id: 'h', component: 'headline', from: 0,
      to: 89, props: { text: EN('A very long headline indeed'),
        size: 400 } }]);
    const size = Number(frames(raw, 80)[0]?.nodes[0]?.style?.fontSize);
    expect(size).toBeLessThan(400);
    expect(fakeMeasure('A very long headline indeed', '', 700, size))
      .toBeLessThanOrEqual(1080 - 130 + 0.5);
  });

  it('enters Arabic from the right and Latin from below', () => {
    const t = (n: object) => String(frames(mk(n, 'word'), 2)[0]?.nodes[0]
      ?.children?.[0]?.children?.[0]?.style?.transform);
    expect(t(EN('one two'))).toMatch(/translate\(0px, [\d.]+px\)/);
    expect(t(AR('مرحبا بكم'))).toMatch(/translate\([\d.]+px, 0px\)/);
  });
});

describe('counter', () => {
  const mk = (p: object) => composition([{ id: 'n', component: 'counter',
    from: 0, to: 119, props: { to: 2400, duration: 40, ...p } }]);
  const slots = (raw: unknown, f: number) => frames(raw, f)[0]?.nodes[0]
    ?.children?.find((c) => c.key === 'num')?.children ?? [];

  it('keeps the same number of fixed-width slots on every frame', () => {
    const raw = mk({});
    const base = slots(raw, 0).map((s) => s.style?.width);
    expect(base.length).toBe(5);
    for (let f = 1; f < 80; f += 4) {
      expect(slots(raw, f).map((s) => s.style?.width)).toEqual(base);
    }
  });

  it('ends exactly on the target and stays', () => {
    const raw = mk({});
    const text = (f: number) => slots(raw, f).map((s) => s.text).join('')
      .replace(/ /g, '');
    expect(text(60)).toBe('2,400');
    expect(text(119)).toBe('2,400');
    expect(text(0)).toBe('0');
  });

  it('never goes backwards while counting up', () => {
    const raw = mk({});
    let prev = -1;
    for (let f = 0; f < 60; f++) {
      const v = Number(slots(raw, f).map((s) => s.text).join('')
        .replace(/[ ,]/g, ''));
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });

  it('writes Eastern digits on request, number left to right', () => {
    const raw = mk({ digits: 'eastern' });
    const row = frames(raw, 100)[0]?.nodes[0];
    expect(slots(raw, 100).map((s) => s.text).join('').trim())
      .toBe('٢٬٤٠٠');
    expect(row?.style?.direction).toBe('ltr');
  });

  it('formats decimals and thousands', () => {
    expect(formatNumber(1234567.891, 2)).toBe('1,234,567.89');
    expect(formatNumber(0, 0)).toBe('0');
    expect(formatNumber(12, 1)).toBe('12.0');
  });
});

describe('caption', () => {
  const words = ['a', 'b', 'c', 'd', 'e', 'f'].map((text, i) => ({
    text, lang: 'en', from: 5 + i * 10, to: 13 + i * 10 }));
  const raw = composition([{ id: 'c', component: 'caption', from: 0, to: 119,
    props: { words, perPage: 3 } }]);
  const shown = (f: number) => (frames(raw, f)[0]?.nodes[0]?.children ?? [])
    .map((n) => n.text);

  it('shows nothing before the first word', () => {
    expect(frames(raw, 2)[0]?.nodes ?? []).toEqual([]);
  });

  it('shows a page of three, then the next page', () => {
    expect(shown(20)).toEqual(['a', 'b', 'c']);
    expect(shown(50)).toEqual(['d', 'e', 'f']);
  });

  it('lights the word being said and dims the ones to come', () => {
    const kids = frames(raw, 16)[0]?.nodes[0]?.children ?? [];
    expect(kids[1]?.style?.color).toBe('#f2c14e');
    expect(kids[0]?.style?.color).toBe('#ffffff');
    expect(kids[2]?.style?.opacity).toBeCloseTo(0.45);
    expect(kids[1]?.style?.opacity).toBe(1);
  });
});

describe('end card', () => {
  it('follows the arithmetic of end-cards.md', () => {
    // The worked case: 15 English words, 14 Arabic, 30 fps: 174 frames.
    expect(readingFrames(15, 14, 30)).toBe(174);
    // The shortened case: 11 and 11 words: 147 frames.
    expect(readingFrames(11, 11, 30)).toBe(147);
    // One language: no shared hold.
    expect(readingFrames(5, 0, 30)).toBe(Math.ceil(1.55 * 30) + 24);
  });

  it('counts a link as one word', () => {
    const pr = { mark: [EN('Northlight')], action: [EN('Book your visit')],
      address: EN('northlight.example'), terms: [EN('Terms apply.')],
      ground: '', groundOpacity: 1, color: '', accent: '', accentText: '' };
    expect(neededFrames(pr, 30)).toBe(readingFrames(6, 0, 30));
  });

  it('has its ground at frame 0 and everything at rest by frame 24', () => {
    const raw = composition([{ id: 'e', component: 'end-card', from: 0,
      to: 149, props: { mark: [EN('Northlight')],
        action: [EN('Book your visit')], address: EN('northlight.example'),
        terms: [EN('Terms apply.')] } }]);
    const at = (f: number) => JSON.stringify(frames(raw, f)[0]?.nodes);
    expect(at(0)).toContain('ground');
    expect(at(24)).toBe(at(100));
    expect(at(10)).not.toBe(at(100));
  });
});

describe('picture', () => {
  const mk = (p: object, from = 0) => composition([{ id: 'p',
    component: 'picture', from, to: from + 99,
    props: { source: 'scene', ...p } }]);

  it('pushes in linearly and covers the canvas', () => {
    const img = (f: number) => frames(mk({ push: 1.1 }), f)[0]?.nodes[0]
      ?.children?.[0];
    expect(String(img(0)?.style?.transform)).toContain('scale(1)');
    expect(String(img(99)?.style?.transform)).toContain('scale(1.1)');
    expect(Number(img(0)?.style?.height)).toBeGreaterThanOrEqual(1920);
  });

  it('draws no flat band unless asked', () => {
    const none = frames(mk({}), 10)[0]?.nodes[0]?.children
      ?.find((c) => c.key === 'scrim');
    expect(none).toBeUndefined();
    const band = frames(mk({ scrim: 'band' }), 10)[0]?.nodes[0]?.children
      ?.find((c) => c.key === 'scrim');
    expect(band).toBeDefined();
  });

  it('reads the footage frame for the time, and holds the last', () => {
    const raw = composition([{ id: 'p', component: 'picture', from: 0,
      to: 239, props: { source: 'clip' } }]);
    const src = (f: number) => String(frames(raw, f)[0]?.nodes[0]
      ?.children?.[0]?.src);
    expect(src(0)).toBe('frames/clip/00001.jpg');
    expect(src(30)).toBe('frames/clip/00031.jpg');
    expect(src(239)).toBe('frames/clip/00233.jpg');
  });

  it('passes the grade as lift, gamma, gain and saturation', () => {
    const g = frames(mk({ lift: 0.02, gamma: 1.1, gain: 0.95,
      saturation: 0.8 }), 5)[0]?.nodes[0]?.children?.[0]?.grade;
    expect(g).toEqual({ lift: 0.02, gamma: 1.1, gain: 0.95,
      saturation: 0.8 });
  });
});

describe('the panel behind text', () => {
  const mk = (p: object = {}) => composition([{ id: 'h',
    component: 'headline', from: 0, to: 89,
    props: { text: EN('Just listed'), ...p } }]);
  const panel = (raw: unknown, f = 30) => frames(raw, f)[0]?.nodes
    .find((n) => n.key === 'panel');

  it('is absent unless asked: no plate is laid on a picture', () => {
    expect(panel(mk())).toBeUndefined();
  });

  it('is solid, rounded and shadowed when asked, never feathered', () => {
    const s = panel(mk({ panel: 'solid' }))?.style ?? {};
    expect(String(s.background)).toBe('#101114');
    expect(Number(s.borderRadius)).toBeGreaterThan(0);
    expect(String(s.boxShadow)).toContain('rgba');
    expect(s.maskImage).toBeUndefined();
    expect(s.backdropFilter).toBeUndefined();
  });

  it('is there at full strength before the first word is readable', () => {
    expect(Number(panel(mk({ panel: 'solid' }), 3)?.style?.opacity))
      .toBe(1);
  });
});

describe('preroll, settled first frames', () => {
  it('starts a clip part-way through its own timeline', () => {
    const mk = (preroll: number) => composition([{ id: 'h',
      component: 'headline', from: 0, to: 89, preroll,
      props: { text: EN('one two three'), build: 'word' } }]);
    const op = (raw: unknown) => (frames(raw, 0)[0]?.nodes[0]?.children ?? [])
      .flatMap((l) => l.children ?? []).map((w) => Number(w.style?.opacity));
    expect(op(mk(0))).toEqual([0, 0, 0]);
    expect(op(mk(60))).toEqual([1, 1, 1]);
    const mid = op(mk(8));
    expect(mid[0]).toBeGreaterThan(0);
    expect(mid[2]).toBeLessThan(mid[0] as number);
  });
});

describe('counter and caption never average values', () => {
  it('uses the whole frame for the value, whatever the shutter', () => {
    const raw = composition([{ id: 'n', component: 'counter', from: 0,
      to: 119, props: { to: 2400, duration: 40 } }]);
    const text = (f: number) => frames(raw, f)[0]?.nodes[0]?.children
      ?.find((c) => c.key === 'num')?.children?.map((s) => s.text).join('');
    for (const f of [10, 20, 30]) {
      expect(text(f + 0.2)).toBe(text(f));
      expect(text(f - 0.45)).toBe(text(f));
      expect(text(f + 0.45)).toBe(text(f));
    }
  });
});

describe('picture move', () => {
  it('eases: per-frame displacement changes smoothly, never jumps', () => {
    const raw = composition([{ id: 'p', component: 'picture', from: 0,
      to: 119, props: { source: 'scene', push: 1.12, driftX: -80 } }]);
    const pos: number[] = [];
    for (let f = 0; f < 120; f++) {
      const t = String(frames(raw, f)[0]?.nodes[0]?.children?.[0]
        ?.style?.transform);
      pos.push(Number(/translate\(([-\d.e]+)px/.exec(t)?.[1]));
    }
    const v = pos.slice(1).map((x, i) => x - (pos[i] as number));
    // Speed starts and ends near zero, and its change per frame is tiny.
    expect(Math.abs(v[0] as number)).toBeLessThan(0.1);
    expect(Math.abs(v[v.length - 1] as number)).toBeLessThan(0.1);
    const jerk = v.slice(1).map((x, i) => Math.abs(x - (v[i] as number)));
    expect(Math.max(...jerk)).toBeLessThan(0.15);
    expect(Math.max(...v.map(Math.abs))).toBeGreaterThan(1);
  });
});

describe('layers and clips', () => {
  it('draws only clips that cover the frame, in layer order', () => {
    const raw = composition([
      { id: 'top', component: 'headline', from: 10, to: 50, layer: 5,
        props: { text: EN('Top') } },
      { id: 'under', component: 'picture', from: 0, to: 99, layer: 0,
        props: { source: 'scene' } }]);
    expect(frames(raw, 5).map((l) => l.clipId)).toEqual(['under']);
    expect(frames(raw, 20).map((l) => l.clipId)).toEqual(['under', 'top']);
    expect(frames(raw, 60).map((l) => l.clipId)).toEqual(['under']);
  });
});

describe('kinetic line, highlight, pair, lower third, text mask', () => {
  it('kinetic line peaks inside the safe width with the overshoot', () => {
    const raw = composition([{ id: 'k', component: 'kinetic-line', from: 0,
      to: 89, props: { text: EN('A fairly long kinetic line here'),
        size: 300 } }]);
    for (let f = 0; f < 30; f++) {
      const n = frames(raw, f)[0]?.nodes[0];
      const px = Number(n?.style?.fontSize);
      const scale = Number(/scale\(([\d.]+)\)/.exec(
        String(n?.style?.transform))?.[1]);
      const w = fakeMeasure(String(n?.text), '', 700, px) * scale;
      expect(w).toBeLessThanOrEqual(1080 - 130 + 1);
    }
  });

  it('kinetic line tracks Latin and never Arabic', () => {
    const mk = (t: object) => composition([{ id: 'k',
      component: 'kinetic-line', from: 0, to: 89, props: { text: t } }]);
    expect(frames(mk(EN('Hello')), 0)[0]?.nodes[0]?.style?.letterSpacing)
      .toBe('0.12em');
    expect(frames(mk(AR('مرحبا')), 0)[0]?.nodes[0]?.style?.letterSpacing)
      .toBe(0);
  });

  it('highlight grows its mark from the reading start', () => {
    const mk = (t: object) => composition([{ id: 'x', component: 'highlight',
      from: 0, to: 89, props: { text: t, word: 0, delay: 0, duration: 20 } }]);
    const bar = (t: object, f: number) => {
      const kids = frames(mk(t), f)[0]?.nodes[0]?.children ?? [];
      return kids[0]?.children?.find((c) => c.key === 'bar');
    };
    expect(bar(EN('Go now'), 5)?.style?.transformOrigin).toBe('left 50%');
    expect(bar(AR('مرحبا بكم'), 5)?.style?.transformOrigin)
      .toBe('right 50%');
    expect(String(bar(EN('Go now'), 40)?.style?.transform))
      .toBe('scaleX(1)');
  });

  it('pair sets both languages at one size, the leader first', () => {
    const raw = composition([{ id: 'p', component: 'bilingual-pair',
      from: 0, to: 89, props: { en: 'Open daily', ar: 'مفتوح يوميا',
        leader: 'ar' } }]);
    const kids = (f: number) => frames(raw, f)[0]?.nodes[0]?.children ?? [];
    expect(kids(3)[0]?.lang).toBe('ar');
    expect(Number(kids(3)[0]?.style?.opacity))
      .toBeGreaterThan(Number(kids(3)[1]?.style?.opacity));
    const en = Number(kids(60)[1]?.style?.fontSize);
    const ar = Number(kids(60)[0]?.style?.fontSize);
    expect(ar / en).toBeCloseTo(0.96, 2);
  });

  it('lower third mirrors for Arabic and wipes out at the end', () => {
    const mk = (n: object, r: object) => composition([{ id: 'l',
      component: 'lower-third', from: 0, to: 89, props: { name: n,
        role: r } }]);
    const en = frames(mk(EN('Sara'), EN('Host')), 40)[0]?.nodes[0];
    const ar = frames(mk(AR('سارة'), AR('مقدمة')), 40)[0]?.nodes[0];
    expect(en?.style?.left).toBe(65);
    expect(ar?.style?.right).toBe(65);
    // direction rtl already starts the row at the right: no row-reverse
    expect(ar?.style?.flexDirection).toBe('row');
    expect(ar?.style?.direction).toBe('rtl');
    const last = frames(mk(EN('Sara'), EN('Host')), 89)[0]?.nodes[0];
    expect(String(last?.style?.clipPath)).toContain('100%');
  });

  it('text mask fills the letters with the picture, aligned to it', () => {
    const raw = composition([{ id: 't', component: 'text-mask', from: 0,
      to: 89, props: { text: EN('DAWN'), source: 'scene' } }]);
    const letters = frames(raw, 60)[0]?.nodes[0]?.children
      ?.find((c) => c.key === 'letters');
    expect(letters?.style?.backgroundClip).toBe('text');
    expect(String(letters?.style?.backgroundImage)).toContain('media/scene');
    expect(letters?.style?.color).toBe('transparent');
  });
});

describe('a shutter sample stays inside its own whole frame', () => {
  it('keeps a clip on for samples that round to its last frame', () => {
    expect(clipLive(360, 479, 359.4)).toBe(false);
    expect(clipLive(360, 479, 359.81)).toBe(true);
    expect(clipLive(360, 479, 360)).toBe(true);
    expect(clipLive(360, 479, 479.19)).toBe(true);
    expect(clipLive(360, 479, 479.6)).toBe(false);
  });

  it('keeps the clip time inside the clip at a boundary sample', () => {
    const raw = composition([{ id: 'k', component: 'kinetic-line', from: 10,
      to: 60, props: { text: EN('Hi'), size: 120, y: 0.5 } }]);
    expect(frames(raw, 9.7).length).toBe(1);
    expect(frames(raw, 60.3).length).toBe(1);
    expect(frames(raw, 60.7).length).toBe(0);
  });
});

describe('end card with two languages', () => {
  it('spaces the Arabic line from the English line above it', () => {
    const raw = composition([{ id: 'e', component: 'end-card', from: 0,
      to: 119, props: { mark: [EN('Sample')],
        action: [EN('Book now'), AR('احجز الآن')], address: EN('x.example'),
        terms: [EN('Terms apply.')] } }]);
    const out: StudioNode[] = [];
    for (const l of frames(raw, 60)) walk(l.nodes, (n) => out.push(n));
    const second = out.find((n) => n.key === 'act1') as StudioNode;
    const first = out.find((n) => n.key === 'act0') as StudioNode;
    expect(first.style?.marginTop).toBe(0);
    const px = Number(first.style?.fontSize) / 1;
    expect(Number(second.style?.marginTop)).toBeGreaterThan(0);
    expect(Number(second.style?.marginTop) / (px || 1)).toBeCloseTo(
      LANG_GAP, 1);
  });
});
