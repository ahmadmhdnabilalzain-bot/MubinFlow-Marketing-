// The five filter joins, rendered: the frame before the window is the
// old picture, the last frame of the window is the new picture, the
// middle is neither, no frame goes dark, and a frame drawn twice is
// the same bytes. Skipped until the family is listed in
// src/families/index.ts (the lead's line) and a browser is present.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rgbBytes } from '../../../src/media';
import { joinOf } from '../../../src/registry';
import type { MarketingStudioRenderer } from '../../../src/renderer';
import { open, skipReason } from '../../rendered-kit';
import { FX_CASES } from '../../../src/families/joins-fx/cases';

const reason = skipReason()
  ?? (joinOf('ripple') ? null : 'joins-fx is not listed in families');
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

/** Mean brightness, 0 to 255: a black frame reads near 0. */
const bright = (a: Uint8Array): number => {
  let s = 0;
  for (let i = 0; i < a.length; i += 7) s += a[i] as number;
  return s / Math.ceil(a.length / 7);
};

describe.skipIf(reason !== null)('the filter joins, rendered', () => {
  for (const c of FX_CASES) {
    describe(c.name, () => {
      let r: MarketingStudioRenderer;
      const shot = async (f: number) =>
        rgbBytes((await r.capture([f]))[0] as Buffer, null);
      beforeAll(async () => {
        r = await open(comp(c.kind, c.frames, c.props));
      }, 120_000);
      afterAll(async () => { await r?.close(); });

      it('is the old picture before, the new after, neither between',
        async () => {
          const before = await shot(AT - 1);
          const after = await shot(AT + c.frames + 4);
          const last = await shot(AT + c.frames - 1);
          expect(distance(before, after)).toBeGreaterThan(25);
          expect(distance(last, after)).toBeLessThan(6);
          // Some frame of the window is neither picture. (The curve
          // is front-loaded, so the middle frame can already be near
          // the new picture.)
          let between = false;
          for (let i = 1; i < c.frames - 1 && !between; i++) {
            const f = await shot(AT + i);
            between = distance(f, before) > 4 && distance(f, after) > 4;
          }
          expect(between).toBe(true);
        }, 120_000);

      it('never goes dark inside the window', async () => {
        const floor = Math.min(bright(await shot(AT - 1)),
          bright(await shot(AT + c.frames + 4))) * 0.6;
        for (let i = 0; i < c.frames; i++) {
          expect(bright(await shot(AT + i)), `frame ${i}`)
            .toBeGreaterThan(floor);
        }
      }, 240_000);

      it('draws the same frame twice with the same bytes', async () => {
        const f = AT + Math.floor(c.frames / 2);
        const a = (await r.capture([f]))[0] as Buffer;
        const b = (await r.capture([f]))[0] as Buffer;
        expect(a.equals(b)).toBe(true);
      }, 120_000);
    });
  }
});
