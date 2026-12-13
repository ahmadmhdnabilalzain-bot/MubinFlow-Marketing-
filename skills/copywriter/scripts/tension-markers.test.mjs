import test from 'node:test';
import assert from 'node:assert/strict';
import { countMarkers } from './tension-markers.mjs';

test('counts markers and the statements that carry one', () => {
  const r = countMarkers([
    'I love it but the delivery is always late',
    'I wish I had known the roast date',
    'Great beans',
  ]);
  assert.equal(r.statements, 3);
  assert.equal(r.marked, 2);
  assert.deepEqual(r.top.map(([m]) => m).sort(), ['always', 'but', 'wish']);
  assert.equal(r.enough, false);
});

test('edge: blank lines and punctuation do not count or hide markers', () => {
  const r = countMarkers(
    ['', '  ', 'Not sure, honestly... what if it breaks?']);
  assert.equal(r.statements, 1);
  assert.equal(r.marked, 1);
  assert.equal(r.top.length, 2);
});

test('edge: a word inside another word is not a marker', () => {
  const r = countMarkers(['butter and always-on lights']);
  assert.equal(r.marked, 1);
  assert.equal(r.top[0][0], 'always');
});
