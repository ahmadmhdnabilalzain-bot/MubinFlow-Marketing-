#!/usr/bin/env node
// usage: node tools/check-seo-geo-all.mjs [--json]
// Runs the SEO and GEO gates (LEDGER 4tc) over every built site: each
// jobs/<job>/build folder and the mubinflow.ae build (site-v2). A site
// may fail only the gates its open-gaps file names (a job's beside its
// build folder), each with its reason: a gate not named there fails the
// check, and so does a named gate that now passes (remove it).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSeoGeoDir } from './lib/seo-geo-gates.mjs';
import { SITE_V2, stageSiteV2 } from './lib/seo-geo-stage.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GAPS_FILE = path.join(SITE_V2, 'seo-geo-open-gaps.json');
export const OWN = { origin: 'https://mubinflow.ae', config: {
  appPrefixes: ['/marketing/'], brand: [
  'MubinFlow', 'QuotesDone', 'Technologies', 'Insurance', 'Brokers',
  'Marketing', 'Projects', 'Management', 'Legal', 'F&B', 'Event',
  'Facilities', 'Factories'] } };

export function jobBuilds(jobsDir = path.join(root, 'jobs')) {
  if (!fs.existsSync(jobsDir)) return [];
  return fs.readdirSync(jobsDir).map((j) => path.join(jobsDir, j, 'build'))
    .filter((d) => fs.existsSync(d) && fs.statSync(d).isDirectory());
}

/** The named gaps: gate id -> reason (a string or a list of lines). */
export function readGaps(file = GAPS_FILE) {
  if (!fs.existsSync(file)) return {};
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Object.fromEntries(Object.entries(raw).map(([k, v]) =>
    [k, [].concat(v).join(' ')]));
}

/** Compares failing gate ids with the named open gaps. */
export function ratchet(report, gaps) {
  const failing = new Set(report.problems.map((p) => p.gate));
  const named = new Set(Object.keys(gaps));
  return { open: [...failing].filter((g) => named.has(g)),
    fresh: [...failing].filter((g) => !named.has(g)),
    stale: [...named].filter((g) => !failing.has(g)) };
}

/** The lines of one built site against its named gaps; `bad` counts
 * the gates that fail unnamed and the names that are stale. */
export function judged(name, report, gaps) {
  const k = ratchet(report, gaps);
  const out = [`${name}: ${report.problems.length} problems in `
    + `${k.open.length + k.fresh.length} gates; ${k.open.length} named `
    + 'open gaps'];
  for (const g of k.open) out.push(`  OPEN GAP ${g}: ${gaps[g]}`);
  for (const p of report.problems.filter((x) => k.fresh.includes(x.gate))) {
    out.push(`  FAIL [${p.items} ${p.gate}] ${p.where}: ${p.message}`);
  }
  for (const g of k.stale) out.push(`  STALE ${g}: now passes, remove it `
    + 'from seo-geo-open-gaps.json');
  return { out, bad: k.fresh.length + k.stale.length };
}

export async function main(argv = []) {
  const out = [];
  let bad = 0;
  const add = (r) => { out.push(...r.out); bad += r.bad; };
  for (const dir of jobBuilds()) {
    add(judged(`job build ${path.relative(root, dir)}`, checkSeoGeoDir(dir),
      readGaps(path.join(dir, '..', 'seo-geo-open-gaps.json'))));
  }
  const stage = await stageSiteV2();
  try {
    add(judged('mubinflow.ae build', checkSeoGeoDir(stage, OWN),
      readGaps()));
  } finally { fs.rmSync(stage, { recursive: true, force: true }); }
  out.push('GAP item 9: no lab run inside npm run check (it needs Lighthouse '
    + 'and Chrome): run tools/site-vitals.mjs, then check-seo-geo.mjs '
    + '--lighthouse');
  console.log(argv.includes('--json') ? JSON.stringify({ bad, out }, null, 2)
    : out.join('\n'));
  console.log(bad ? 'seo-geo: not done' : 'seo-geo: no new failure');
  return bad ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; });
}
