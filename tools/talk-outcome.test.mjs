import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as o from './lib/talk-outcome.mjs';

test('each outcome is one of the declared names; null is none', () => {
  const made = [o.acted({ words: 'x' }), o.later('w'), o.sameWork(),
    o.cannotSay(), o.nobodyToAct('a seat'), o.noneLeft(), o.question('w')];
  assert.deepEqual(made.map((x) => x.outcome), o.OUTCOMES);
  assert.ok(made.every(o.isOutcome));
  for (const no of [null, undefined, '', {}, { outcome: 'other' }]) {
    assert.equal(o.isOutcome(no), false);
  }
});
