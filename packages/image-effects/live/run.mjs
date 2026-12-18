// Live run, no judge: every page rendered by the real package on our
// own source pictures, exported as PNG and JPEG (and SVG and TXT where
// it has them), timed. Writes lab/w-gap-image-fx/live-run.md and the
// JPEG results to lab/w-gap-image-fx/out/.
//   node --import tsx packages/image-effects/live/run.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPicture } from './image.mjs';
import { sourceFor } from './sources-map.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../..');
const lab = path.join(root, 'lab/w-gap-image-fx');
const m = await import('../src/index.ts');
fs.mkdirSync(path.join(lab, 'out'), { recursive: true });
const cache = {};
const lines = [];
let total = 0;
for (const l of m.MARKETING_LOOKS) {
  const name = sourceFor(l.slug);
  if (!cache[name]) {
    const p = readPicture(path.join(lab, 'src', `${name}.jpg`), 436);
    cache[name] = m.marketingFromRgba8(p.width, p.height, p.rgba);
  }
  const anim = l.choices.some((c) => c.key === 'animate');
  const t0 = Date.now();
  const r = m.marketingRender(l.slug, cache[name],
    anim ? { choices: { animate: 'on' } } : {}, 2);
  const ms = Date.now() - t0;
  total += ms;
  const png = m.marketingPng(r.raster);
  const jpg = m.marketingJpeg(r.raster, 82);
  fs.writeFileSync(path.join(lab, 'out', `${l.slug}.jpg`), jpg);
  lines.push(`| ${l.slug} | ${name} | ${l.controls.length} | `
    + `${m.marketingExportsOf(r).join(' ')} | ${ms} | ${png.length} | `
    + `${jpg.length} |`);
}
const head = ['# image-effects live run (no judge call)', '',
  `Run ${new Date().toISOString()} by the real package on our own`,
  'source pictures (Higgsfield Soul, metered, USD 0.04 in all).',
  `${m.MARKETING_LOOKS.length} pages, ${total} ms of render in all.`,
  'JPEG results: lab/w-gap-image-fx/out/. Judging was held by the',
  'owner (LEDGER 4oj); verdicts come from round 1, filed before.', '',
  '| page | source | controls | exports | ms | PNG bytes | JPEG bytes |',
  '|---|---|---|---|---|---|---|'];
fs.writeFileSync(path.join(lab, 'live-run.md'),
  `${[...head, ...lines].join('\n')}\n`);
console.log(`ok ${total} ms`);
