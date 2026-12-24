#!/usr/bin/env node
// One rendered post of every ready-made social family left after the
// drawn work was taken out, on one sheet, for the lead's look (5bd).
// Studio proofs only: no client is given a family (4tj).
//   node --import tsx tools/live/social-family-samples.mjs <out.jpg> <photo>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FAMILIES } from
  '../../packages/social-templates/src/families/index.ts';
import { launch, renderSlide } from
  '../../packages/social-templates/src/render.ts';

const [out, photo] = process.argv.slice(2);
if (!out || !photo) throw new Error('usage: <out.jpg> <photo>');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fam-'));
const brand = { name: 'Majlis Tea House', handle: '@majlis.tea',
  colours: { ground: '#F6EBDD', ink: '#3A2417', accent: '#B4572B',
    accentInk: '#FFF6EA' } };
const copy = { headline: 'Afternoon tea, the slow way', kicker: 'Al Barsha',
  stat: 'AED 49', body: 'Brass pots, fresh mint and dates.',
  cta: 'Book a table' };
const b = await launch();
const cells = [];
for (const f of FAMILIES) {
  const file = path.join(tmp, `${f.id}.png`);
  const r = await renderSlide({ role: 'post', shape: '4:5', lang: 'en',
    brand, family: f.id, proof: true, copy, photo, index: 1, total: 1 },
  file, b);
  if (r.overflow.length) throw new Error(`${f.id}: ${r.overflow}`);
  cells.push(`<figure><img src="data:image/png;base64,${fs
    .readFileSync(file).toString('base64')}"><figcaption>${f.id}`
    + '</figcaption></figure>');
}
const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
await page.setContent('<style>body{margin:0;display:grid;gap:8px;'
  + 'grid-template-columns:repeat(4,1fr);font:16px sans-serif}'
  + 'figure{margin:0}img{width:100%;display:block}</style>'
  + cells.join(''));
await page.screenshot({ path: out, type: 'jpeg', quality: 80,
  fullPage: true });
await b.close();
fs.rmSync(tmp, { recursive: true, force: true });
process.stdout.write(`${FAMILIES.length} families -> ${out}\n`);
