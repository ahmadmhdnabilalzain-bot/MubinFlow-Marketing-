// The camera, cut and light marks code reads off a film plan (the CAM
// ids name each place a plan keeps or breaks one). No page is read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { craftOf } from './lib/craft-lines.mjs';

test('a film plan is marked where it keeps and where it breaks', () => {
  const bad = craftOf({ shots: [{ scene: 'A cup', seconds: 3 },
    { scene: 'Medium, push-in then pan left', seconds: 3 },
    { scene: 'Medium, locked frame', seconds: 3 },
    { scene: 'Medium, locked frame', seconds: 3 }] });
  assert.match(bad.notes.join(' | '), /shot 1 names no shot size/);
  assert.match(bad.notes.join(' | '), /2 moves .CAM-MV-2/);
  assert.match(bad.notes.join(' | '), /three shots of one size/);
  assert.ok(bad.lines.includes('CAM-CR-1'));
});
