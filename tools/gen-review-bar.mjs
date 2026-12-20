#!/usr/bin/env node
// Writes skills/creative-director/checklists/review-bar.md. `--check`
// writes nothing and exits 1 when the file differs.
import fs from 'node:fs';
import { build, OUT } from './lib/review-bar.mjs';

const text = build('.');
const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
if (process.argv.includes('--check')) {
  if (have !== text) {
    console.error(`stale: ${OUT}; run npm run gen`);
    process.exit(1);
  }
} else if (have !== text) fs.writeFileSync(OUT, text);
console.log(have === text ? 'review-bar is up to date' : 'review-bar written');
