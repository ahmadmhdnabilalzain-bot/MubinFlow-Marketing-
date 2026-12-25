#!/usr/bin/env node
// Fetches the recordings of a sector's studied sites from our private
// store and cuts them into comparison sheets, outside the repository:
//   node tools/bar-sheets.mjs <row id> [out folder]
// The folder (or MF_BAR_FRAMES) is what `bar-compare` reads. It starts
// the store's machine, which costs money while it runs.
import 'tsx';
import { barFor } from './lib/sector-bar.mjs';
import { fetchSheets } from './lib/sector-bar-sheets.mjs';

const [row, out = process.env.MF_BAR_FRAMES] = process.argv.slice(2);
const bar = barFor({ sector: row ?? '' });
if (bar.row?.id !== row || !bar.studies.length || !out) {
  console.error('usage: node tools/bar-sheets.mjs <row id> <out folder>; '
    + 'the row needs reference recordings');
  process.exit(1);
}
for (const s of bar.studies) {
  const got = await fetchSheets(row, s, out);
  console.log(`${s.store}: ${got.kinds.join(', ') || 'no recording'}`);
}
