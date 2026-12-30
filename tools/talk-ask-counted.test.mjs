// A silent asker is no asking; one whose call fails has used its asking.
import assert from 'node:assert/strict';
import test from 'node:test';
import { askUntil, ASKINGS } from './lib/talk-ask.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { parseAnswer } from './lib/approval-seats.mjs';

const who = 'creative-director';
const after = async (fault) => {
  const t = {};
  await assert.rejects(askUntil(t, who, async () => { throw fault(); },
    (r) => r, () => {}));
  return t.asks?.[who] ?? 0;
};

test('a silent asker is not counted, a crashing one is', async () => {
  assert.equal(await after(() => noAnswer('nothing came')), 0);
  assert.equal(await after(() => new Error('the program is missing')), 1);
  assert.ok(ASKINGS > 1);
});

test('no words at all from an approval seat is silence', () => {
  assert.throws(() => parseAnswer('  '), { noAnswer: true });
  assert.throws(() => parseAnswer('not an object'), { unusable: true });
});
