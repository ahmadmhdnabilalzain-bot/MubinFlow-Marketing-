import { describe, expect, it } from 'vitest';
import {
  cutoutBox, cutoutInScene,
} from '../../../src/families/picture/cutout-in-scene';
import { sceneAt } from '../../../src/scene';
import { validateComposition } from '../../../src/validate';
import { composition, fakeMeasure, prepared } from '../../helpers';

const env = { fps: 30, canvas: { width: 1080, height: 1920, fps: 30,
  frames: 90 }, safe: { top: 0, bottom: 0, left: 0, right: 0 },
clipFrames: 90 };

function keys(props: Record<string, unknown>, f: number): string[] {
  const raw = composition([{ id: 'c', component: 'cutout-in-scene',
    from: 0, to: 89, props: { plate: 'scene', source: 'scene',
      alpha: true, ...props } }]);
  const v = validateComposition(raw);
  if (!v.ok) throw new Error(v.refusals.map((r) => r.message).join('; '));
  const out: string[] = [];
  for (const l of sceneAt(prepared(v.composition), f, fakeMeasure)) {
    for (const n of l.nodes) for (const k of n.children ?? []) out.push(k.key);
  }
  return out;
}

describe('cutout in scene', () => {
  it('rests the base of the product on the surface line', () => {
    const b = cutoutBox(400, 900, 1080, 1920, { x: 0.5, y: 0.8,
      width: 0.4 });
    expect(b.w).toBeCloseTo(432, 9);
    expect(b.h).toBeCloseTo(972, 9);
    expect(b.top + b.h).toBeCloseTo(1536, 9);
    expect(b.left + b.w / 2).toBeCloseTo(540, 9);
  });

  it('draws the plate, both shadows, a reflection and the item', () => {
    expect(keys({}, 40)).toEqual(['plate', 'cast', 'contact', 'reflect',
      'item']);
  });

  it('refuses without a confirmed cut-out, plainly', () => {
    const out = cutoutInScene.check?.({ alpha: false }, env) ?? [];
    expect(out.length).toBe(1);
    expect(out[0]).toMatch(/transparent image supplied by the host/);
    expect(cutoutInScene.check?.({ alpha: true }, env)).toEqual([]);
  });

  it('refuses a JPEG source at render rather than faking a matte', () => {
    const raw = composition([{ id: 'c', component: 'cutout-in-scene',
      from: 0, to: 89, props: { plate: 'scene', source: 'cut',
        alpha: true } }], { sources: [
      { id: 'scene', kind: 'photograph', path: 'scene.jpg' },
      { id: 'cut', kind: 'image', path: 'cut.jpg' }] });
    const v = validateComposition(raw);
    if (!v.ok) throw new Error('should validate');
    const pre = prepared(v.composition);
    pre.sources.cut = { ...pre.sources.scene!, id: 'cut',
      kind: 'image', url: 'media/cut.jpg' };
    expect(() => sceneAt(pre, 5, fakeMeasure)).toThrow(/JPEG/);
  });
});
