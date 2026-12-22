// Rendered-frame tests. They need Chromium and the assets; where
// either is missing they skip, with the reason printed.
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MarketingStudioRenderer } from '../src/renderer';
import { CASES } from './cases';
import {
  ROOT, inkContrast, insideSafe, open, sameBytes, signature, similarity,
  skipReason,
} from './rendered-kit';

const reason = skipReason();
if (reason) console.warn(`rendered tests skipped: ${reason}`);

/** Frames between one case and the next. */
const GAP = 2;

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const font = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, file: `assets/fonts/${file}`, scale });

/** Where each case starts: end to end, so all of them fit one film. */
const STARTS = CASES.reduce((at, c) => [...at, at.at(-1)! + c.length + GAP],
  [0]);

function fixture(): unknown {
  const clips = CASES.map((c, i) => ({ id: `case-${i}`,
    component: c.component, from: STARTS[i]!, to: STARTS[i]! + c.length - 1,
    layer: 5, props: c.props }));
  const frames = STARTS.at(-1)!;
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames }, safe: SAFE,
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [{ id: 'scene', kind: 'footage',
      path: 'assets/standin/scene.webm' }],
    tracks: [{ id: 'under', clips: [{ id: 'under', component: 'picture',
      from: 0, to: frames - 1, layer: 0,
      props: { source: 'scene', push: 1.06 } }] },
    { id: 'cases', clips }],
    cues: [],
  };
}

describe.skipIf(reason !== null)('every component, rendered', () => {
  let r: MarketingStudioRenderer;
  beforeAll(async () => { r = await open(fixture()); }, 120_000);
  afterAll(async () => { await r?.close(); });

  CASES.forEach((c, i) => {
    const at = (f: number) => STARTS[i]! + f;
    describe(c.name, () => {
      it('keeps every element in every frame of its clip', async () => {
        for (let f = c.name.startsWith('caption') ? 8 : 0; f < c.length;
          f += 6) {
          const census = await r.census(at(f));
          expect(census[`case-${i}`] ?? 0, `frame ${f}`).toBeGreaterThan(0);
        }
      }, 60_000);

      it('has its text inside the safe zone once at rest', async () => {
        const boxes = await r.ink(at(c.rest));
        const mine = boxes.filter((b) => b.clip === `case-${i}`);
        if (c.noInk) return expect(mine).toEqual([]);
        expect(mine.length).toBeGreaterThan(0);
        for (const b of mine) {
          expect(b.w).toBeGreaterThan(0);
          expect(insideSafe(b, SAFE), `${b.key} ${JSON.stringify(b)}`)
            .toBe(true);
        }
      }, 60_000);

      it('keeps contrast of 4.5 behind its ink, in and at rest',
        async () => {
          if (c.noInk || c.filled) return;
          for (const f of [Math.floor(c.rest * 0.2), Math.floor(c.rest * 0.5),
            c.rest]) {
            const [png] = await r.capture([at(f)]);
            const bg = await r.background(at(f));
            const boxes = (await r.ink(at(f))).filter(
              (b) => b.clip === `case-${i}`
                && b.color !== 'rgba(0, 0, 0, 0)');
            for (const b of boxes) {
              const m = await inkContrast(png as Buffer, bg, b);
              if (m.pixels < 40) continue;
              expect(m.ratio, `${b.key} frame ${f} ${b.color}`)
                .toBeGreaterThanOrEqual(4.5);
            }
          }
        }, 120_000);

      it('is centred on the safe zone when it is laid out centred',
        async () => {
          if (c.noInk || c.filled || c.start) return;
          const boxes = (await r.ink(at(c.rest))).filter(
            (b) => b.clip === `case-${i}`);
          const x0 = Math.min(...boxes.map((b) => b.x));
          const x1 = Math.max(...boxes.map((b) => b.x + b.w));
          expect(Math.abs((x0 + x1) / 2 - 540), `${x0}..${x1}`)
            .toBeLessThan(20);
        }, 60_000);

      it('renders the same frame twice identically', async () => {
        for (const f of [Math.floor(c.rest / 2), c.rest]) {
          const [a] = await r.capture([at(f)]);
          const [b] = await r.capture([at(f)]);
          expect(sameBytes(a as Buffer, b as Buffer), `frame ${f}`).toBe(true);
        }
      }, 60_000);
    });
  });

  it('draws the picture: the rest frame is not flat', async () => {
    const [png] = await r.capture([0]);
    const sig = await signature(png as Buffer);
    expect(Math.max(...sig) - Math.min(...sig)).toBeGreaterThan(20);
  });
});

function pieceFixture(): unknown {
  const raw = fs.readFileSync(path.join(ROOT, 'compositions',
    'test-piece.json'), 'utf8')
    .replaceAll('../assets/media/skyline.jpg', 'tests/fixtures/dark.jpg')
    .replaceAll('../assets/media/', 'assets/standin/')
    .replaceAll('../assets/', 'assets/');
  return JSON.parse(raw);
}

/** One frame per line group, 16 numbers a row, to keep lines short. */
function formatRefs(sigs: Record<string, number[]>): string {
  const rows = Object.entries(sigs).map(([k, v]) => {
    const lines: string[] = [];
    for (let i = 0; i < v.length; i += 16) {
      lines.push(v.slice(i, i + 16).join(','));
    }
    return `"${k}":[\n${lines.join(',\n')}]`;
  });
  return `{\n${rows.join(',\n')}\n}\n`;
}

const NAMED = [20, 45, 70, 100, 125, 140, 180, 230];
const REF = path.join(ROOT, 'tests', 'references', 'test-piece.json');
/** Similarity floor: re-rendering is bit-identical on one machine, so
 * 0.985 only absorbs rasteriser differences between machines (a
 * moved line of text drops the score well below it: see the test). */
const FLOOR = 0.985;

describe.skipIf(reason !== null)('the test piece, rendered', () => {
  let r: MarketingStudioRenderer;
  beforeAll(async () => { r = await open(pieceFixture()); }, 120_000);
  afterAll(async () => { await r?.close(); });

  it('matches the stored reference frames', async () => {
    const sigs: Record<string, number[]> = {};
    const pngs = await r.capture(NAMED);
    for (let i = 0; i < NAMED.length; i++) {
      sigs[String(NAMED[i])] = await signature(pngs[i] as Buffer);
    }
    if (process.env.UPDATE_REFERENCES) {
      fs.writeFileSync(REF, formatRefs(sigs));
      return;
    }
    const ref = JSON.parse(fs.readFileSync(REF, 'utf8')) as
      Record<string, number[]>;
    for (const f of NAMED) {
      const s = similarity(sigs[String(f)] ?? [], ref[String(f)] ?? []);
      expect(s, `frame ${f}`).toBeGreaterThanOrEqual(FLOOR);
    }
  }, 120_000);

  it('tells different frames apart with that floor', async () => {
    const ref = JSON.parse(fs.readFileSync(REF, 'utf8')) as
      Record<string, number[]>;
    for (const [a, b] of [[45, 100], [100, 140], [140, 180], [20, 230]]) {
      expect(similarity(ref[String(a)] ?? [], ref[String(b)] ?? []))
        .toBeLessThan(FLOOR);
    }
  });

  it('keeps all text in the safe zone and apart, in every 4th frame',
    async () => {
      const comp = pieceFixture() as { tracks: { clips: { id: string;
        from: number }[] }[] };
      const from = Object.fromEntries(comp.tracks.flatMap((t) =>
        t.clips.map((c) => [c.id, c.from])));
      for (let f = 0; f < 240; f += 4) {
        // Units fly in from off their place for the first 24 frames.
        const boxes = (await r.ink(f)).filter(
          (b) => f - (from[b.clip] ?? 0) >= 24);
        for (const b of boxes) {
          if (b.clip === 'host') continue; // wipes through the plate
          expect(insideSafe(b, SAFE, 1080, 1920), `${b.clip} f${f}`).toBe(true);
        }
        for (const a of boxes) {
          for (const b of boxes) {
            if (a.clip >= b.clip || a.clip === b.clip) continue;
            const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
            const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
            expect(ox > 2 && oy > 2, `${a.clip}/${b.clip} f${f}`).toBe(false);
          }
        }
      }
    }, 240_000);
});
