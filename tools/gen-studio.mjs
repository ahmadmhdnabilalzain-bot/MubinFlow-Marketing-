#!/usr/bin/env node
// Writes the generated skill skills/studio-catalogue from the families
// of packages/studio (src/catalogue.ts): a SKILL.md and one file per
// family. `--check` writes nothing and exits 1 when a file on disk
// differs, is missing or is stray.
// Run with the tsx loader: node --import tsx tools/gen-studio.mjs
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { buildCatalogue } from '../packages/studio/src/catalogue.ts';
import { segmentText } from './lib/studio-pool-summary.mjs';

// MF_STUDIO_DIR lets a test write to a temporary folder, never the repo
const DIR = process.env.MF_STUDIO_DIR ?? 'skills/studio-catalogue';
const check = process.argv.includes('--check');
const files = buildCatalogue();
// the reel and story list the social pools carry (R4)
files['reel-summary.md'] = await segmentText();
files['SKILL.md'] += '\n### Reel summary\n\n- [reel-summary](reel-summary.md): '
  + 'reel and story pieces of the pools.\n';

const stale = [];
if (!check) fs.mkdirSync(DIR, { recursive: true });
for (const [name, text] of Object.entries(files)) {
  const file = path.join(DIR, name);
  const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (have === text) continue;
  stale.push(file);
  if (!check) fs.writeFileSync(file, text);
}
// A file that no family writes any more is stale too.
const have = fs.existsSync(DIR) ? fs.readdirSync(DIR) : [];
for (const f of have) {
  if (files[f]) continue;
  stale.push(path.join(DIR, f));
  if (!check) fs.rmSync(path.join(DIR, f), { recursive: true });
}

if (check && stale.length) {
  console.error(`studio catalogue is stale: ${stale.join(', ')}\n`
    + 'run: npm run gen');
  process.exit(1);
}
console.log(stale.length ? `wrote ${stale.length} file(s)` : 'up to date');
