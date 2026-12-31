// A seat is asked once a time, and how the call ended stands on the talk:
// silence is told apart from a call that broke.
import assert from 'node:assert/strict';
import test from 'node:test';
import { askUntil, stillWaits } from './lib/talk-ask.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { parseAnswer } from './lib/approval-seats.mjs';

const who = 'creative-director';
const after = async (fault) => {
  const t = { id: 'x', asker: who, to: 'copywriter', state: 'open',
    turns: [{ by: 'copywriter', kind: 'ask', text: 'Which line?',
      at: '2026-12-01T09:00:00.000Z' }] };
  let asked = 0;
  await assert.rejects(askUntil(t, who, async () => {
    asked += 1;
    throw fault();
  }, (r) => r, () => {}));
  assert.equal(asked, 1);
  return t.calls.map((c) => c.end);
};

test('a silent seat and a crashing one are told apart', async () => {
  assert.deepEqual(await after(() => noAnswer('nothing came')), ['silent']);
  assert.deepEqual(await after(() => new Error('the program is missing')),
    ['failed']);
});

test('no words at all from an approval seat is silence', () => {
  assert.throws(() => parseAnswer('  '), { noAnswer: true });
  assert.throws(() => parseAnswer('not an object'), { unusable: true });
});

test('a talk filed with no calls on it still waits its gap', async () => {
  const at = (ms) => new Date(Date.now() - ms).toISOString();
  const t = { id: 'x', asker: 'copywriter', to: who, state: 'open',
    turns: [{ by: 'copywriter', kind: 'ask', text: 'Which line?',
      at: at(120_000) },
    { by: who, kind: 'event', text: `${who} gave no words when asked`,
      at: at(60_000) }] };
  assert.equal(await stillWaits(t, who), true);
});
