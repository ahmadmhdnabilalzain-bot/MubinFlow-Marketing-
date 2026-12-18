#!/usr/bin/env node
// Captures one public page as it looks: pictures, sections, brand
// tokens, assets, structure. Files go to --out (default a temporary
// folder), never into the repository. It loads TypeScript itself, so
// it runs with plain node after `pnpm install --frozen-lockfile`:
//   node tools/capture.mjs <url> [--out dir] [--phone-only] [--video]
//     [--assets] [--lang ar|en] [--seconds n] [--local] [--gpu]
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = 'usage: capture.mjs <url> [--out dir] [--phone-only] '
  + '[--video] [--assets] [--lang ar|en] [--seconds n] [--local] [--gpu]';
const a = process.argv.slice(2);
if (a.includes('--help') || a.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}
const url = a.find((x) => !x.startsWith('--')
  && !['--out', '--lang', '--seconds'].includes(a[a.indexOf(x) - 1]));
const at = a.indexOf('--out');
const out = at >= 0 ? a[at + 1] : undefined;
const lg = a.indexOf('--lang');
const lang = lg >= 0 ? a[lg + 1] : undefined;
if (lang !== undefined && lang !== 'ar' && lang !== 'en') {
  console.error('--lang takes ar or en');
  process.exit(2);
}
const sc = a.indexOf('--seconds');
const seconds = sc >= 0 ? Number(a[sc + 1]) : undefined;
if (seconds !== undefined && !(seconds >= 30 && seconds <= 600)) {
  console.error('--seconds takes 30 to 600');
  process.exit(2);
}
if (!url) {
  console.error(USAGE);
  process.exit(2);
}
const { register } = await import('tsx/esm/api');
register();
const { capture } = await import(pathToFileURL(path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../packages/web-capture/src/index.ts')).href);
const r = await capture(url, { ...(out ? { out } : {}),
  ...(lang ? { lang } : {}), ...(seconds ? { seconds } : {}),
  phoneOnly: a.includes('--phone-only'), video: a.includes('--video'),
  assets: a.includes('--assets'), gpu: a.includes('--gpu'),
  ...(a.includes('--local') ? { allowLocal: true } : {}) });
if (!r.ok) {
  console.error(`${r.status}: ${r.why}`);
  process.exit(1);
}
const m = r.manifest;
const b = m.brand;
console.log(`captured ${m.finalUrl} (status ${m.status}) into ${m.out}`);
for (const v of m.views) {
  console.log(`${v.size}: ${v.pageHeightPx}px tall, ${v.sections.length} `
    + `sections: ${v.sections.map((s) => s.role).join(', ')}`);
}
console.log(`colours: ${b.colour.palette.slice(0, 5).map((p) => p.hex)
  .join(' ')}; accent ${b.colour.accent}`);
console.log(`fonts: ${b.font.headings.family} / ${b.font.body.family}`);
console.log(`assets: ${m.assets.length}; video: ${m.video ?? 'none'}`);
for (const n of m.notes) console.log(`note: ${n}`);
console.log(`manifest: ${m.out}/manifest.json`);
