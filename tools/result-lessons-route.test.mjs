// LEDGER 4wl: results feed the lessons loop, and reach a pack only
// through the lead and `pool.mjs ingest`. No code on the results path
// may write into skills/ or run the ingest itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ON_THE_PATH = [
  'tools/lib/result-trait-export.mjs',
  'tools/lib/result-posts.mjs',
  'tools/lessons-export.mjs',
  'packages/marketing/src/marketing/services/result-lessons.ts',
  'packages/worker-service/src/result-lessons-job.ts',
];
const WRITE = /\b(writeFile|appendFile|copyFile|rename|cp)(Sync)?\s*\(/;
const INGEST = /pool-ingest|pool\.mjs['"`]?,?\s*['"`]?ingest['"`]/;

/** Why a results-path source could put a line into a pack; [] when not. */
export function routeFaults(name, text) {
  const out = [];
  const src = text.split('\n')
    .filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join('\n');
  if (INGEST.test(src)) out.push(`${name}: runs the pool ingest`);
  for (const line of src.split('\n')) {
    if (WRITE.test(line) && /skills/.test(line)) {
      out.push(`${name}: writes into skills/`);
    }
  }
  return out;
}

test('4wl: no code on the results path writes a pack or ingests', () => {
  const found = ON_THE_PATH.flatMap((f) =>
    routeFaults(f, fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(found, []);
});

test('4wl planted: a direct pack write or an ingest is found', () => {
  assert.equal(routeFaults('x', 'fs.writeFileSync(`skills/a/x.md`, r)')
    .length, 1);
  assert.equal(routeFaults('x', "run(['tools/pool.mjs', 'ingest'])")
    .length, 1);
});
