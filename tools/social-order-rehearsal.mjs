#!/usr/bin/env node
// Our own social order from start to delivery on stand-ins: the real
// job, seams, design templates and film path over a copy of the opened
// order; only the paid ports are faked. Nothing is spent or published.
//   node --import tsx tools/social-order-rehearsal.mjs [--file]
// `--file` writes the run to docs/verification/.
import 'tsx';
import './lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { rehearse } from './lib/social-rehearsal.mjs';

const root = path.resolve(import.meta.dirname, '..');
const OUT = 'docs/verification/social-order-1-rehearsal.txt';
const lines = [];
const say = (s) => { lines.push(s); console.log(s); };
const ok = await rehearse(say);
if (process.argv.includes('--file')) {
  fs.writeFileSync(path.join(root, OUT), `${lines.join('\n')}\n`);
}
process.exit(ok ? 0 : 1);
