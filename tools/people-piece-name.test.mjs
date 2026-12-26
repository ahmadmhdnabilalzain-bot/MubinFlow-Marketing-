// A remade picture is the same piece for its seat's talks: the name never
// comes from the picture's bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
import { actionContext, withActions } from './lib/actions.mjs';
import { judgeOf } from './lib/people-verdict.mjs';

const named = async (bytes, more, piece) => {
  const seen = new Set();
  const o = { job: 'INT-x', d: { ask: async () => {
    seen.add(actionContext().pieceId);
    return { text: '{"believed":true,"words":"real","boxes":[]}' };
  } } };
  const run = () => judgeOf(o, Buffer.from(bytes), { ...more,
    cut: () => [{ name: 'c.png', bytes: Buffer.from('c') }] });
  await (piece ? withActions({ pieceId: piece }, run) : run());
  return [...seen];
};

test('two takes of one item carry one name', async () => {
  assert.deepEqual(await named('take 1', { item: 'ali-face' }, 'p1'),
    ['p1/ali-face']);
  assert.deepEqual(await named('take 2', { item: 'ali-face' }, 'p1'),
    ['p1/ali-face']);
  assert.deepEqual(await named('take 2', {}), [undefined]);
});
