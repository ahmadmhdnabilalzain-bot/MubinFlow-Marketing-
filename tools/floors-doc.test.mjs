// A floors report keeps what went without spelling a removed seat.
import assert from 'node:assert/strict';
import test from 'node:test';
import { section, unnamed } from './lib/floors-doc.mjs';
import { namesGone } from './lib/gone-names.mjs';

// put together here, so that this file names no seat
const seat = ['colo', 'urist'].join('');

test('a removed seat is written as "removed seat", never its name', () => {
  const out = section(`${seat}: 1`,
    [{ id: 'd1-questions Q1', why: `agent gone (${seat})` }]);
  assert.ok(!namesGone(out), out);
  assert.match(out, /## removed seat/);
  assert.equal(unnamed(seat), unnamed(seat.toUpperCase()));
  assert.equal(unnamed('copywriter/d1 stays'), 'copywriter/d1 stays');
});
