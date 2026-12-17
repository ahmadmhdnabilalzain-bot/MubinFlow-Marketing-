#!/usr/bin/env node
// LEDGER 4ns: runs the visual evidence gate on the real repository.
import fs from 'node:fs';
import { checkVisual, unflaggedLooks } from './lib/visual-evidence.mjs';
import { offDisk } from './lib/references.mjs';

const load = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
/** Reference ids named by the direction papers (HorizonX, 4nl). */
const refIds = () => (fs.readFileSync(
  'docs/direction/horizonx-blueprint.md', 'utf8').includes('horizonx.so')
  ? ['horizonx'] : []);

export const loadAll = () => ({
  refs: refIds(),
  ev: load('org/visual-evidence.json'),
  rivals: {
    brand: load('org/brand-rivals.json'),
    social: load('org/social-rivals.json'),
    seo: load('org/seo-rivals.json'),
    category: load('org/category-rivals.json'),
  },
  matrices: {
    brandM: load('org/brand-matrix.json'),
    socialM: load('org/social-matrix.json'),
    seoM: load('org/seo-matrix.json'),
  },
});

/** Rival pictures are never committed (4mg): a picture counts as held
 * when it is on disk or listed with its sha256 in a lab manifest. */
export function hashedPictures(root = 'lab') {
  const held = new Set();
  for (const d of fs.readdirSync(root)) {
    const dir = `${root}/${d}`;
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.sha256')) continue;
      for (const l of fs.readFileSync(`${dir}/${f}`, 'utf8').split('\n')) {
        const m = /^[0-9a-f]{64}\s+(\S+)$/.exec(l.trim());
        if (m) held.add(m[1]);
      }
    }
  }
  return held;
}

const HELD = hashedPictures();

export function run(a = loadAll(), now = Date.now(),
  exists = (p) => fs.existsSync(p) || HELD.has(p)) {
  return [...checkVisual(a.ev, a.rivals, a.matrices, now, exists,
    a.refs),
    ...unflaggedLooks(a.matrices)];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = loadAll();
  const problems = run(a);
  const seen = a.ev.entries.filter((e) => !e.notSeen).length;
  console.log(`visual evidence: ${a.ev.entries.length} rivals, ${seen} `
    + `seen, ${a.ev.entries.length - seen} notSeen`);
  for (const p of problems) console.error(`  ${p}`);
  if (problems.length) process.exit(1);
  const lists = [...new Set(offDisk('.').map((o) => o.list))];
  if (lists.length) console.log('visual evidence: held pictures are off '
    + `disk; to study them run: node tools/references.mjs pull ${
      lists.join(' ')}`);
}
