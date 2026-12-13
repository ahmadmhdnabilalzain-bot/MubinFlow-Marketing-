import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanString } from './joining-scan.mjs';

test('finds tatweel and ZWNJ with character positions', () => {
  const r = scanString('محمـد');
  assert.deepEqual(r.found, [{ at: 3, cp: 'U+0640', name: 'TATWEEL' }]);
  const z = scanString('ab‌c‍');
  assert.deepEqual(z.found.map((f) => [f.cp, f.at]),
    [['U+200C', 2], ['U+200D', 4]]);
});

test('clean string and astral characters count by code point', () => {
  assert.equal(scanString('سارة').found.length, 0);
  const r = scanString('😀‏');
  assert.equal(r.found[0].at, 1);
  assert.equal(r.length, 2);
});
