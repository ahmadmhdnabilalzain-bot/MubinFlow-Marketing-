// Shared fixtures: a composition builder and stubbed sources, so the
// frame mathematics can be tested without media or a browser.
import { drawnRefusal } from '../src/drawn';
import { COMPONENT_LIST } from '../src/registry';
import type { Composition } from '../src/schema';
import type { Prepared } from '../src/scene';
import type { SourceInfo } from '../src/node';

export const FONTS = [
  { id: 'plex', lang: 'en', weight: 400, file: 'f/a.woff2', scale: 1 },
  { id: 'plex', lang: 'en', weight: 700, file: 'f/b.woff2', scale: 1 },
  { id: 'plex-ar', lang: 'ar', weight: 400, file: 'f/c.woff2', scale: 0.96 },
  { id: 'plex-ar', lang: 'ar', weight: 700, file: 'f/d.woff2', scale: 0.96 },
] as const;

export const SOURCES = [
  { id: 'scene', kind: 'photograph', path: 'scene.jpg' },
  { id: 'clip', kind: 'footage', path: 'clip.webm' },
  { id: 'bed', kind: 'sound', path: 'bed.wav' },
] as const;

export function composition(
  clips: { id: string; component: string; from: number; to: number;
    props: Record<string, unknown>; layer?: number; preroll?: number }[],
  extra: Record<string, unknown> = {},
): unknown {
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames: 240 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: FONTS,
    sources: SOURCES,
    tracks: [{ id: 'main', clips }],
    cues: [],
    ...extra,
  };
}

export const fakeMeasure = (t: string, _f: string, _w: number, px: number) =>
  t.length * px * 0.55;

const info = (id: string, kind: SourceInfo['kind']): SourceInfo => ({
  id, kind, path: `/x/${id}`, width: 1920, height: 1080,
  ext: 'jpg', fps: kind === 'footage' ? 30 : 0,
  count: kind === 'footage' ? 233 : 0,
  url: kind === 'footage' ? '' : `media/${id}.jpg`,
  dir: kind === 'footage' ? `frames/${id}` : '',
});

export function prepared(c: Composition): Prepared {
  return { composition: c, derived: {},
    sources: { scene: info('scene', 'photograph'),
      clip: info('clip', 'footage'), bed: info('bed', 'sound') } };
}

/** A composition holding one clip per component, from its own example. */
export function exampleCompositions(): { id: string; raw: unknown }[] {
  const offered = COMPONENT_LIST.filter((def) =>
    !drawnRefusal(def.meta.id, def.meta.example.props));
  return offered.map((def) => {
    const ex = def.meta.example;
    const props = JSON.parse(JSON.stringify(ex.props)) as Record<string,
      unknown>;
    if (def.props.some((s) => s.kind === 'source')) props.source = 'scene';
    return { id: def.meta.id, raw: composition([{ id: 'one',
      component: def.meta.id, from: ex.from, to: ex.to, props }]) };
  });
}
