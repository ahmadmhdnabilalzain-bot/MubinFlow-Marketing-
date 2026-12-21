// Live proof of the families through the real renderer (4kg): real
// page, real fonts, real frames. Prints one section per unit; it
// judges counts and bytes, never how the frames look (4tr).
// Run from packages/studio: node --import tsx scripts/prove-families.ts
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rgbBytes } from '../src/media';
import { prepare } from '../src/prepare';
import { openRenderer } from '../src/renderer';
import { validateComposition, format } from '../src/validate';
import { CASE_LIST } from '../src/registry';
import { FX_CASES } from '../src/families/joins-fx/cases';
import { LOOKS } from '../src/families/stylise/cases';
import { insideSafe } from '../tests/rendered-kit';

const ROOT = path.resolve(import.meta.dirname, '..');
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const WINDOW = 130;
const UNITS: Record<string, string[]> = {
  'cm-vb-diagram': ['flow-diagram'],
  'cm-vb-geo-motion': ['geo-route', 'geo-globe'],
  'cm-vb-particles': ['particles'],
  'cm-vb-physics2d': ['physics2d'],
  'cm-vb-puppet': ['puppet'],
  'cm-vb-track': ['track-pin'],
};
const font = (id: string, lang: string, w: number, file: string, s = 1) =>
  ({ id, lang, weight: w, file: `assets/fonts/${file}`, scale: s });
const FONTS = [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
  font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
  font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
  font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)];
const sha = (b: Buffer) => crypto.createHash('sha1').update(b).digest('hex');

async function open(raw: unknown) {
  const v = validateComposition(raw);
  if (!v.ok) throw new Error(v.refusals.map(format).join('; '));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'prove-'));
  return openRenderer(await prepare(v.composition, ROOT, stage), stage, 1);
}

const pic = (id: string, source: string, from: number, to: number) =>
  ({ id, component: 'picture', from, to, layer: 0,
    props: { source, push: 1 } });

async function families() {
  const all = CASE_LIST;
  const frames = all.length * WINDOW;
  const clips = all.map((c, i) => ({ id: `case-${i}`,
    component: c.component, from: i * WINDOW, to: i * WINDOW + c.length - 1,
    layer: 5, props: c.props }));
  const r = await open({ canvas: { width: 1080, height: 1920, fps: 30,
    frames }, safe: SAFE, fonts: FONTS, cues: [],
  sources: [{ id: 'scene', kind: 'footage',
    path: 'assets/standin/scene.webm' }],
  tracks: [{ id: 'under', clips: [pic('under', 'scene', 0, frames - 1)] },
    { id: 'cases', clips }] });
  for (const [unit, ids] of Object.entries(UNITS)) {
    console.log(`\n## ${unit}`);
    for (const [i, c] of all.entries()) {
      if (!ids.includes(c.component)) continue;
      const at = (f: number) => i * WINDOW + f;
      const fs_: number[] = [];
      for (let f = 0; f < c.length; f += 10) fs_.push(f);
      const hashes = new Set<string>();
      let seen = 0;
      for (const f of fs_) {
        const [png] = await r.capture([at(f)]);
        hashes.add(sha(png as Buffer));
        if ((await r.census(at(f)))[`case-${i}`]) seen++;
      }
      const ink = (await r.ink(at(c.rest))).filter(
        (b) => b.clip === `case-${i}`);
      const inside = ink.filter((b) => insideSafe(b, SAFE)).length;
      const [a] = await r.capture([at(c.rest)]);
      const [b] = await r.capture([at(c.rest)]);
      console.log(`- ${c.name}: ${fs_.length} frames sampled, `
        + `${hashes.size} distinct, drawn in ${seen}/${fs_.length}; `
        + `ink ${ink.length} (${inside} inside safe); rest frame twice `
        + `${(a as Buffer).equals(b as Buffer) ? 'identical' : 'DIFFERS'}`);
    }
  }
  await r.close();
}

const dist = (a: Uint8Array, b: Uint8Array) => {
  let s = 0, n = 0;
  for (let i = 0; i < a.length; i += 7) { s += Math.abs(a[i]! - b[i]!); n++; }
  return s / n;
};

async function joins() {
  console.log('\n## cm-vb-fx-joins');
  const AT = 20;
  for (const c of FX_CASES) {
    const r = await open({ canvas: { width: 1080, height: 1920, fps: 30,
      frames: AT + c.frames + 20 }, safe: SAFE, fonts: [FONTS[0]],
    sources: [{ id: 'villa', kind: 'photograph',
      path: 'assets/media/villa.jpg' },
    { id: 'sky', kind: 'photograph', path: 'assets/media/skyline.jpg' }],
    tracks: [{ id: 't', clips: [pic('a', 'sky', 0, AT + c.frames - 1),
      pic('b', 'villa', AT, AT + c.frames + 19)] }],
    joins: [{ id: 'j', kind: c.kind, out: 'a', in: 'b', at: AT,
      frames: c.frames, props: c.props }] });
    const px = async (f: number) =>
      rgbBytes((await r.capture([f]))[0] as Buffer, null);
    const [before, last, after] = [await px(AT - 1),
      await px(AT + c.frames - 1), await px(AT + c.frames + 4)];
    let mid = 0;
    for (let i = 1; i < c.frames - 1; i++) {
      const f = await px(AT + i);
      if (dist(f, before) > 4 && dist(f, after) > 4) mid++;
    }
    console.log(`- ${c.name}: old vs new ${dist(before, after).toFixed(1)}, `
      + `last vs new ${dist(last, after).toFixed(1)}, `
      + `${mid}/${c.frames - 2} window frames are neither picture`);
    await r.close();
  }
}

async function stylise() {
  console.log('\n## cm-vb-stylise');
  const comp = (finish: unknown[]) => ({ canvas: { width: 1080,
    height: 1920, fps: 30, frames: 12 }, safe: SAFE, fonts: [FONTS[0]],
  sources: [{ id: 'villa', kind: 'photograph',
    path: 'assets/media/villa.jpg' }],
  tracks: [{ id: 't', clips: [pic('a', 'villa', 0, 11)] }], finish });
  const base = await open(comp([]));
  const plain = await rgbBytes((await base.capture([5]))[0] as Buffer, null);
  await base.close();
  for (const l of LOOKS) {
    const r = await open(comp([{ id: 's', kind: l.step.meta.id,
      props: l.props }]));
    const t0 = Date.now();
    const [png] = await r.capture([5, 5]);
    const ms = Date.now() - t0;
    const [again] = await r.capture([5]);
    console.log(`- ${l.id}: differs from the plain frame by `
      + `${dist(plain, await rgbBytes(png as Buffer, null)).toFixed(1)}; `
      + `same frame twice ${(png as Buffer).equals(again as Buffer)
        ? 'identical' : 'DIFFERS'}; ${ms} ms for two captures`);
    await r.close();
  }
}

await families();
await joins();
await stylise();
