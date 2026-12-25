#!/usr/bin/env node
// Fetches the recordings of a sector's studied sites from our private
// store and cuts them into comparison sheets, outside the repository:
//   node tools/bar-sheets.mjs <row id> [out folder]
// The folder (or MF_BAR_FRAMES) is what `bar-compare` reads. It starts
// the store's machine, which costs money while it runs.
import 'tsx';
import { barData, barRoot } from './lib/sector-bar.mjs';
import { studiesOf } from './lib/sector-bar-studies.mjs';
import { fetchSheets } from './lib/sector-bar-sheets.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [row, out = process.env.MF_BAR_FRAMES] = process.argv.slice(2);
const found = barData().sectors.find((s) => s.id === row);
if (!found?.guide || !out) {
  console.error('usage: node tools/bar-sheets.mjs <row id> <out folder>; '
    + 'the row needs a filed guide');
  process.exit(1);
}
const guide = fs.readFileSync(path.join(barRoot(), found.guide), 'utf8');
const { studies } = studiesOf(barRoot(), guide);
for (const s of studies.filter((x) => x.store)) {
  const got = await fetchSheets(row, s, out);
  console.log(`${s.id}: ${got.kinds.join(', ') || 'no recording'}`);
}
