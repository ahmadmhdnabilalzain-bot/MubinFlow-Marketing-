// Independent review (memory scope): bugs found reading client memory.
import assert from 'node:assert/strict';
import test from 'node:test';
import { historyOf } from './lib/client-history.mjs';
import { tokensOf, windowOf } from './lib/client-record.mjs';

const piece = (id, date) => ({ id, date, channel: 'instagram',
  format: 'reel', idea: `idea ${id}`, hook: `hook ${id}`, pictures: [] });

test('history stays under its token cap with long lessons', () => {
  const record = { version: 1, pieces: [piece('a', '2026-11-02')],
    lessonsText: 'Do use the reel format on instagram. '.repeat(200) };
  const text = historyOf(record, '2026-12-01');
  assert.ok(tokensOf(text) <= 1500, `history is ${tokensOf(text)} tokens`);
});

test('the 12-month window does not roll a month-end over', () => {
  // 31 March minus 1 month is 28 February, not 3 March
  const record = { version: 1, pieces: [piece('feb', '2026-02-28'),
    piece('mar', '2026-03-02')] };
  const w = windowOf(record, '2026-03-31', 1);
  assert.deepEqual(w.recent.map((p) => p.id), ['mar', 'feb']);
});
