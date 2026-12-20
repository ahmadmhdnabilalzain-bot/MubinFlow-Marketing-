// Side-by-side sheets of the six lifted pairs (LEDGER 4ns): ours left,
// the reference right, the same size, as three stills and as one 6 s
// recording. Ours-only stills go to lab/w-effects-lift/ours-<pair>.png
// (committed); every file that holds a rival frame goes to
// side-by-side/ (git-ignored, held by hash in side-by-side.sha256 and
// pushed to the private references repository).
//   node --import tsx lab/w-effects-lift/sheets.mjs [--only effect]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sha256 } from '../../tools/lib/references.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
const OUT = path.join(root, 'lab/w-effects-lift');
const SHEETS = path.join(OUT, 'side-by-side');
const RAW = path.join(SHEETS, 'raw');
const SECONDS = 6;
const PREROLL = 7;
export const PAIRS = [
  { ours: 'sculpt', held: 'blob', rival: 'horizonx',
    piece: 'tools-cobalt-sphere' },
  { ours: 'film', held: 'film', rival: 'unicorn-studio',
    piece: 'hero-scenes' },
  { ours: 'helix', held: 'gallery', rival: 'horizonx',
    piece: 'tools-spiral-flux' },
  { ours: 'star', held: 'orb', rival: 'unicorn-studio',
    piece: 'scene-star' },
  { ours: 'glow', held: 'glass', rival: 'horizonx', piece: 'tools-glow' },
  { ours: 'film', held: 'film', rival: 'horizonx',
    piece: 'home-gallery' }];
const even = (n) => Math.round(n / 2) * 2;
const data = (f) => `data:image/png;base64,${fs.readFileSync(f)
  .toString('base64')}`;

/** A 6 s recording of `url` (after `PREROLL` s of settling) into `file`
 * (webm), cropped to `clip` at pixel ratio `dsf`. */
async function record(browser, o, file) {
  const size = o.ours ? { width: o.clip.width, height: o.clip.height }
    : { width: 1440, height: 900 };
  const vid = even(1) && { width: even(size.width * o.dsf),
    height: even(size.height * o.dsf) };
  const dir = `${file}.dir`;
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: size,
    deviceScaleFactor: o.dsf, recordVideo: { dir, size: vid } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(o.url, { waitUntil: 'domcontentloaded',
    timeout: 60000 });
  if (o.ours) await page.addStyleTag({ content:
    'nav,.copy,.tag{display:none!important}body{overflow:hidden}'
    + '.stage{position:fixed!important;inset:0!important;'
    + '-webkit-mask-image:none!important;mask-image:none!important}'
    + '.stage::after{display:none!important}' });
  await page.waitForTimeout(Math.max(o.waitMs, 2000)
    + SECONDS * 1000);
  const settled = (Date.now() - t0) / 1000 - SECONDS;
  await ctx.close();
  const raw = path.join(dir, fs.readdirSync(dir)[0]);
  const crop = o.ours ? [] : ['-vf',
    `scale=${size.width * o.dsf}:${size.height * o.dsf},crop=`
    + `${even(o.clip.width * o.dsf)}:${even(o.clip.height * o.dsf)}:`
    + `${o.clip.x * o.dsf}:${o.clip.y * o.dsf}`];
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss',
    String(Math.max(settled, 0)), '-i', raw, '-t', String(SECONDS),
    ...crop, '-an', file]);
  fs.rmSync(dir, { recursive: true, force: true });
}

export function sheetHtml(pair, oursFiles, rivalFiles, w, h, dsf) {
  const col = (files, label) => `<div><h2>${label}</h2>${files.map((f) =>
    `<img src="${data(f)}" style="width:${w}px;height:${h}px">`)
    .join('')}</div>`;
  return `<style>body{margin:0;padding:20px;background:#16171c;
color:#eee;font:14px system-ui}h1{font-size:18px;margin:0 0 6px}
h2{font-size:12px;letter-spacing:.1em;text-transform:uppercase;
opacity:.7;margin:10px 0 6px}.c{display:flex;gap:16px}
img{display:block;margin-bottom:8px;background:#08080A}</style>
<h1>${pair}</h1><div class="c">${col(oursFiles, 'Ours')}${col(
  rivalFiles, 'Reference')}</div>`;
}

export async function main(argv) {
  const only = argv[argv.indexOf('--only') + 1];
  const { launch, shootPiece } = await import(
    '../../tools/lib/effects-shoot.mjs');
  const cfg = JSON.parse(fs.readFileSync(path.join(root,
    'org/design-rivals.json'), 'utf8'));
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await launch();
  const lines = [];
  try {
    for (const p of PAIRS) {
      if (argv.includes('--only') && p.ours !== only) continue;
      const rv = cfg.rivals.find((r) => r.id === p.rival);
      const pc = rv.pages.find((g) => g.key === p.piece);
      const name = `${p.ours}--${p.rival}--${p.piece}`;
      const demo = pathToFileURL(path.join(root,
        'packages/site-shaders/demo', `${p.ours}.measure.html`)).href;
      const dir = path.join(RAW, name);
      await shootPiece({ url: demo, out: dir, key: 'ours', ours: true,
        clip: pc.clip, dsf: pc.dsf, waitMs: 6000 });
      const held = path.join(root, 'lab/w-effects-beat/pairs',
        `${p.held}--${p.rival}--${p.piece}--r5`);
      const oursF = [1, 2, 3].map((n) => path.join(dir, `ours-${n}.png`));
      const rivalF = [1, 2, 3].map((n) => path.join(held,
        `rival-${n}.png`));
      fs.copyFileSync(oursF[1], path.join(OUT, `ours-${name}.png`));
      await record(browser, { url: demo, ours: true, clip: pc.clip,
        dsf: pc.dsf, waitMs: PREROLL * 1000 },
      path.join(dir, 'ours.webm'));
      await record(browser, { url: pc.url, clip: pc.clip, dsf: pc.dsf,
        waitMs: pc.waitMs }, path.join(dir, 'rival.webm'));
      const png = path.join(SHEETS, `${name}.png`);
      const page = await browser.newPage({ viewport: { width: 1400,
        height: 800 } });
      await page.setContent(sheetHtml(name, oursF, rivalF,
        pc.clip.width * pc.dsf / (pc.clip.width > 800 ? 2 : 1),
        pc.clip.height * pc.dsf / (pc.clip.width > 800 ? 2 : 1), pc.dsf));
      await page.screenshot({ path: png, fullPage: true });
      await page.close();
      const mp4 = path.join(SHEETS, `${name}.mp4`);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i',
        path.join(dir, 'ours.webm'), '-i', path.join(dir, 'rival.webm'),
        '-filter_complex', '[0:v]scale=iw:-2[a];[1:v]scale=iw:-2[b];'
        + '[a][b]hstack=inputs=2:shortest=1', '-an', '-pix_fmt',
        'yuv420p', mp4]);
      lines.push(`${sha256(png)}  side-by-side/${name}.png`,
        `${sha256(mp4)}  side-by-side/${name}.mp4`);
      console.log(name);
    }
  } finally { await browser.close(); }
  if (!argv.includes('--only')) fs.writeFileSync(path.join(OUT,
    'side-by-side.sha256'), `${lines.join('\n')}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => { console.error(e);
    process.exitCode = 1; });
}
