// Every join of the family, rendered: the frame before the window is
// the old picture, the last frame of the window is the new picture,
// the middle is neither, and a frame drawn twice is the same bytes.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rgbBytes } from '../../../src/media';
import type { MarketingStudioRenderer } from '../../../src/renderer';
import { open, skipReason } from '../../rendered-kit';

const reason = skipReason();
const AT = 20;

const pic = (id: string, src: string, from: number, to: number) =>
  ({ id, component: 'picture', from, to, props: { source: src, push: 1 } });

const comp = (kind: string, frames: number, props: object) => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: AT + frames + 20 },
  safe: { top: 269, bottom: 672, left: 65, right: 65 },
  fonts: [{ id: 'plex', lang: 'en', weight: 400, scale: 1,
    file: 'assets/fonts/IBMPlexSans-Regular.woff2' }],
  sources: [{ id: 'villa', kind: 'photograph',
    path: 'assets/media/villa.jpg' },
  { id: 'sky', kind: 'photograph', path: 'assets/media/skyline.jpg' }],
  tracks: [{ id: 't', clips: [pic('a', 'sky', 0, AT + frames - 1),
    pic('b', 'villa', AT, AT + frames + 19)] }],
  joins: [{ id: 'j', kind, out: 'a', in: 'b', at: AT, frames, props }],
});

const SPECS: [string, number, object][] = [
  ['whip-blur-push', 9, {}],
  ['shape-wipe', 14, { shape: 'circle-open' }],
  ['shape-wipe', 14, { shape: 'slices' }],
  ['zoom-through', 15, {}],
  ['cover-reveal-slide', 12, { mode: 'cover' }],
  ['cover-reveal-slide', 12, { mode: 'push', way: 'up' }],
  ['flash-and-leak', 12, {}],
  ['luma-matte-wipe', 16, { matte: 'cloud' }],
  ['shape-match', 9, { ax: 0.4, ay: 0.35, aw: 0.2, ah: 0.1, bx: 0.423,
    by: 0.3615, bw: 0.154, bh: 0.0769 }],
];

/** Mean absolute difference of two frames, over every 7th byte. */
function distance(a: Uint8Array, b: Uint8Array): number {
  let s = 0;
  let n = 0;
  for (let i = 0; i < a.length; i += 7) {
    s += Math.abs((a[i] as number) - (b[i] as number));
    n++;
  }
  return s / n;
}

describe.skipIf(reason !== null)('the joins, rendered', () => {
  for (const [kind, frames, props] of SPECS) {
    const name = `${kind} ${JSON.stringify(props).slice(0, 30)}`;
    describe(name, () => {
      let r: MarketingStudioRenderer;
      const shot = async (f: number) =>
        rgbBytes((await r.capture([f]))[0] as Buffer, null);
      beforeAll(async () => { r = await open(comp(kind, frames, props)); },
        120_000);
      afterAll(async () => { await r?.close(); });

      it('is the old picture before, the new after, and neither '
        + 'between', async () => {
        const before = await shot(AT - 1);
        const after = await shot(AT + frames + 4);
        const mid = await shot(AT + Math.floor(frames / 2));
        const last = await shot(AT + frames - 1);
        expect(distance(before, after)).toBeGreaterThan(25);
        expect(distance(last, after)).toBeLessThan(6);
        expect(distance(mid, before)).toBeGreaterThan(4);
        expect(distance(mid, after)).toBeGreaterThan(4);
      }, 120_000);

      it('draws the same frame twice with the same bytes', async () => {
        const f = AT + Math.floor(frames / 2);
        const a = (await r.capture([f]))[0] as Buffer;
        const b = (await r.capture([f]))[0] as Buffer;
        expect(a.equals(b)).toBe(true);
      }, 120_000);
    });
  }
});
