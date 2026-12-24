#!/usr/bin/env node
// Exit 1 when docs/ledger/rules-in-force.md is not what LEDGER.md and
// its side files give now. Writes nothing; the line audit asks it.
import fs from 'node:fs';
import { digestFiles } from './lib/ledger-digest.mjs';

const stale = digestFiles(process.cwd()).filter(({ file, text }) =>
  !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text);
for (const { file } of stale) console.error(`stale: ${file}`);
process.exitCode = stale.length ? 1 : 0;
