import { describe, expect, it } from 'vitest';
import { sceneAt } from '../../../src/scene';
import { walk, type StudioNode } from '../../../src/node';
import { validateComposition } from '../../../src/validate';
import {
  composition, fakeMeasure, prepared,
} from '../../helpers';

function nodesAt(clip: Record<string, unknown>, f: number): StudioNode[] {
  const raw = composition([{ id: 'm', from: 0, to: 89, ...clip } as never]);
  const v = validateComposition(raw);
  if (!v.ok) throw new Error(v.refusals.map((r) => r.message).join('; '));
  const out: StudioNode[] = [];
  for (const layer of sceneAt(prepared(v.composition), f, fakeMeasure)) {
    walk(layer.nodes, (n) => out.push(n));
  }
  return out;
}

const matte = (text: string, lang: 'en' | 'ar') => ({ component:
  'text-matte', props: { source: 'scene', text: { text, lang } } });

describe('text matte', () => {
  it('sets each line whole, as its own ink node (Arabic by word)', () => {
    const n = nodesAt(matte('ليالي\nدبي', 'ar'), 40)
      .filter((x) => x.key.startsWith('line'));
    expect(n.map((x) => x.text)).toEqual(['ليالي', 'دبي']);
    expect(n.every((x) => x.ink === true && x.dir === 'rtl')).toBe(true);
    for (const x of n) expect(x.style?.letterSpacing).toBe(0);
  });

  it('opens each line from the reading start, one after another', () => {
    const l = nodesAt(matte('AB\nCD', 'en'), 8)
      .filter((x) => x.key.startsWith('line'));
    const cut = (n: StudioNode) => String(n.style?.clipPath);
    expect(cut(l[0] as StudioNode)).toMatch(/^inset\(0 [\d.]+% 0 0\)$/);
    const a = parseFloat(cut(l[0] as StudioNode).split(' ')[1] ?? '0');
    const b = parseFloat(cut(l[1] as StudioNode).split(' ')[1] ?? '0');
    expect(a).toBeLessThan(b);
    const r = nodesAt(matte('أب', 'ar'), 8).find((x) => x.key === 'line0');
    expect(String(r?.style?.clipPath)).toMatch(/^inset\(0 0 0 /);
  });

  it('is fully open at rest and draws a solid panel, not a plate', () => {
    const n = nodesAt(matte('AB', 'en'), 60);
    const line = n.find((x) => x.key === 'line0');
    expect(String(line?.style?.clipPath)).toBe('inset(0 0% 0 0)');
    const panel = n.find((x) => x.key === 'panel');
    expect(panel?.style?.opacity).toBeUndefined();
    expect(panel?.style?.background).toBe('#f2ede4');
  });

  it('slides and grows the picture slowly and evenly', () => {
    const bg = (f: number) => String(nodesAt(matte('AB', 'en'), f)
      .find((x) => x.key === 'line0')?.style?.backgroundSize);
    const w = (f: number) => parseFloat(bg(f));
    expect(w(89)).toBeGreaterThan(w(0));
    expect(w(89) / w(0)).toBeCloseTo(1.12, 2);
    expect(Math.abs(w(44.5) - (w(0) + w(89)) / 2)).toBeLessThan(0.5);
  });
});
