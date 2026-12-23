#!/usr/bin/env node
// LEDGER 4ns, 4nu, 4nv: runs the visual evidence gate on the real
// repository.
import fs from 'node:fs';
import { checkVisual, requiredRefs, unflaggedLooks }
  from './lib/visual-evidence.mjs';
import { floorSites } from './lib/floor-sites.mjs';
import { offDisk } from './lib/references.mjs';
import { readRefused } from './lib/refused.mjs';
import { pathToFileURL } from 'node:url';

const load = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
/** References named by the direction papers (HorizonX, 4nl). */
const NAMED = ['horizonx'];

export const loadAll = () => ({
  ev: load('org/visual-evidence.json'),
  rivals: {
    brand: load('org/brand-rivals.json'),
    social: load('org/social-rivals.json'),
    seo: load('org/seo-rivals.json'),
    category: load('org/category-rivals.json'),
  },
  floor: floorSites().map((s) => s.id),
  named: NAMED,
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

const HELD = new Set([...hashedPictures(),
  ...readRefused().map((r) => r.path)]);
/** The entry of a reference, by id. */
export const entryOf = (a, id) => a.ev.entries.find((e) => e.id === id);

export const required = (a) => requiredRefs(a.rivals, a.floor, a.named);

export function run(a = loadAll(), now = Date.now(),
  exists = (p) => fs.existsSync(p) || HELD.has(p)) {
  return [...checkVisual(a.ev, required(a), a.matrices, now, exists),
    ...unflaggedLooks(a.matrices)];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const a = loadAll();
  const problems = run(a);
  const refs = a.ev.entries;
  const seen = refs.filter((r) => !r.notSeen).length;
  console.log(`visual evidence: ${refs.length} references, ${seen} `
    + `seen, ${refs.length - seen} notSeen`);
  for (const p of problems) console.error(`  ${p}`);
  if (problems.length) process.exit(1);
  console.log('visual evidence: ok');
  const lists = [...new Set(offDisk('.').map((o) => o.list))];
  if (lists.length) console.log('visual evidence: held pictures are off '
    + `disk; to study them run: node tools/references.mjs pull ${
      lists.join(' ')}`);
}
