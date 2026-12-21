// Live proof of cm-vb-lottie-in (closes t31). Real code end to end:
// the studio's probe reads a Lottie file, renderLottie draws 60 frames
// as an alpha PNG sequence, and the studio renderer composites them
// over a plate through the overlay component and encodes the film.
// Run from the repository root:
//   npx tsx lab/cap-map/video-b/cm-vb-lottie-in/run.mts
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { probeLottie } from '../../../../packages/studio/src/lottie';
import { renderLottie } from
  '../../../../packages/studio/src/lottie/render-lottie';
import { decodePng } from '../../../../packages/studio/src/pngcodec';
import { rgbBytes } from '../../../../packages/studio/src/media';
import { renderFile } from '../../../../packages/studio/src/render';
import { renderStill } from '../../../../packages/studio/src/still';
import { badge, layer } from
  '../../../../packages/studio/tests/lottie/fixtures';

const HERE = import.meta.dirname;
const STUDIO = path.resolve(HERE, '../../../../packages/studio');
const OUT = path.join(HERE, 'out');
const log: string[] = [];
const say = (s: string): void => { log.push(s); console.log(s); };
const still = (k: number | number[]) => ({ a: 0, k });

/** The disc of the fixture plus a gold ring drawn on by a trim path. */
function proofFile(): object {
  const ring = layer({ ty: 4, nm: 'ring', ind: 2, ks: { o: still(100),
    r: still(-90), p: still([200, 200, 0]), a: still([0, 0, 0]),
    s: still([100, 100, 100]) }, shapes: [{ ty: 'gr', nm: 'ring', it: [
    { ty: 'el', p: still([0, 0]), s: still([370, 370]) },
    { ty: 'tm', s: still(0), e: { a: 1, k: [
      { t: 0, s: [0], i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] } },
      { t: 40, s: [100] }] }, o: still(0), m: 1 },
    { ty: 'st', c: still([0.831, 0.686, 0.216, 1]), o: still(100),
      w: still(14), lc: 2, lj: 2 },
    { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]),
      r: still(0), o: still(100) }] }] });
  const doc = badge() as { layers: object[] };
  return { ...doc, layers: [ring, ...doc.layers] };
}

const font = (f: string, lang: string, weight: number, scale = 1) => ({
  id: lang === 'en' ? 'plex' : 'plex-ar', lang, weight, scale,
  file: path.join(STUDIO, `assets/fonts/${f}.woff2`) });

function composition(withBadge: boolean, src: object) {
  const clips: object[] = [{ id: 'plate', component: 'picture', from: 0,
    to: 59, layer: 0, props: { source: 'scene', scrim: 'none' } }];
  if (withBadge) clips.push({ id: 'badge', component: 'overlay', from: 0,
    to: 59, layer: 2, props: { source: 'badge', width: 0.5 } });
  return { canvas: { width: 1080, height: 1920, fps: 30, frames: 60 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [font('IBMPlexSans-Regular', 'en', 400),
      font('IBMPlexSans-Bold', 'en', 700),
      font('IBMPlexSansArabic-Regular', 'ar', 400, 1.17),
      font('IBMPlexSansArabic-Bold', 'ar', 700, 1.17)],
    sources: [{ id: 'scene', kind: 'footage',
      path: path.join(STUDIO, 'assets/standin/scene.webm') },
    ...(withBadge ? [src] : [])],
    tracks: [{ id: 'main', clips }], cues: [] };
}

const alphaOf = (png: Buffer) => decodePng(png);
const opaque = (r: ReturnType<typeof decodePng>) => {
  let n = 0;
  for (let i = 3; i < r.rgba.length; i += 4) if (r.rgba[i]! > 200) n++;
  return n;
};

async function main(): Promise<void> {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, 'badge.json');
  fs.writeFileSync(file, JSON.stringify(proofFile()));
  const p = probeLottie(fs.readFileSync(file, 'utf8'));
  say(`probe: ${p.width}x${p.height}, ${p.fps} fps, ${p.frames} frames `
    + `(${p.seconds}s), ${p.layers} layers, version ${p.version}`);
  say(`probe: unsupported ${p.unsupported.length === 0 ? 'none'
    : p.unsupported.join('; ')}`);
  const t0 = Date.now();
  const r = await renderLottie({ file, outDir: path.join(OUT, 'frames'),
    width: 540, frames: 60 });
  say(`render: ${r.count} frames at ${r.width}x${r.height}, `
    + `${((Date.now() - t0) / 1000).toFixed(1)}s, ${r.pattern}`);
  const counts = fs.readdirSync(r.dir).sort().map((f) => opaque(alphaOf(
    fs.readFileSync(path.join(r.dir, f)))));
  const first = alphaOf(fs.readFileSync(path.join(r.dir, '00001.png')));
  const last = alphaOf(fs.readFileSync(path.join(r.dir, '00060.png')));
  const a = (v: typeof first, x: number, y: number) =>
    v.rgba[(y * v.width + x) * 4 + 3];
  say(`alpha: corners ${a(last, 1, 1)}, ${a(last, 538, 538)} (0 is clear); `
    + `centre ${a(last, 270, 270)} (255 is solid)`);
  say(`alpha: solid pixels frame 1 ${counts[0]}, frame 30 ${counts[29]}, `
    + `frame 60 ${counts[59]}`);
  const files = { film: path.join(OUT, 'film.json'),
    plate: path.join(OUT, 'plate.json') };
  fs.writeFileSync(files.film, JSON.stringify(composition(true,
    r.source('badge'))));
  fs.writeFileSync(files.plate, JSON.stringify(composition(false, {})));
  const mp4 = path.join(OUT, 'film.mp4');
  const rf = await renderFile(files.film, mp4, { skipMeasure: false });
  say(`film: ${rf.frames} frames, ${rf.bytes} bytes, ${rf.seconds}s `
    + '(1080x1920, 30 fps, badge over the plate through overlay)');
  const pick = [0, 10, 20, 30, 45, 59].map((n) => `eq(n\\,${n})`).join('+');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf',
    `select='${pick}',scale=270:480,tile=6x1`, '-frames:v', '1',
    path.join(OUT, 'sheet.png')]);
  const withB = await renderStill(files.film, 59);
  const plate = await renderStill(files.plate, 59);
  fs.writeFileSync(path.join(OUT, 'still-59.png'), withB);
  const [x, y] = await Promise.all([rgbBytes(withB, null),
    rgbBytes(plate, null)]);
  let inside = 0;
  let outside = 0;
  for (let j = 0; j < 1920; j++) for (let i = 0; i < 1080; i++) {
    const o = (j * 1080 + i) * 3;
    if (x[o] === y[o] && x[o + 1] === y[o + 1] && x[o + 2] === y[o + 2]) {
      continue;
    }
    const inBox = i >= 270 && i < 810 && j >= 690 && j < 1230;
    if (inBox) inside++; else outside++;
  }
  say(`composite at frame 59 against the plate alone: ${inside} pixels `
    + `changed inside the 540x540 box, ${outside} outside it`);
  fs.writeFileSync(path.join(OUT, 'run.log'), `${log.join('\n')}\n`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.stack : e);
  process.exit(1);
});
