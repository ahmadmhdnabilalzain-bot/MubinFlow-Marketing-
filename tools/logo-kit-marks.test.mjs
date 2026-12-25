// The kept list of kit-ready marks against the kit's own gates, in
// parts so that no one case runs for long. Together the parts and the
// last case are the whole comparison.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, test } from 'node:test';
import { computePart, partIds } from './logo-kit-marks.mjs';

const PARTS = 8;
const kept = JSON.parse(fs.readFileSync(new URL(
  './lib/logo-kit-marks.json', import.meta.url), 'utf8'));
const ids = Array.from({ length: PARTS }, (_, k) => partIds(k, PARTS));

describe('the list of kit-ready marks is what the kit gates say',
  { concurrency: 2 }, () => {
    for (const [k, mine] of ids.entries()) {
      test(`part ${k + 1} of ${PARTS}`, { timeout: 600_000 }, async () => {
        const want = Object.fromEntries(mine.filter((id) => kept[id])
          .map((id) => [id, kept[id]]));
        assert.deepEqual(await computePart(k, PARTS), want);
      });
    }
    test('it lists no mark the library does not hold', () => {
      const all = new Set(ids.flat());
      assert.deepEqual(Object.keys(kept).filter((id) => !all.has(id)), []);
    });
  });
