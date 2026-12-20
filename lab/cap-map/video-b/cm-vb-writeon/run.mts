// Live proof of cm-vb-writeon (closes t09). Real code end to end:
// vector-kit shapes the word as one run, the studio's write-on
// component writes it on, the studio renderer captures and encodes.
// Run from packages/studio with the family listed in families/index.ts:
//   npx tsx ../../lab/cap-map/video-b/cm-vb-writeon/run.mts
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { outlineText } from '../../../../packages/vector-kit/src/index';
import { outlineOf } from
  '../../../../packages/studio/src/families/write-on/outline';
import { propsOf } from
  '../../../../packages/studio/src/families/write-on/cases';
import { rgbBytes } from '../../../../packages/studio/src/media';
import { renderFile } from '../../../../packages/studio/src/render';
import { renderStill } from '../../../../packages/studio/src/still';

const HERE = import.meta.dirname;
// The canvas library is vector-kit's own dependency: load it from there.
const { createCanvas, Path2D } = createRequire(path.resolve(HERE,
  '../../../../packages/vector-kit/package.json'))('@napi-rs/canvas');
const STUDIO = path.resolve(HERE, '../../../../packages/studio');
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const W = 1080;
const H = 1920;
const FRAMES = 72;
const WORDS = [
  { id: 'en', text: 'Dubai', lang: 'en', font: 'noto-sans-bold' },
  { id: 'ar', text: 'دبي', lang: 'ar', font: 'noto-sans-arabic-bold' },
] as const;
const log: string[] = [];
const say = (s: string): void => { log.push(s); console.log(s); };

const font = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, scale,
  file: path.join(STUDIO, 'assets/fonts', file) });

function composition(clip: Record<string, unknown>, backdrop: boolean) {
  const under = backdrop ? [{ id: 'under', clips: [{ id: 'under',
    component: 'picture', from: 0, to: FRAMES - 1, layer: 0,
    props: { source: 'scene', push: 1.04 } }] }] : [];
  return {
    canvas: { width: W, height: H, fps: 30, frames: FRAMES }, safe: SAFE,
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: backdrop ? [{ id: 'scene', kind: 'footage',
      path: path.join(STUDIO, 'assets/standin/scene.webm') }] : [],
    tracks: [...under, { id: 'type', clips: [clip] }], cues: [],
  };
}

const clipOf = (w: typeof WORDS[number], o: ReturnType<typeof outlineOf>) =>
  ({ id: 'word', component: 'write-on', from: 0, to: FRAMES - 1, layer: 5,
    props: { text: { text: w.text, lang: w.lang }, ...propsOf(o),
      y: 0.45, span: 0.8 } });

/** The last frame drawn by another path: the plain outline, filled. */
function reference(o: ReturnType<typeof outlineOf>): Buffer {
  const w = (W - SAFE.left - SAFE.right) * 0.8;
  const h = (w * (o.ascent + o.descent)) / o.width;
  const left = SAFE.left + ((W - SAFE.left - SAFE.right) - w) / 2;
  const free = H - SAFE.top - SAFE.bottom;
  const top = SAFE.top + free * 0.45 - h / 2;
  const cv = createCanvas(W, H);
  const g = cv.getContext('2d');
  g.fillStyle = '#000000';
  g.fillRect(0, 0, W, H);
  g.translate(left, top);
  g.scale(w / o.width, w / o.width);
  g.translate(0, o.ascent);
  g.fillStyle = '#ffffff';
  g.fill(new Path2D(o.d));
  return cv.toBuffer('image/png');
}

async function diff(a: Buffer, b: Buffer) {
  const [x, y] = await Promise.all([rgbBytes(a, null), rgbBytes(b, null)]);
  let sum = 0;
  let big = 0;
  for (let i = 0; i < x.length; i += 3) {
    const d = Math.max(Math.abs((x[i] ?? 0) - (y[i] ?? 0)),
      Math.abs((x[i + 1] ?? 0) - (y[i + 1] ?? 0)),
      Math.abs((x[i + 2] ?? 0) - (y[i + 2] ?? 0)));
    sum += d;
    if (d > 32) big++;
  }
  return { mean: sum / (x.length / 3), big, total: x.length / 3 };
}

const sheet = (mp4: string, out: string): void => {
  const pick = [0, 10, 20, 30, 40, 54, 71].map((n) => `eq(n\\,${n})`)
    .join('+');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf',
    `select='${pick}',scale=270:480,tile=7x1`, '-frames:v', '1', out]);
};

async function one(w: typeof WORDS[number], dir: string): Promise<void> {
  const run = await outlineText(w.font, w.text, 200);
  const o = outlineOf(run);
  say(`${w.id}: shaped ${run.glyphs} glyphs, ${run.contextual} joined `
    + `forms, one path of ${o.d.length} characters, width ${o.width}`);
  const clip = clipOf(w, o);
  const files = { film: path.join(dir, `${w.id}.json`),
    flat: path.join(dir, `${w.id}-flat.json`) };
  fs.writeFileSync(files.film, JSON.stringify(composition(clip, true)));
  fs.writeFileSync(files.flat, JSON.stringify(composition(clip, false)));
  const mp4 = path.join(dir, `${w.id}.mp4`);
  const r = await renderFile(files.film, mp4, { skipMeasure: false });
  say(`${w.id}: ${r.frames} frames, ${r.bytes} bytes, ${r.seconds}s`);
  sheet(mp4, path.join(dir, `${w.id}-sheet.png`));
  const last = await renderStill(files.flat, 71);
  const held = await renderStill(files.flat, 54);
  fs.writeFileSync(path.join(dir, `${w.id}-last.png`), last);
  say(`${w.id}: frame 54 and frame 71 are ${Buffer.compare(last, held) === 0
    ? 'byte for byte the same file' : 'NOT the same'}`);
  const ref = reference(o);
  fs.writeFileSync(path.join(dir, `${w.id}-plain.png`), ref);
  const d = await diff(last, ref);
  say(`${w.id}: last frame against the plain outline drawn by another `
    + `path: mean difference ${d.mean.toFixed(4)} of 255, `
    + `${d.big} of ${d.total} pixels differ by more than 32`);
}

async function main(): Promise<void> {
  const dir = path.join(HERE, 'out');
  fs.mkdirSync(dir, { recursive: true });
  for (const w of WORDS) await one(w, dir);
  fs.writeFileSync(path.join(dir, 'run.log'), `${log.join('\n')}\n`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.stack : e);
  process.exit(1);
});
