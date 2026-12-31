// LEDGER 4oa for the cursor-library unit: a catalogue row is ours only
// with a winning verdict of its family's pair, named in the row; the
// pair list covers every cursor; the rows are settled from the verdict
// file; the beat tool's helpers hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verdictCounts } from './lib/verdict-void.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const pairs = read('org/cursor-pairs.json');
const verdicts = read('org/cursor-verdicts.json');
const cat = read('packages/cursor-library/catalogue.json');
const rows = ['d', 'd2', 'd3'].flatMap((p) => read(
  `org/horizonx-catalogue/${p}.json`)).filter((r) => r.family === 'cursor'
  && r.url.length);

test('every library cursor has a family pair that is judged', () => {
  const ids = cat.items.map((i) => i.id);
  assert.equal(ids.length, 41);
  const judged = new Set(pairs.pairs.map((p) => p.cursor));
  for (const id of ids) {
    const rep = pairs.families[id];
    assert.ok(rep, `${id} has no family pair`);
    assert.ok(judged.has(rep), `${id}: pair ${rep} is not in pairs`);
  }
  assert.deepEqual(Object.keys(pairs.families).sort(), [...ids].sort());
});











