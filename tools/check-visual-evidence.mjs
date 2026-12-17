#!/usr/bin/env node
// LEDGER 4ns, 4nu, 4nv: runs the visual evidence gate on the real
// repository.
import fs from 'node:fs';
import { checkVisual, requiredRefs, unflaggedLooks }
  from './lib/visual-evidence.mjs';
import { floorSites } from './lib/floor-sites.mjs';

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

export const required = (a) => requiredRefs(a.rivals, a.floor, a.named);

export function run(a = loadAll(), now = Date.now(),
  exists = (p) => fs.existsSync(p)) {
  return [...checkVisual(a.ev, required(a), a.matrices, now, exists),
    ...unflaggedLooks(a.matrices)];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = loadAll();
  const problems = run(a);
  const refs = Object.values(a.ev.references);
  const seen = refs.filter((r) => r.notSeen === undefined).length;
  console.log(`visual evidence: ${refs.length} references, ${seen} `
    + `seen, ${refs.length - seen} notSeen`);
  for (const p of problems) console.error(`  ${p}`);
  if (problems.length) process.exit(1);
  console.log('visual evidence: ok');
}
