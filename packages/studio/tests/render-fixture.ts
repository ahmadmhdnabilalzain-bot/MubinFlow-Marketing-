// A small made-up piece for render tests: a photograph, an English
// headline, then an Arabic one. Paths are absolute so the composition
// can be written anywhere.
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
const A = (f: string) => path.join(ROOT, 'assets/fonts', f);
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };

export interface PieceOptions {
  frames?: number;
  blurSamples?: number;
  scale?: number;
  photo?: string;
  size?: number;
  panel?: 'none' | 'solid';
}

export function piece(o: PieceOptions = {}): Record<string, unknown> {
  const frames = o.frames ?? 40;
  const half = Math.floor(frames / 2);
  const props = { size: o.size ?? 150, y: 0.5, duration: 8,
    panel: o.panel ?? 'solid' };
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames }, safe: SAFE,
    render: { blurSamples: o.blurSamples ?? 3, shutter: 0.5,
      scale: o.scale ?? 1 },
    fonts: [
      { id: 'plex', lang: 'en', weight: 400,
        file: A('IBMPlexSans-Regular.woff2') },
      { id: 'plex', lang: 'en', weight: 700,
        file: A('IBMPlexSans-Bold.woff2') },
      { id: 'plex-ar', lang: 'ar', weight: 400, scale: 1.17,
        file: A('IBMPlexSansArabic-Regular.woff2') },
      { id: 'plex-ar', lang: 'ar', weight: 700, scale: 1.17,
        file: A('IBMPlexSansArabic-Bold.woff2') },
    ],
    sources: [{ id: 'scene', kind: 'photograph',
      path: path.join(ROOT, o.photo ?? 'tests/fixtures/dark.jpg') }],
    tracks: [
      { id: 'under', clips: [{ id: 'under', component: 'picture',
        from: 0, to: frames - 1, layer: 0, props: { source: 'scene' } }] },
      { id: 'type', clips: [
        { id: 'en', component: 'headline', from: 0, to: half - 1, layer: 5,
          props: { ...props, text: { text: 'Open every day', lang: 'en' } } },
        { id: 'ar', component: 'headline', from: half, to: frames - 1,
          layer: 5,
          props: { ...props, text: { text: 'مفتوح كل يوم', lang: 'ar' } } },
      ] },
    ],
    cues: [],
  };
}
