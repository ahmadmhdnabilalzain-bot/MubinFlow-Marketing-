// Contrast measured on the rendered frame, behind each piece of text's
// own ink, in its entry and at rest, over a bright, a dark and a busy
// real photograph (CC0, see THIRD-PARTY.md). A passing invariant that
// the eye disagrees with is a wrong invariant: look at the frames too.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MarketingStudioRenderer } from '../src/renderer';
import {
  busyness, inkContrast, insideSafe, open, skipReason,
} from './rendered-kit';

const reason = skipReason();
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });
const font = (id: string, lang: string, weight: number, f: string,
  scale = 1) => ({ id, lang, weight, file: `assets/fonts/${f}.woff2`,
  scale });

interface Place {
  name: string;
  component: string;
  props: Record<string, unknown>;
}

const PLACES: Place[] = [0.2, 0.5, 0.8].flatMap((y): Place[] => [
  { name: `headline en y${y}`, component: 'headline',
    props: { text: EN('Just listed'), size: 170, y } },
  { name: `headline ar y${y}`, component: 'headline',
    props: { text: AR('معروض الآن'), size: 170, y } },
]).concat([
  { name: 'kinetic', component: 'kinetic-line',
    props: { text: EN('Open every day'), size: 130, y: 0.5 } },
  { name: 'counter', component: 'counter',
    props: { to: 2850000, size: 170, y: 0.5, duration: 30,
      prefix: EN('AED') } },
  { name: 'facts', component: 'fact-list',
    props: { items: [EN('5 bedrooms'), EN('Private pool'),
      EN('Ready to move in')], y: 0.5, size: 90 } },
  { name: 'facts centred ar', component: 'fact-list',
    props: { items: [AR('خمس غرف نوم'), AR('مسبح خاص')], y: 0.5,
      align: 'centre', size: 90 } },
  { name: 'pair', component: 'bilingual-pair',
    props: { en: 'Open every day', ar: 'مفتوح كل يوم', y: 0.5,
      size: 120 } },
  { name: 'caption', component: 'caption',
    props: { y: 0.5, size: 72, words: ['Fresh', 'every', 'single',
      'morning'].map((text, i) => ({ text, lang: 'en', from: 2 + i * 8,
      to: 9 + i * 8 })) } },
]);

const WIN = 60;
const composition = (picture: string, scrim: string) => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: PLACES.length * WIN },
  safe: SAFE,
  fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular'),
    font('plex', 'en', 700, 'IBMPlexSans-Bold'),
    font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular', 1.17),
    font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold', 1.17)],
  sources: [{ id: 'pic', kind: 'photograph',
    path: `tests/fixtures/${picture}.jpg` }],
  tracks: [{ id: 'under', clips: [{ id: 'under', component: 'picture',
    from: 0, to: PLACES.length * WIN - 1, layer: 0,
    props: { source: 'pic', push: 1.1, driftX: -30 } }] },
  { id: 'text', clips: PLACES.map((pl, i) => ({ id: `t${i}`,
    component: pl.component, from: i * WIN, to: i * WIN + WIN - 1,
    layer: 5, props: { ...pl.props, scrim } })) }],
});

describe.skipIf(reason !== null)('contrast behind the ink', () => {
  for (const picture of ['bright', 'dark', 'busy']) {
    describe(`over the ${picture} photograph`, () => {
      let r: MarketingStudioRenderer;
      beforeAll(async () => { r = await open(composition(picture, 'auto')); },
      180_000);
      afterAll(async () => { await r?.close(); });

      PLACES.forEach((pl, i) => {
        it(`${pl.name}: 4.5 or more in entry and at rest, inside the safe zone`,
          async () => {
            const worst: number[] = [];
            for (const local of [5, 10, 24, 50]) {
              const f = i * WIN + local;
              const [png] = await r.capture([f]);
              const bg = await r.background(f);
              const boxes = (await r.ink(f)).filter(
                (b) => b.clip === `t${i}`);
              for (const b of boxes) {
                const m = await inkContrast(png as Buffer, bg, b);
                if (m.pixels < 60) continue;
                worst.push(m.ratio);
                expect(m.ratio, `${b.key} local frame ${local}`)
                  .toBeGreaterThanOrEqual(4.5);
                if (local >= 24) {
                  expect(insideSafe(b, SAFE), b.key).toBe(true);
                }
              }
            }
            console.log(`${picture} ${pl.name}: worst ${Math.min(
              ...worst).toFixed(2)}`);
          }, 120_000);
      });
    });
  }

  it('the plate calms the texture behind the text', async () => {
    // Headline en at y 0.2 over the bright photograph, at y 0.8 over
    // the busy one (its sky is black at the top: nothing to calm).
    for (const [picture, place] of [['bright', 0], ['busy', 4]] as const) {
      const on = await open(composition(picture, 'auto'));
      const off = await open(composition(picture, 'none'));
      try {
        const f = place * WIN + 50;
        const boxes = (await on.ink(f)).filter(
          (b) => b.clip === `t${place}`);
        const a = await busyness(await on.background(f), boxes[0] as never);
        const b = await busyness(await off.background(f), boxes[0] as never);
        console.log(`${picture}: busyness ${b.toFixed(4)} -> ${a.toFixed(4)}`);
        expect(a).toBeLessThan(b * 0.7);
      } finally {
        await on.close();
        await off.close();
      }
    }
  }, 180_000);
});
