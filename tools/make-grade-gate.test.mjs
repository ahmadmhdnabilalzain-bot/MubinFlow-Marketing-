// 4ji: a website build made now records its grade and review loop. The
// rule sits at the make gate, so builds signed before it still replay.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeFaults } from './lib/make-facts.mjs';
import { gateFaults } from './lib/gate-rules.mjs';

const full = { grade: { level: 'weekend' }, reviewLoop: 'not owed' };

test('4ji: a build with neither is refused, each named', () => {
  const got = gradeFaults('website-build', {});
  assert.equal(got.length, 2);
  assert.match(got[0], /## Grade/);
  assert.match(got[1], /## Review loop/);
});

test('4ji: a build with both passes; other documents are left', () => {
  assert.deepEqual(gradeFaults('website-build', full), []);
  assert.deepEqual(gradeFaults('website-motion', {}), []);
});

test('4ji: the make gate of a website build runs the rule', () => {
  const ctx = { m: { marketingUploadFaults: () => [] }, body: {},
    order: {}, artifact: 'website-build' };
  const got = gateFaults('website-build', ctx).join('\n');
  assert.match(got, /body\.grade is missing/);
});
