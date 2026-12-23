#!/usr/bin/env node
// Whether a study of a reference site may be marked `studied`
// (LEDGER 5aj). With a file: what is still open in that study. Without:
// every mark in org/sector-bar.json is held against its study.
//   node tools/site-study-pass.mjs [skills/taste/library/websites/x.md]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { faults, wrongMarks } from './lib/visit/pass.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2];
const found = file
  ? [{ name: file, why: faults({}, fs.readFileSync(file, 'utf8')) }]
  : wrongMarks(JSON.parse(fs.readFileSync(
    path.join(root, 'org/sector-bar.json'), 'utf8')), root);
const bad = found.filter((f) => f.why.length);
for (const f of bad) console.log(`${f.name}\n  ${f.why.join('\n  ')}`);
if (!bad.length) console.log('nothing is open');
process.exitCode = bad.length ? 1 : 0;
