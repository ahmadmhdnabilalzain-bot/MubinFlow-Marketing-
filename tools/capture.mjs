#!/usr/bin/env node
// Captures one public page as it looks: pictures, sections, brand
// tokens, assets, structure. Files go to --out (default a temporary
// folder), never into the repository. Run with the tsx loader:
//   node --import tsx tools/capture.mjs <url> [--out dir]
//     [--phone-only] [--video] [--assets]
import { capture } from '../packages/web-capture/src/index.ts';

const a = process.argv.slice(2);
const url = a.find((x) => !x.startsWith('--') && a[a.indexOf(x) - 1]
  !== '--out');
const at = a.indexOf('--out');
const out = at >= 0 ? a[at + 1] : undefined;
if (!url) {
  console.error('usage: capture.mjs <url> [--out dir] [--phone-only] '
    + '[--video] [--assets]');
  process.exit(2);
}
const r = await capture(url, { ...(out ? { out } : {}),
  phoneOnly: a.includes('--phone-only'), video: a.includes('--video'),
  assets: a.includes('--assets') });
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
