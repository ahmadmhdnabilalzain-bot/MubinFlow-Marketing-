#!/usr/bin/env node
// Captures one public page as it looks: pictures, sections, brand
// tokens, assets, structure. Files go to --out (default a temporary
// folder), never into the repository. It loads TypeScript itself, so
// it runs with plain node after `pnpm install --frozen-lockfile`:
//   node tools/capture.mjs <url> [--out dir] [--phone-only] [--video]
//     [--assets] [--lang ar|en] [--seconds n] [--local] [--demo-signin person]
//     [--scroll-set [--scroll-cap n]]   (the phone as a person scrolls it)
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const USAGE = 'usage: capture.mjs <url> [--out dir] [--phone-only] '
  + '[--video] [--assets] [--lang ar|en] [--seconds n] [--local] '
  + '[--demo-signin person] [--scroll-set] [--scroll-cap n]';
const a = process.argv.slice(2);
if (a.includes('--help') || a.includes('-h')) {
  console.log(USAGE);
  process.exit(0);
}
const url = a.find((x) => !x.startsWith('--')
  && !['--out', '--lang', '--seconds', '--demo-signin', '--scroll-cap']
    .includes(a[a.indexOf(x) - 1]));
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
const dm = a.indexOf('--demo-signin');
const demo = dm >= 0 ? a[dm + 1] : undefined;
const sk = a.indexOf('--scroll-cap');
const cap = sk >= 0 ? Number(a[sk + 1]) : undefined;
if (cap !== undefined && !(cap >= 3 && cap <= 60)) {
  console.error('--scroll-cap takes a number from 3 to 60');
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
  assets: a.includes('--assets'),
  ...(a.includes('--local') ? { allowLocal: true } : {}),
  ...(a.includes('--scroll-set') ? { scrollSet: true,
    ...(cap ? { scrollCap: cap } : {}) } : {}),
  ...(demo ? { demoSignIn: demo, ignoreRobots: true } : {}) });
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
  if (v.scroll) {
    const k = (n) => v.scroll.parts.filter((p) => p.kind === n).length;
    console.log(`${v.size} as scrolled: ${k('viewport')} screens, `
      + `${k('strip')} strips, ${k('fold')} folds (found `
      + `${v.scroll.found.strips} strips, ${v.scroll.found.folds} folds)`);
  }
}
console.log(`colours: ${b.colour.palette.slice(0, 5).map((p) => p.hex)
  .join(' ')}; accent ${b.colour.accent}`);
console.log(`fonts: ${b.font.headings.family} / ${b.font.body.family}`);
console.log(`assets: ${m.assets.length}; video: ${m.video ?? 'none'}`);
for (const n of m.notes) console.log(`note: ${n}`);
console.log(`manifest: ${m.out}/manifest.json`);
