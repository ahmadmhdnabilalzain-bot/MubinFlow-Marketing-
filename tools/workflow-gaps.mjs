#!/usr/bin/env node
// Usage: node tools/workflow-gaps.mjs [--write] [--check] [--gate]
// Checks org/workflow-gaps.json against the repository, prints the
// counts per journey, and with --write redraws docs/plan/workflow-gaps.md.
// --check fails when the index is stale. --gate fails while any row is
// open (a report until the lead turns it on). LEDGER 4sy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  counts, DATA, INDEX, problems, render,
} from './lib/workflow-gaps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const args = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(path.join(root, DATA), 'utf8'));
const bad = problems(root, data);
for (const p of bad) console.log(`FAIL ${p}`);
const { per, all } = counts(data);
for (const j of data.journeys) {
  const c = per.get(j.id);
  console.log(`${j.id.padEnd(18)} open ${String(c.open).padStart(3)}`
    + `  proven ${String(c.proven).padStart(3)}`);
}
console.log(`${'all'.padEnd(18)} open ${String(all.open).padStart(3)}`
  + `  proven ${String(all.proven).padStart(3)}`);
const index = path.join(root, INDEX);
const want = render(data);
if (args.includes('--write')) fs.writeFileSync(index, want);
const stale = !fs.existsSync(index) || fs.readFileSync(index, 'utf8') !== want;
if (stale && !args.includes('--write')) {
  console.log(`${INDEX} is stale: run node tools/workflow-gaps.mjs --write`);
}
const fail = bad.length > 0 || (args.includes('--check') && stale)
  || (args.includes('--gate') && all.open > 0);
process.exit(fail ? 1 : 0);
