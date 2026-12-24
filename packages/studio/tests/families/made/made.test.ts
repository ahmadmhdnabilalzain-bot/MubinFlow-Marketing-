// The made-layer components: each is in the registry and the generated
// catalogue, each refuses in words what it cannot play, each plays the
// frame it is given (never another), and the rig of the figure is built
// from the colours asked for.
import { describe, expect, it } from 'vitest';
import { resolveProps } from '../../../src/component';
import type { Ctx, SourceInfo } from '../../../src/node';
import { COMPONENT_LIST, componentOf } from '../../../src/registry';
import { validateComposition } from '../../../src/validate';
import { format } from '../../../src/validate';
import { liquidFlow } from '../../../src/families/made/liquid-flow';
import { pinnedLabel } from '../../../src/families/made/pinned-label';
import { puppetFigure, rigFor } from '../../../src/families/made/puppet-figure';
import { scene3d } from '../../../src/families/made/scene-3d';
import { FONTS, composition, fakeMeasure } from '../../helpers';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const CANVAS = { width: 1080, height: 1920, fps: 30, frames: 240 };
const seq: SourceInfo = { id: 'layer', kind: 'sequence', path: 'l',
  width: 540, height: 960, fps: 30, count: 150, url: '', dir: 'frames/layer',
  ext: 'jpg' };
const ctxAt = (frame: number, sources = { layer: seq }): Ctx => ({
  clipId: 'c', frame, length: 90, fps: 30, canvas: CANVAS, safe: SAFE,
  fonts: FONTS, sources, derived: {}, measure: fakeMeasure }) as unknown as Ctx;
const props = (def: typeof liquidFlow, o: object) =>
  resolveProps(def, o as Record<string, unknown>) as never;
const refusals = (component: string, p: object, sources?: object[]) => {
  const r = validateComposition(composition([{ id: 'x', component,
    from: 0, to: 59, props: p as Record<string, unknown> }],
  sources ? { sources } : {}));
  return r.ok ? [] : r.refusals.map(format);
};
const layer = [{ id: 'layer', kind: 'sequence', path: 'l/%05d.jpg' }];

describe('the made family is in the catalogue', () => {
  it('lists all four components in family made', () => {
    const ids = COMPONENT_LIST.filter((c) => c.meta.family === 'made')
      .map((c) => c.meta.id).sort();
    expect(ids).toEqual(['liquid-flow', 'pinned-label', 'puppet-figure',
      'scene-3d']);
    for (const id of ids) expect(componentOf(id)).toBeTruthy();
  });
});

// Liquid is never drawn by code (5bc, 5bd): the component plays a plate
// the order holds, or it is refused. This turns the old `look` answer.
describe('liquid-flow', () => {
  const clip = [{ id: 'layer', kind: 'footage', path: 'l.mp4' }];
  it('plays a plate of the order and refuses a shader look', () => {
    expect(refusals('liquid-flow', { file: 'ink-plate', source: 'layer' },
      clip)).toEqual([]);
    expect(refusals('liquid-flow', { source: 'layer' }, clip).join(' '))
      .toMatch(/file/);
    expect(refusals('liquid-flow', { look: 'ink-marble', source: 'layer' },
      clip).join(' ')).toMatch(/unknown property look/);
    expect(liquidFlow.meta.purpose).toMatch(
      /Blender render or a generated plate/);
    expect(liquidFlow.meta.purpose).not.toMatch(/shader/);
  });
  it('plays the frame it is given, the next frame another file', () => {
    const at = (f: number) => JSON.stringify(liquidFlow.render(
      props(liquidFlow, { file: 'ink-plate' }), ctxAt(f)));
    expect(at(0)).toContain('frames/layer/00001.jpg');
    expect(at(30)).toContain('frames/layer/00031.jpg');
  });
  it('uses the blend it was asked for', () => {
    const n = JSON.stringify(liquidFlow.render(props(liquidFlow,
      { file: 'ink-plate', blend: 'multiply' }), ctxAt(0)));
    expect(n).toContain('"mixBlendMode":"multiply"');
  });
});

describe('scene-3d', () => {
  it('needs the line for type, one line of at most 24 letters', () => {
    const p = { subject: 'text', source: 'layer' };
    expect(refusals('scene-3d', p, layer).join(' ')).toMatch(
      /needs the line to extrude/);
    expect(refusals('scene-3d', { ...p, text: 'x'.repeat(25) }, layer)
      .join(' ')).toMatch(/at most 24 letters/);
    expect(refusals('scene-3d', { ...p, text: 'Dubai' }, layer)).toEqual([]);
  });
  it('refuses a subject made from shapes, and names its flights', () => {
    for (const subject of ['bottle', 'sculpture', 'block']) {
      expect(refusals('scene-3d', { subject, source: 'layer' }, layer)
        .join(' ')).toMatch(/built from shapes/);
    }
    expect(refusals('scene-3d', { subject: 'text', text: 'Dubai',
      flight: 'zoom', source: 'layer' }, layer).join(' ')).toMatch(
      /flight must be one of: orbit, push, spline, still/);
  });
  it('takes the client\'s own model as subject file, by its id', () => {
    expect(refusals('scene-3d', { subject: 'file', file: 'my-bottle',
      source: 'layer' }, layer)).toEqual([]);
    expect(refusals('scene-3d', { subject: 'file', source: 'layer' },
      layer).join(' ')).toMatch(/subject "file" needs the id/);
    expect(refusals('scene-3d', { subject: 'text', text: 'Dubai', file: 'x',
      source: 'layer' }, layer).join(' ')).toMatch(/only subject "file"/);
  });
  it('plays its sequence', () => {
    const n = scene3d.render(props(scene3d, { subject: 'bottle' }),
      ctxAt(10));
    expect(JSON.stringify(n)).toContain('frames/layer/00011.jpg');
  });
});

describe('pinned-label', () => {
  const pin = JSON.stringify({ width: 1080, height: 1920, fps: 30,
    points: Array.from({ length: 90 }, (_, i) => [300 + 5 * i, 900]) });
  const t = { text: 'Al Seef', lang: 'en' };
  it('shows nothing until the order has tracked a point', () => {
    expect(pinnedLabel.render(props(pinnedLabel, { text: t }),
      ctxAt(5))).toEqual([]);
  });
  it('rides the track once it is given, frame by frame', () => {
    const at = (f: number) => JSON.stringify(pinnedLabel.render(props(
      pinnedLabel, { text: t, track: pin }), ctxAt(f)));
    expect(at(0)).toContain('Al Seef');
    expect(at(0)).not.toBe(at(40));
  });
  it('refuses a track with a lost frame, in words, never holds it', () => {
    const lost = JSON.parse(pin);
    lost.points[20] = null;
    const p = { text: t, track: JSON.stringify(lost), source: 'layer' };
    expect(refusals('pinned-label', p, [{ id: 'layer', kind: 'footage',
      path: 'f.mp4' }]).join(' ')).toMatch(/clip frame 20 has no point/);
  });
  it('takes one line', () => {
    expect(refusals('pinned-label', { text: { text: 'a\nb', lang: 'en' },
      source: 'layer' }, layer).join(' ')).toMatch(/takes one line/);
  });
  it('asks the drift of a list', () => {
    expect(refusals('pinned-label', { text: t, drift: 'spin',
      source: 'layer' }, layer).join(' ')).toMatch(
      /drift must be one of: left, right, up, down, push/);
  });
});

describe('puppet-figure', () => {
  it('builds five layers painted in the colours asked for', () => {
    const rig = JSON.parse(rigFor({ skin: '#112233', cloth: '#445566',
      accent: '#778899' }));
    expect(rig.layers).toHaveLength(5);
    const fill = (id: string) => rig.layers.find(
      (l: { id: string }) => l.id === id).fill;
    expect(fill('head')).toBe('#112233');
    expect(fill('body')).toBe('#445566');
    expect(fill('tail')).toBe('#778899');
  });
  it('draws a different figure when the colour is different', () => {
    const a = JSON.stringify(puppetFigure.render(props(puppetFigure,
      { accent: '#ff0000' }), ctxAt(10, {} as never)));
    const b = JSON.stringify(puppetFigure.render(props(puppetFigure,
      { accent: '#00ff00' }), ctxAt(10, {} as never)));
    expect(a).not.toBe(b);
    expect(a).toContain('#ff0000');
  });
  it('moves: the wave is not the still', () => {
    const at = (m: string, f: number) => JSON.stringify(puppetFigure.render(
      props(puppetFigure, { motion: m }), ctxAt(f, {} as never)));
    expect(at('wave', 30)).not.toBe(at('still', 30));
    expect(at('wave', 30)).not.toBe(at('wave', 0));
  });
  it('is off every film road, by name', () => {
    expect(refusals('puppet-figure', { motion: 'wave' }).join(' '))
      .toMatch(/puppet-figure: refused, it draws a person in code/);
  });
});
