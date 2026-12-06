#!/usr/bin/env node
// Writes the studio catalogue into skills/motion-design from the
// components' own metadata (packages/studio/src/catalogue.ts).
// `--check` writes nothing and exits 1 when a file on disk differs.
// Run with the tsx loader: node --import tsx tools/gen-studio.mjs
import fs from 'node:fs';
import path from 'node:path';
import { buildCatalogue } from '../packages/studio/src/catalogue.ts';

const DIR = 'skills/motion-design';
const check = process.argv.includes('--check');
const files = buildCatalogue();

const stale = [];
for (const [name, text] of Object.entries(files)) {
  const file = path.join(DIR, name);
  const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (have === text) continue;
  stale.push(file);
  if (!check) fs.writeFileSync(file, text);
}
// A family file that no component writes any more is stale too.
for (const f of fs.readdirSync(DIR)) {
  if (!/^studio-catalogue/.test(f) || files[f]) continue;
  stale.push(path.join(DIR, f));
  if (!check) fs.rmSync(path.join(DIR, f));
}

if (check && stale.length) {
  console.error(`studio catalogue is stale: ${stale.join(', ')}\n`
    + 'run: npm run gen');
  process.exit(1);
}
console.log(stale.length ? `wrote ${stale.length} file(s)` : 'up to date');
