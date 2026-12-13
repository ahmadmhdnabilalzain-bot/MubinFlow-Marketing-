import test from 'node:test';
import assert from 'node:assert/strict';
import { check, wordCount } from './radio-check.mjs';

const SPOT = `SFX: spray hiss, 1 second.
ANNOUNCER: Foam Wash Dubai. Clean car in ten minutes.
ANNOUNCER: Search Foam Wash. Foam Wash.`;

test('cues and labels are not counted as spoken words', () => {
  assert.equal(wordCount(SPOT), 13);
});

test('route said in the body and again in the tag passes', () => {
  const r = check({ script: SPOT, route: 'Foam Wash', length: 15 });
  assert.equal(r.route, 3);
  assert.equal(r.saidTwice, true);
  assert.equal(r.overMax, false);
});

test('over the :15 ceiling and a second route are flagged', () => {
  const long = 'ANNOUNCER: ' + Array(40).fill('word').join(' ') +
    '. Call 800 4567 or visit www.foam.ae. Search Foam Wash.';
  const r = check({ script: long, route: 'Foam Wash', length: 15 });
  assert.equal(r.overMax, true);
  assert.equal(r.saidTwice, false);
  assert.ok(r.otherRoutes.length >= 2);
});
