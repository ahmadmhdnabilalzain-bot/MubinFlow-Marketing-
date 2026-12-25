#!/usr/bin/env node
// Writes the rubric-by-deliverable page. `--check` writes nothing and
// exits 1 when the file differs.
import fs from 'node:fs';
import { build, OUT } from './lib/deliverable-rubrics.mjs';

const text = build('.');
const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
if (process.argv.includes('--check')) {
  if (have !== text) {
    console.error(`stale: ${OUT}; run npm run gen`);
    process.exit(1);
  }
} else if (have !== text) fs.writeFileSync(OUT, text);
console.log(have === text ? 'rubric page is up to date'
  : 'rubric page written');
