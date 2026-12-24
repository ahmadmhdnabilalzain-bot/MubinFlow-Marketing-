// Review of the film code: a shot that starts from the last one's frame
// leaves no room to cut later, or up to a second of motion plays twice.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planCuts } from './lib/social-genfilm-assemble.mjs';

const cut = (start) => planCuts({ shots: [
  { id: 's1', seconds: 4, handle: 1 },
  { id: 's2', seconds: 4, handle: 1, start }],
  beats: [4.5] })[0];

test('a cut before a chained shot never moves later', () => {
  assert.equal(cut('last-frame').to, 4);
});
test('a cut before any other shot may use the handle', () => {
  assert.equal(cut('speaker').to, 4.5);
});
