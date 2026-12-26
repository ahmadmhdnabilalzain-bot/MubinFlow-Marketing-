#!/usr/bin/env node
// A social order from start to delivery on stand-ins: the real job, seams,
// design templates and film path over the order of a folder; only the paid
// ports are faked. Nothing is spent or published.
//   node --import tsx tools/social-order-rehearsal.mjs --order <folder>
// `--file` writes the run to docs/verification/.
import 'tsx';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { folderArg } from './lib/social-order-folder.mjs';
import { rehearse } from './lib/social-rehearsal.mjs';

const root = path.resolve(import.meta.dirname, '..');
const OUT = 'docs/verification/social-order-rehearsal.txt';
const lines = [];
const say = (s) => { lines.push(s); console.log(s); };
const named = process.argv.indexOf('--order');
let from;
try {
  from = folderArg(named < 0 ? undefined : process.argv[named + 1],
    'social-order-rehearsal');
} catch (e) { console.error(e.message); process.exit(2); }
const ok = await rehearse(say, from);
if (process.argv.includes('--file')) {
  fs.writeFileSync(path.join(root, OUT), `${lines.join('\n')}\n`);
}
process.exit(ok ? 0 : 1);
