import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { computeAll } from './logo-kit-marks.mjs';

test('the list of kit-ready marks is what the kit gates say',
  { timeout: 600_000 }, async () => {
    const file = new URL('./lib/logo-kit-marks.json', import.meta.url);
    const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(kept, await computeAll());
  });
