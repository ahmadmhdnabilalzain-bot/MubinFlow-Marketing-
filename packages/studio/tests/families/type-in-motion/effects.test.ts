import { describe, expect, it } from 'vitest';
import { sceneAt } from '../../../src/scene';
import { walk, type StudioNode } from '../../../src/node';
import { validateComposition } from '../../../src/validate';
import { startsOf } from '../../../src/families/type-in-motion/word-cascade';
import { pillAt, activity, layoutOf } from
  '../../../src/families/type-in-motion/active-caption';
import { mixHex, ratioOf } from '../../../src/families/type-in-motion/kit';
import { composition, fakeMeasure, prepared } from '../../helpers';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });

function scene(component: string, props: object, f: number, len = 90) {
  const v = validateComposition(composition([{ id: 'c', component,
    from: 0, to: len - 1, props: props as Record<string, unknown> }]));
  if (!v.ok) throw new Error(v.refusals.map((r) => r.message).join('; '));
  return sceneAt(prepared(v.composition), f, fakeMeasure)[0]?.nodes ?? [];
}

const refusal = (component: string, props: object, len = 90): string => {
  const v = validateComposition(composition([{ id: 'c', component,
    from: 0, to: len - 1, props: props as Record<string, unknown> }]));
  return v.ok ? '' : v.refusals.map((r) => r.message).join('; ');
};

const find = (nodes: StudioNode[], key: string): StudioNode | undefined => {
  let hit: StudioNode | undefined;
  walk(nodes, (n) => { if (n.key === key) hit = n; });
  return hit;
};
const dy = (n?: StudioNode): number =>
  Number(/translateY\((-?[\d.]+)px/.exec(String(n?.style?.transform))?.[1]);

describe('line-rise', () => {
  const props = { text: EN('One\nTwo'), size: 120, stagger: 4, duration: 12 };
  const off = (f: number, i: number) => dy(find(scene('line-rise', props,
    f), `s${i}i`));

  it('hides each line below its slot, then rests it at 0', () => {
    expect(off(0, 0)).toBeGreaterThan(120);
    expect(off(40, 0)).toBe(0);
    expect(off(40, 1)).toBe(0);
  });

  it('staggers the lines and never goes back', () => {
    expect(off(4, 1)).toBeGreaterThan(off(4, 0));
    let last = Infinity;
    for (let f = 0; f <= 20; f += 0.5) {
      expect(off(f, 0)).toBeLessThanOrEqual(last + 1e-9);
      last = off(f, 0);
    }
  });

  it('clips with a hard edge that reaches past the line box', () => {
    const slot = find(scene('line-rise', props, 0), 's0');
    expect(String(slot?.style?.clipPath)).toContain('inset(-');
  });

  it('refuses a fourth line and an Arabic-free tight clip', () => {
    expect(refusal('line-rise', { text: EN('a\nb\nc\nd') }))
      .toContain('3 at most');
    expect(refusal('line-rise', { text: EN('a\nb'), duration: 30 }, 30))
      .toContain('rest to read');
  });
});

describe('word-cascade', () => {
  const pr = { each: 3, duration: 10, from: 'first', seed: 1 };
  const at = (o: object, n: number) => startsOf({ ...pr, ...o } as never, n);

  it('starts words in order, each before the last has settled', () => {
    const s = at({}, 5);
    expect(s).toEqual([0, 3, 6, 9, 12]);
    for (let i = 1; i < s.length; i++) {
      expect((s[i] as number) - (s[i - 1] as number)).toBeLessThan(10 * 0.6);
    }
  });

  it('can run from the last word, from the centre, or shuffled', () => {
    expect(at({ from: 'last' }, 3)).toEqual([6, 3, 0]);
    const c = at({ from: 'centre' }, 5);
    expect(c[2]).toBe(0);
    const a = at({ from: 'random' }, 6);
    expect(at({ from: 'random' }, 6)).toEqual(a);
  });

  it('refuses words that would not overlap, and a ninth word', () => {
    expect(refusal('word-cascade', { text: EN('a b c'), each: 8,
      duration: 10 })).toContain('would not overlap');
    expect(refusal('word-cascade', { text: EN('a b c d e f g h i') }))
      .toContain('8 at most');
  });

  it('moves Arabic in from the right, Latin up from below', () => {
    const ar = find(scene('word-cascade', { text: AR('خبز طازج') }, 1),
      'w0_0');
    const en = find(scene('word-cascade', { text: EN('Fresh bread') }, 1),
      'w0_0');
    expect(String(ar?.style?.transform)).toMatch(/translate\([1-9]/);
    expect(String(en?.style?.transform)).toMatch(/translate\(0px, [1-9]/);
  });
});

describe('phrase-stack', () => {
  it('sets every line to the same width, by measured size', () => {
    const nodes = scene('phrase-stack', { text: EN('Made\nslowly.'),
      maxSize: 600 }, 60);
    const sizes = [0, 1].map((i) => Number(find(nodes, `t${i}`)?.style
      ?.fontSize));
    const widths = ['Made', 'slowly.'].map((t, i) => fakeMeasure(t, '', 700,
      sizes[i] as number));
    expect(widths[0]).toBeCloseTo(widths[1] as number, 0);
    expect(widths[0]).toBeLessThanOrEqual(950 + 1);
  });

  it('rests at scale 1 and refuses one line', () => {
    const nodes = scene('phrase-stack', { text: EN('a\nb'), settle: 0.03 },
      60);
    expect(String(find(nodes, 't0')?.style?.transform)).toBe('scale(1)');
    expect(refusal('phrase-stack', { text: EN('alone') }))
      .toContain('2 to 5');
  });
});

describe('active-caption', () => {
  // words in time with speech enter before the word or on it, never after
  it('refuses a lead that would light a word after it is spoken', () => {
    const late = refusal('active-caption', { words, lead: 1 });
    expect(late).toMatch(/lead/);
    expect(refusal('active-caption', { words, lead: 2 }))
      .not.toMatch(/lead/);
  });
  const words = ['Fresh', 'every', 'single'].map((text, i) => ({ text,
    lang: 'en' as const, from: 10 + i * 10, to: 18 + i * 10 }));
  const pr = { words, group: 3, size: 80, lead: 2, keep: 3, style: 'pill',
    accent: '#f2c14e', activeText: '#101114', color: '#ffffff' } as never;
  const ctx = { safe: { left: 65, right: 65 }, canvas: { width: 1080 },
    fonts: [{ id: 'p', lang: 'en', weight: 700, file: '', scale: 1 },
      { id: 'q', lang: 'ar', weight: 700, file: '', scale: 1 }],
    measure: fakeMeasure } as never;
  const lay = layoutOf(pr, ctx, words);

  it('puts the pill on each word, within a frame of its start', () => {
    words.forEach((w, i) => {
      const b = lay.boxes[i] as { x: number; w: number };
      const m = pillAt(pr, words, lay.boxes, w.from - 2 + 6);
      expect((m?.x ?? 0) + (m?.w ?? 0) / 2).toBeCloseTo(b.x + b.w / 2, 0);
    });
  });

  it('slides continuously from word to word', () => {
    let last = pillAt(pr, words, lay.boxes, 12)?.x ?? 0;
    for (let f = 12; f < 18; f += 0.25) {
      const x = pillAt(pr, words, lay.boxes, f)?.x ?? 0;
      expect(Math.abs(x - last)).toBeLessThan(40);
      last = x;
    }
    expect(pillAt(pr, words, lay.boxes, 3)).toBeNull();
  });

  it('lights one word at a time and keeps neighbours plain', () => {
    expect(activity(pr, words, 0, 14)).toBe(1);
    expect(activity(pr, words, 1, 14)).toBe(0);
    expect(activity(pr, words, 2, 14)).toBe(0);
  });

  it('puts Arabic words right to left, first word at the right', () => {
    const aw = ['خبز', 'طازج'].map((text, i) => ({ text, lang: 'ar' as const,
      from: 10 + i * 10, to: 18 + i * 10 }));
    const l = layoutOf({ ...(pr as object), words: aw } as never, ctx, aw);
    expect((l.boxes[0] as { x: number }).x)
      .toBeGreaterThan((l.boxes[1] as { x: number }).x);
  });

  it('refuses text too pale for its pill', () => {
    expect(refusal('active-caption', { words: words.map((w) => ({ ...w })),
      activeText: '#f0f0f0' })).toContain('4.5');
    expect(ratioOf('#101114', '#f2c14e')).toBeGreaterThan(4.5);
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
  });
});
