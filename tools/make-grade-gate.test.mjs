// 4ji: the automatic builder has judged neither the grade nor the review
// loop, so it states neither, and no make gate may ask it for them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gateFaults } from './lib/gate-rules.mjs';

test('4ji: the make gate leaves a build that states neither', () => {
  const ctx = { m: { marketingUploadFaults: () => [] }, body: {},
    order: {}, artifact: 'website-build' };
  assert.deepEqual(gateFaults('website-build', ctx), []);
});
