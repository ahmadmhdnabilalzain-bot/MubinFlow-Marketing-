// The camera and cut faults code reads off a film plan. No page is read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { craftOf } from './lib/craft-lines.mjs';

test('a film plan is marked where it breaks a rule', () => {
  const bad = craftOf({ shots: [{ scene: 'A cup', seconds: 3 },
    { scene: 'Medium, push-in then pan left', seconds: 3 },
    { scene: 'Medium, locked frame', seconds: 3 },
    { scene: 'Medium, locked frame', seconds: 3 }] });
  assert.match(bad.notes.join(' | '), /shot 1 names no shot size/);
  assert.match(bad.notes.join(' | '), /holds 2 camera moves/);
  assert.match(bad.notes.join(' | '), /three shots of one size/);
});
