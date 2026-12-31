#!/usr/bin/env node
// usage: node tools/proof-wall.mjs <proof.json> ; exit 1 on any problem.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkProofWall } from './lib/proof-wall.mjs';

export function main(argv) {
  if (!argv[0]) {
    console.error('usage: node tools/proof-wall.mjs <proof.json>');
    return 2;
  }
  const rows = JSON.parse(fs.readFileSync(argv[0], 'utf8'));
  const p = checkProofWall(rows, Date.now());
  console.log(p.length ? p.join('\n') : `proof wall: pass (${rows.length})`);
  return p.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
