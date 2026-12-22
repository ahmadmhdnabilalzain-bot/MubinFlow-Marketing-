// The home page to look at while one gate is in question: the real build
// (buildSite) on the site documents' sample copy, stand-in seats, the
// page checks switched off. Nothing here is filed or publishable; the
// gated proof is proof.mjs.
// usage: node lab/w-site-build/home-lab.mjs <work folder>
import fs from 'node:fs';
import path from 'node:path';
import { buildSite } from '../../tools/lib/site-build/maker.mjs';
import { copyAssets, siteFiles } from '../../tools/lib/site-build/step.mjs';
import { shoot } from '../../tools/lib/site-build/look.mjs';
import { workCache } from '../../tools/lib/site-build/work-cache.mjs';
import { standInOrder } from '../../tools/lib/site-build-standin.mjs';

const dir = path.resolve(process.argv[2]);
fs.rmSync(dir, { recursive: true, force: true });
const out = path.join(dir, 'build');
fs.mkdirSync(out, { recursive: true });
const { order, deps } = standInOrder(dir, undefined,
  { samples: path.resolve('lab/w-site-docs/samples') });
const concept = JSON.parse(fs.readFileSync(path.join(dir,
  'docs/website-concept.json'), 'utf8')).body.landingConcepts[0];
// no design seat: every page takes the plain design
const ask = async () => ({ text: '{}', costUsd: 0 });
const r = await buildSite({ order, concept, out,
  files: await copyAssets(out, siteFiles(order, concept, deps)),
  cache: workCache(path.join(dir, 'site-work')), ask,
  brand: order.brand.name, check: () => [], textCheck: () => [], look: shoot });
console.log(JSON.stringify({ ok: r.ok, faults: r.faults?.slice(0, 10) }));
