// A remade picture is the same piece for its seat's talks: the name never
// comes from the picture's bytes.
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import './lib/ts-load.mjs';
import { actionContext, withActions } from './lib/actions.mjs';
import { translateLines } from './lib/brief-arabic.mjs';
import { judgeOf } from './lib/people-verdict.mjs';
import { partsPorts } from './lib/social-genfilm-parts-ports.mjs';

const named = async (bytes, more, piece, at = 'pieceId') => {
  const seen = new Set();
  const o = { job: 'INT-x', d: { ask: async () => {
    seen.add(actionContext()[at]);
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

// the crops a seat cuts move from run to run: the picture is the version
test('the version is the picture, and a remake is another', async () => {
  const of = (bytes) => named(bytes, { item: 'f' }, 'p1', 'pieceVersion');
  const [one] = await of('take 1');
  assert.ok(one);
  assert.deepEqual(await of('take 1'), [one]);
  assert.notDeepEqual(await of('take 2'), [one]);
});

test('a line said again keeps its own place in the brief', async () => {
  const seen = [];
  const deps = { ask: async () => {
    seen.push(actionContext().pieceId);
    return { text: '["سطر"]' };
  } };
  await translateLines(['a'], deps);
  await translateLines(['c'], deps, '', [70]);
  assert.deepEqual(seen, ['brief-lines-0', 'brief-lines-70']);
});

test('a film candidate is its own place', async () => {
  const seen = [];
  const parts = partsPorts({ job: 'INT-x', dir: os.tmpdir(), ask: async () => {
    seen.push(actionContext().pieceId);
    throw new Error('seen');
  } }, {});
  await assert.rejects(parts.judge({ kind: 'cast', name: 'try-2',
    bytes: Buffer.from('p') }), /seen/);
  assert.deepEqual(seen, ['try-2']);
});
