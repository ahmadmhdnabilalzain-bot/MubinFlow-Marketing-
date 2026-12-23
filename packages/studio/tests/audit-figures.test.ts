import { describe, expect, it } from 'vitest';
import { resolveProps, type ComponentDef } from '../src/component';
import { counter } from '../src/components/counter';
import { counter as gfxCounter } from '../src/families/graphics/counter';
import type { Ctx, StudioNode } from '../src/node';
import { cameraAt, joinsAt } from '../src/scenefx';
import { validateComposition } from '../src/validate';
import { composition, FONTS, fakeMeasure } from './helpers';

const ctx = (frame: number): Ctx => ({ clipId: 'c', frame, length: 90,
  fps: 30, canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: FONTS as never, sources: {}, derived: {},
  measure: fakeMeasure } as unknown as Ctx);

function find(nodes: readonly StudioNode[], key: string): StudioNode {
  for (const n of nodes) {
    if (n.key === key) return n;
    const inner = n.children ? find(n.children, key) : undefined;
    if (inner) return inner;
  }
  return undefined as never;
}

const shown = (def: ComponentDef, props: object, frame: number): string =>
  (find(def.render(resolveProps(def, props as never), ctx(frame)), 'num')
    .children ?? []).map((s) => {
    const t = s.children?.[0]?.text ?? s.text ?? '';
    return t.trim();
  }).join('');

describe('a figure that counts down', () => {
  const props = { from: 2400, to: 0, duration: 30, delay: 6 };

  it('shows the whole start figure (counter)', () => {
    expect(shown(counter, props, 0)).toBe('2,400');
    expect(shown(counter, props, 80)).toBe('0');
  });

  it.each([counter, gfxCounter])('rests in the middle of its line', (def) => {
    const slots = find(def.render(resolveProps(def, props as never),
      ctx(80)), 'num').children ?? [];
    expect(slots.map((s) => s.style?.width).slice(0, -1))
      .toEqual([0, 0, 0, 0]);
  });

  it('shows the start figure and the end figure (gfx-counter)', () => {
    expect(shown(gfxCounter, props, 80)).toBe('0');
    const moving = find(gfxCounter.render(resolveProps(gfxCounter,
      props as never), ctx(0)), 'num').children ?? [];
    expect(moving.length).toBe('2,400'.length);
  });
});

describe('a shutter sample at the edge of a window', () => {
  it('holds the camera move of the frame it rounds to', () => {
    const v = validateComposition(composition(
      [{ id: 'a', component: 'glow', from: 0, to: 60, props: {} }],
      { camera: { moves: [{ id: 'm', kind: 'push', from: 0, to: 30,
        props: { zoom: 2 } }] } }));
    if (!v.ok) throw new Error(JSON.stringify(v.refusals));
    const c = v.composition;
    expect(cameraAt(c, 30.25)).toEqual(cameraAt(c, 30));
    expect(cameraAt(c, -0.25)).toEqual(cameraAt(c, 0));
    expect(joinsAt(c, 0).over).toEqual([]);
  });
});
