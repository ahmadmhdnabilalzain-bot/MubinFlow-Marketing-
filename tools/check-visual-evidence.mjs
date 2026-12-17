#!/usr/bin/env node
// LEDGER 4ns: runs the visual evidence gate on the real repository.
import fs from 'node:fs';
import { checkVisual, unflaggedLooks } from './lib/visual-evidence.mjs';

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

export function run(a = loadAll(), now = Date.now(),
  exists = (p) => fs.existsSync(p)) {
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
  console.log('visual evidence: ok');
}
