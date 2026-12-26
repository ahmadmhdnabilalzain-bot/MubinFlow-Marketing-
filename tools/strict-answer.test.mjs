// A judge's answer is read strictly on what must be there, never on what
// is extra: a pass is said, never assumed, and a good answer never buys a
// second ask.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faultWords, objectOf, readFaultLists, readFaultsById, readSaid,
  rowsOf, saidWords, scoreOf, wholeOf } from './lib/strict-answer.mjs';

const EMPTY = [{}, '{}', { error: 'x' }, '{"error":"x"}', [], '[]', '',
  'no json', null, undefined, true, 'true', '...'];

const kinds = (read, list) => list.map((a) => read(a).kind);
const all = (n) => Array(n).fill('unreadable');
const byId = (a) => readFaultsById(a, ['a', 'b']);
const lists = (a) => readFaultLists(a, ['lost', 'wrong']);

/** The shapes a good answer arrives in: the object with one key more,
 * bare, fenced, in a sentence and after a bracketed remark. */
const shapes = (value) => {
  const text = JSON.stringify({ ...value, notes: 'one more key' });
  return [{ ...value, notes: 'x' }, text, `\`\`\`json\n${text}\n\`\`\``,
    `Here is my answer:\n${text}`, `${text}\nThank you.`,
    `json ${text}`, `[judge]\n${text}`];
};

test('readFaultsById takes its good answer in every shape', () => {
  for (const a of shapes({ faults: { a: ['Top: cut off'], b: [] } })) {
    const got = byId(a);
    assert.equal(got.kind, 'faults', String(a));
    assert.deepEqual(got.faults, { a: ['Top: cut off'], b: [] });
  }
});

test('readFaultLists takes its good answer in every shape', () => {
  for (const a of shapes({ lost: [], wrong: [] })) {
    assert.equal(lists(a).kind, 'passed', String(a));
  }
});

test('readSaid takes its good answer in every shape', () => {
  for (const a of shapes({ settled: true, words: 'I go on.' })) {
    assert.equal(readSaid(a).kind, 'passed', String(a));
  }
  assert.equal(readSaid({ settled: false, words: 'تنقص' }).kind, 'no');
  assert.equal(readSaid({ stands: true, words: 'It stands.' },
    { key: 'stands' }).kind, 'passed');
});

test('objectOf, rowsOf and the row readers take good values', () => {
  assert.equal(objectOf('{"a":1,"error":null}').value.a, 1);
  assert.equal(objectOf({ a: 1, errors: [] }).value.a, 1);
  assert.deepEqual(rowsOf(['x', { fault: 'cut', where: 'top' },
    { why: 'soft' }], 'faults'), ['x', 'cut: top', 'soft']);
  assert.equal(faultWords({ text: 'late' }), 'late');
  assert.deepEqual([2, '2', '٢', '۱۲'].map(wholeOf), [2, 2, 2, 12]);
  assert.equal(saidWords(' 3 of 3 done. '), '3 of 3 done.');
  assert.equal(saidWords('حسنا'), 'حسنا');
  assert.equal(saidWords('null values are mended'),
    'null values are mended');
});

test('an answer that judges nothing is never a verdict', () => {
  for (const read of [byId, lists, readSaid]) {
    assert.deepEqual(kinds(read, EMPTY), all(EMPTY.length));
  }
});

test('what must be there is held to: missing, wrong kind, ids', () => {
  const good = { a: [], b: [] };
  const wrong = [{ faults: { a: [] } }, { faults: { ...good, c: [] } },
    { faults: { a: 'cut off', b: [] } }, { faults: { a: {}, b: [] } },
    { faults: { a: [{ t: 'x' }], b: [] } }, { faults: { a: [''], b: [] } },
    { faults: 'cut off' }, { faults: [] }, { fault: good },
    { faults: good, error: 'cannot see the pictures' },
    { faults: good, refusal: 'I will not judge this' },
    { faults: good, refused: true },
    '{"faults":{"a":["cut off"],"a":[],"b":[]}}',
    '[{"faults":{"a":[],"b":[]}}]', '{"x":1} {"faults":{"a":[],"b":[]}}'];
  assert.deepEqual(kinds(byId, wrong), all(wrong.length));
  assert.match(byId({ faults: { a: [] } }).why, /"b" is not answered/);
  const short = [{ lost: [] }, { lost: 'the price', wrong: [] },
    { lost: [], wrong: {} }, { lost: [], wrong: [true] }];
  assert.deepEqual(kinds(lists, short), all(short.length));
});

test('a yes or no is a real flag with words of its own', () => {
  const wrong = [{ settled: 'true', words: 'yes' }, { settled: true },
    { settled: true, words: '...' }, { settled: true, words: '{}' },
    { settled: true, words: 'false' }, { words: 'I go on.' },
    '{"confirmed":false}'];
  assert.deepEqual(kinds(readSaid, wrong), all(wrong.length));
  for (const no of ['', '...', '{}', '{"confirmed":false}', 'true',
    '"null"', 'False.', '[1]', 7, true]) {
    assert.equal(saidWords(no), undefined, String(no));
  }
  for (const no of [0, -1, 1.5, 'two', '', null]) {
    assert.equal(wholeOf(no), undefined, String(no));
  }
});

test('a declared failure or words beside the object are unread', () => {
  const yes = { settled: true, words: 'ok' };
  const text = JSON.stringify(yes);
  const bad = [{ ...yes, failed: true }, { ...yes, status: 'error' },
    { ...yes, status: 'failed' }, { ...yes, meta: { error: 'x' } },
    { ...yes, error_message: 'no file' }, { ...yes, errors: ['x'] },
    { ...yes, Settled: false }, `I could not open the frames. ${text}`,
    `${text} but I only saw the first page`, `${text}\nI hope it helps.`,
    `I could not see it, so here: more. ${text}`];
  assert.deepEqual(kinds(readSaid, bad), all(bad.length));
  assert.equal(readSaid({ ...yes, error: null, status: 'done' }).kind,
    'passed');
  assert.equal(readSaid({ ...yes, piece: 'p2' }, { piece: 'p1' }).kind,
    'unreadable');
  assert.equal(readSaid({ ...yes, piece: 'p1' }, { piece: 'p1' }).kind,
    'passed');
});

test('a score is a number from 0 to 100', () => {
  assert.deepEqual([0, 95, 100].map(scoreOf), [0, 95, 100]);
  for (const no of ['95', 1e9, -1, NaN, null, true]) {
    assert.equal(scoreOf(no), undefined, String(no));
  }
});

test('a verdict nobody gave: beside, against, blind or blank', () => {
  const yes = { settled: true, words: 'ok' };
  const text = JSON.stringify(yes);
  const said = [`I cannot see the post. Form: ${text}`,
    `Example of the form: ${text} I cannot judge`, `${text} cannot judge`,
    { ...yes, cannot_read: true }, { ...yes, unable: 'no file' },
    { ...yes, status: 'unable' },
    { ...yes, words: 'I cannot see any picture' },
    { ...yes, words: 'what you accept, or what is still open' }];
  assert.deepEqual(kinds(readSaid, said), all(said.length));
  const none = [{ lost: [], wrong: [], passed: false },
    { lost: [], wrong: [], verdict: 'changes-asked' },
    { lost: ['a date'], wrong: [], passed: true }];
  assert.deepEqual(kinds(lists, none), all(none.length));
  assert.equal(lists({ lost: [], wrong: [], passed: true }).kind, 'passed');
});

test('nothing said is no words, as a row too', () => {
  const none = ['N/A', 'none', 'Nothing was lost.', 'No issues found', '<br>',
    '<br/>', '<p></p>', '<p> </p>', '&nbsp;', '&amp;nbsp;', '&lt;br&gt;',
    '\u0640\u0640', '\u064e\u0651', 'لا يوجد'];
  for (const no of none) {
    assert.equal(saidWords(no), undefined, no);
    assert.equal(lists({ lost: [no], wrong: [] }).kind, 'unreadable', no);
  }
  assert.equal(saidWords('<b>The price</b> is missing'),
    '<b>The price</b> is missing');
  assert.equal(saidWords('None of the prices show'),
    'None of the prices show');
});
