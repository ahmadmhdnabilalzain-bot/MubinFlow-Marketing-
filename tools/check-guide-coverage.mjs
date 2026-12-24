#!/usr/bin/env node
// `npm run guides`: each allowed model's maker guide is read and covered
// (LEDGER 5aw). `--live` also reads the maker's index again and names
// pages nobody recorded (needs the network; not part of the check).
import { execFileSync } from 'node:child_process';
import { allowedModels, faults, full, loadPending, loadRecords }
  from './lib/guide-coverage.mjs';

const records = loadRecords();
const pending = loadPending();
const out = faults({ models: allowedModels(), pending, records });

if (process.argv.includes('--live')) {
  for (const rec of records) {
    const page = execFileSync('node', ['tools/web.mjs', 'read',
      full(rec.index, rec.bases)], { encoding: 'utf8' });
    const listed = new Set(rec.listed.map((u) => full(u, rec.bases)));
    const re = new RegExp(rec.match, 'i');
    for (const line of page.split('\n')) {
      const url = /\((https:[^)]+\.md)\)/.exec(line)?.[1];
      if (url && re.test(line) && !listed.has(url)) {
        out.push(`${rec.model}: in the live index, not listed: ${url}`);
      }
    }
  }
}

if (out.length) {
  console.error(out.join('\n'));
  process.exit(1);
}
console.log(`guide coverage ok: ${records.length} model(s), `
  + `${Object.keys(pending).length} pending (not read yet)`);
