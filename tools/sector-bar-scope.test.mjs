// The sector guides are website guidance: the pool's map gives them to
// the website service only, so no other service's call carries one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadMap, plan } from './lib/pool-map.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = 'skills/taste/library/sector-bars';

test('every sector guide goes to the website service only', () => {
  const { entries } = plan(ROOT, loadMap(ROOT));
  const mine = entries.filter((e) => e.source.startsWith(`${DIR}/`));
  const filed = fs.readdirSync(path.join(ROOT, DIR));
  assert.deepEqual(new Set(mine.map((e) => e.source)),
    new Set(filed.map((f) => `${DIR}/${f}`)));
  for (const e of mine) {
    assert.deepEqual(e.services, ['website'], e.source);
  }
});
