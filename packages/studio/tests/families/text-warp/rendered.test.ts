// Rendered frames of text-warp. Needs Chromium, the assets and the
// family listed in src/families/index.ts (the lead's line); until then
// it skips and says so.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MarketingStudioRenderer } from '../../../src/renderer';
import { componentOf } from '../../../src/registry';
import { open, sameBytes, skipReason } from '../../rendered-kit';
import { family } from '../../../src/families/text-warp';

const listed = componentOf('text-warp') !== undefined;
const reason = skipReason() ?? (listed ? null : 'text-warp not listed');
if (reason) console.warn(`text-warp rendered tests skipped: ${reason}`);

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const font = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, file: `assets/fonts/${file}`, scale });
const LEN = 90;

function fixture(amount: number): unknown {
  const clips = family.cases.map((c, i) => ({ id: `c${i}`,
    component: 'text-warp', from: i * LEN, to: i * LEN + LEN - 1, layer: 5,
    props: { ...c.props, amount, buildIn: 0, period: 0 } }));
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames: LEN * clips.length },
    safe: SAFE,
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [], tracks: [{ id: 't', clips }], cues: [],
  };
}

describe.skipIf(reason !== null)('text-warp, rendered', () => {
  let flat: MarketingStudioRenderer;
  let bent: MarketingStudioRenderer;
  beforeAll(async () => {
    flat = await open(fixture(0));
    bent = await open(fixture(0.8));
  }, 120_000);
  afterAll(async () => { await flat?.close(); await bent?.close(); });

  it('amount 0 renders the same frame for every kind of one language',
    async () => {
      const at = (i: number) => i * LEN + 10;
      const en = [0, 2, 4, 6];
      const frames = await Promise.all(en.map(
        async (i) => (await flat.capture([at(i)]))[0] as Buffer));
      for (const f of frames.slice(1)) {
        expect(sameBytes(frames[0] as Buffer, f)).toBe(true);
      }
    }, 120_000);

  it('a bent frame differs from the flat one, in both languages',
    async () => {
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) {
        const [a] = await flat.capture([i * LEN + 10]);
        const [b] = await bent.capture([i * LEN + 10]);
        expect(sameBytes(a as Buffer, b as Buffer), `case ${i}`).toBe(false);
      }
    }, 240_000);
});
