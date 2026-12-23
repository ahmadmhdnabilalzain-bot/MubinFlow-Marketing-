#!/usr/bin/env node
// How many sheets of a folder this session has truly looked at, and
// which it must open again, at most eight in one go (LEDGER 5aj).
//   node tools/sheets-seen.mjs <folder of sheets> [more folders]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addOpened, MOST, pictures, records, seen }
  from './lib/visit/seen.mjs';

const dirs = process.argv.slice(2).map((d) => path.resolve(d));
if (!dirs.length) {
  console.error('usage: node tools/sheets-seen.mjs <folder of sheets>');
  process.exit(2);
}
const home = path.join(os.homedir(), '.claude/projects');
const opened = new Map();
for (const f of records(home)) addOpened(fs.readFileSync(f, 'utf8'), opened);
let left = 0;
for (const dir of dirs) {
  const r = seen(pictures(dir), opened);
  left += r.again.length;
  console.log(`${dir}: ${r.seen} of ${r.made} sheets seen`);
  if (r.again.length) {
    console.log(`  open, at most ${MOST} at once: `
      + r.again.map((s) => path.basename(s)).join(' '));
  }
}
process.exitCode = left ? 1 : 0;
