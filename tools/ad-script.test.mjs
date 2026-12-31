// W-AD-SCRIPTS: the ad and video script check. Three good scripts pass;
// a planted bad script fails on each rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAD, BAD_SHAPES, GOOD, ONCE_REFUSED } from
  './lib/ad-script-fixtures.mjs';





test('every rule of the check has a planted script', () => {
  const all = ['beat-order', 'explainer-length', 'words-per-second',
    'scene-idea', 'launch-sequence', 'reveal-beat', 'off-beat',
    'launch-cta', 'calendar-order', 'cutdown', 'missing-field', 'no-proof',
    'many-asks', 'no-picture', 'bad-picture-source',
    'onscreen-length'];
  assert.deepEqual(all.filter((r) => ![...BAD, ...BAD_SHAPES]
    .some(([x]) => x === r)), []);
});





