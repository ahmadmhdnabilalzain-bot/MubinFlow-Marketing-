#!/usr/bin/env node
// LEDGER 4nj: checks the filed search rivals, matrix and measured
// table. A table older than 30 days is a warning to measure again;
// anything else wrong fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seoRivalsReport } from './lib/seo-rivals.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const load = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

const { problems, warnings } = seoRivalsReport({
  rivals: load('org/seo-rivals.json'), matrix: load('org/seo-matrix.json'),
  measured: load('lab/w-seo-beat/measured.json'), now: Date.now(),
  root: ROOT });
for (const w of warnings) console.log(`warning: ${w}: measure it again`);
for (const p of problems) console.log(p);
console.log(`seo rivals: ${problems.length ? 'FAIL' : 'PASS'}`);
process.exit(problems.length ? 1 : 0);
