// Rendered proof of the three scene-level kinds: a dissolve, a push
// over tracks of different depth, and the vignette on the saved frame.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rgbBytes } from '../src/media';
import type { MarketingStudioRenderer } from '../src/renderer';
import { open, skipReason } from './rendered-kit';

const reason = skipReason();
const FONTS = [['plex', 'en', 400, 'IBMPlexSans-Regular'],
  ['plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular']].map(
  ([id, lang, weight, f]) => ({ id, lang, weight,
    file: `assets/fonts/${f}.woff2`, scale: 1 }));

const base = (extra: object, tracks: object[]) => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: 60 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: FONTS,
  sources: [{ id: 'villa', kind: 'photograph',
    path: 'assets/media/villa.jpg' },
  { id: 'sky', kind: 'photograph', path: 'assets/media/skyline.jpg' }],
  tracks, ...extra,
});

const pic = (id: string, src: string, from: number, to: number) =>
  ({ id, component: 'picture', from, to, props: { source: src, push: 1 } });

const mean = (rgb: Uint8Array): number => {
  let s = 0;
  for (let i = 0; i < rgb.length; i++) s += rgb[i] as number;
  return s / rgb.length;
};

/** Columns, from the left, before the first bright pixel of a row. */
function leftEdge(rgb: Uint8Array, row: number, w = 1080): number {
  for (let x = 0; x < w; x++) {
    if ((rgb[(row * w + x) * 3] as number) > 30) return x;
  }
  return -1;
}

const shot = async (r: MarketingStudioRenderer, f: number) =>
  rgbBytes((await r.capture([f]))[0] as Buffer, null);

describe.skipIf(reason !== null)('a dissolve, rendered', () => {
  let r: MarketingStudioRenderer;
  beforeAll(async () => {
    r = await open(base({ joins: [{ id: 'x', kind: 'dissolve', out: 'a',
      in: 'b', at: 20, frames: 20, props: { ease: 'linear' } }] },
    [{ id: 't', clips: [pic('a', 'sky', 0, 39), pic('b', 'villa', 20,
      59)] }]));
  }, 120_000);
  afterAll(async () => { await r?.close(); });

  it('is the outgoing picture before, the incoming after, a mix between',
    async () => {
      const before = mean(await shot(r, 19));
      const first = mean(await shot(r, 20));
      const mid = mean(await shot(r, 29));
      const last = mean(await shot(r, 39));
      const after = mean(await shot(r, 45));
      expect(Math.abs(first - before)).toBeLessThan(1.5);
      expect(Math.abs(last - after)).toBeLessThan(1.5);
      const lo = Math.min(before, after);
      const hi = Math.max(before, after);
      expect(Math.abs(hi - lo)).toBeGreaterThan(20);
      expect(mid).toBeGreaterThan(lo + 3);
      expect(mid).toBeLessThan(hi - 3);
    }, 120_000);
});

describe.skipIf(reason !== null)('a push over two depths, rendered', () => {
  let r: MarketingStudioRenderer;
  const dark = { id: 'bg', component: 'glow', from: 0, to: 59,
    props: { intensity: 0, radius: 0.1 } };
  const card = (id: string) => ({ id, component: 'overlay', from: 0,
    to: 59, props: { source: 'villa', x: 0.7, y: 0.5, width: 0.4 } });
  beforeAll(async () => {
    r = await open(base({ camera: { moves: [{ id: 'm', kind: 'push',
      from: 0, to: 59, props: { zoom: 1, dx: 80, ease: 'linear' } }] } },
    [{ id: 'bg', clips: [dark] },
      { id: 'near', depth: 1, clips: [card('near')] }]));
  }, 120_000);
  afterAll(async () => { await r?.close(); });

  it('shifts a track by dx / depth, so a far track moves less',
    async () => {
      const x0 = leftEdge(await shot(r, 0), 960);
      const x1 = leftEdge(await shot(r, 59), 960);
      expect(x0 - x1).toBeGreaterThan(75);
      expect(x0 - x1).toBeLessThan(85);
    }, 120_000);
});

describe.skipIf(reason !== null)('depth, rendered', () => {
  it('moves by dx / depth and holds a fixed track still', async () => {
    const dark = { id: 'bg', component: 'glow', from: 0, to: 59,
      props: { intensity: 0, radius: 0.1 } };
    const card = (id: string) => ({ id, component: 'overlay', from: 0,
      to: 59, props: { source: 'villa', x: 0.7, y: 0.5, width: 0.4 } });
    const edges: Record<string, number[]> = {};
    for (const [name, depth, fixed] of [['far', 4, false],
      ['still', 1, true]] as const) {
      const r = await open(base({ camera: { moves: [{ id: 'm',
        kind: 'push', from: 0, to: 59, props: { zoom: 1, dx: 80,
          ease: 'linear' } }] } },
      [{ id: 'bg', clips: [dark] },
        { id: name, depth, fixed, clips: [card(name)] }]));
      try {
        edges[name] = [leftEdge(await shot(r, 0), 960),
          leftEdge(await shot(r, 59), 960)];
      } finally {
        await r.close();
      }
    }
    const far = edges.far as number[];
    const still = edges.still as number[];
    expect(far[0]! - far[1]!).toBeGreaterThan(18);
    expect(far[0]! - far[1]!).toBeLessThan(22);
    expect(still[0]).toBe(still[1]);
  }, 180_000);
});

describe.skipIf(reason !== null)('the vignette, on the saved frame', () => {
  const clips = [pic('a', 'villa', 0, 59)];
  const with_ = (finish: object[]) => open(base({ finish },
    [{ id: 't', clips }]));

  it('darkens the corners, not the middle, and capture shows it',
    async () => {
      const plain = await with_([]);
      const dim = await with_([{ id: 'v', kind: 'vignette',
        props: { amount: 0.6, radius: 0.5, feather: 0.5 } }]);
      try {
        const a = await shot(plain, 10);
        const b = await shot(dim, 10);
        const at = (rgb: Uint8Array, x: number, y: number) =>
          rgb[(y * 1080 + x) * 3] as number;
        expect(at(b, 540, 960)).toBe(at(a, 540, 960));
        expect(at(b, 4, 4)).toBeLessThan(at(a, 4, 4) * 0.8);
        expect(at(b, 1075, 1915)).toBeLessThan(at(a, 1075, 1915) * 0.8);
        expect(mean(b)).toBeLessThan(mean(a));
        const again = await dim.capture([10]);
        expect(again[0]?.equals((await dim.capture([10]))[0] as Buffer))
          .toBe(true);
      } finally {
        await plain.close();
        await dim.close();
      }
    }, 180_000);
});
