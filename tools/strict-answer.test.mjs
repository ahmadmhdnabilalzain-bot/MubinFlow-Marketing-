// A judge's answer is read strictly: a pass is said, never assumed.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { objectOf, readFaultLists, readFaultsById, readSaid, saidWords }
  from './lib/strict-answer.mjs';

const EMPTY = [{}, '{}', { error: 'x' }, '{"error":"x"}', [], '[]', '',
  'no json', null, undefined, true, 'true', '...'];

const kinds = (read, list) => list.map((a) => read(a).kind);
const all = (n) => Array(n).fill('unreadable');

test('an answer that judges nothing is never a verdict', () => {
  for (const read of [(a) => readFaultsById(a, ['a']),
    (a) => readFaultLists(a, ['faults']), readSaid]) {
    assert.deepEqual(kinds(read, EMPTY), all(EMPTY.length));
  }
});

test('faults by id: every id once, real lists, nothing else', () => {
  const read = (a) => readFaultsById(a, ['a', 'b']);
  assert.equal(read('{"faults":{"a":[],"b":[]}}').kind, 'passed');
  const bad = read('```json\n{"faults":{"a":["Top: cut off"],"b":[]}}\n```');
  assert.equal(bad.kind, 'faults');
  assert.deepEqual(bad.faults, { a: ['Top: cut off'], b: [] });
  const wrong = [{ faults: { a: [] } }, { faults: { a: [], b: [], c: [] } },
    { faults: { a: 'cut off', b: [] } }, { faults: { a: {}, b: [] } },
    { faults: { a: [{ t: 'x' }], b: [] } }, { faults: { a: [''], b: [] } },
    { faults: 'cut off' }, { faults: [] }, { fault: { a: [], b: [] } },
    { faults: { a: [], b: [] }, problems: ['x'] },
    { faults: { a: [], b: [] }, error: 'cannot see the pictures' },
    '{"faults":{"a":["cut off"],"a":[],"b":[]}}',
    '[{"faults":{"a":[],"b":[]}}]'];
  assert.deepEqual(kinds(read, wrong), all(wrong.length));
  assert.match(read({ faults: { a: [] } }).why, /"b" is not answered/);
});

test('named lists: each a list, empty said on purpose', () => {
  const read = (a) => readFaultLists(a, ['lost', 'wrong']);
  assert.equal(read({ lost: [], wrong: [] }).kind, 'passed');
  assert.equal(read({ lost: ['the price'], wrong: [] }).kind, 'faults');
  const wrong = [{ lost: [] }, { lost: 'the price', wrong: [] },
    { lost: [], wrong: {} }, { lost: [], wrong: [true] }];
  assert.deepEqual(kinds(read, wrong), all(wrong.length));
});

test('yes or no: a true flag and words of its own', () => {
  assert.deepEqual(readSaid('{"settled":true,"words":"I go on."}').kind,
    'passed');
  assert.equal(readSaid({ settled: false, words: 'تنقص' }).kind, 'no');
  const wrong = [{ settled: 'true', words: 'yes' }, { settled: true },
    { settled: true, words: '...' }, { settled: true, words: '{}' },
    { settled: true, words: 'false' }, { words: 'I go on.' },
    '{"confirmed":false}'];
  assert.deepEqual(kinds(readSaid, wrong), all(wrong.length));
});

test('words are words: not JSON, a lone flag or marks', () => {
  for (const no of ['', '...', '{}', '{"confirmed":false}', 'true', '"null"',
    'False.', '[1]', 7, true]) {
    assert.equal(saidWords(no), undefined, String(no));
  }
  assert.equal(saidWords(' 3 of 3 done. '), '3 of 3 done.');
  assert.equal(saidWords('حسنا'), 'حسنا');
  assert.equal(saidWords('null values are mended'),
    'null values are mended');
  assert.equal(objectOf('{"a":1}').value.a, 1);
});

test('any other key is taken where the caller says so', () => {
  const got = readSaid('{"settled":true,"words":"ok","note":"x"}',
    { also: null });
  assert.equal(got.kind, 'passed');
});
