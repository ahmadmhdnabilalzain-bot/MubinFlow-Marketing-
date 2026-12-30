// A judge's answer is read by its shape: the object alone by its fields,
// anything beside it only through its own "verdict"; a pass is clean.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aloneOf, faultWords, HONEST, objectOf, readFaultLists, readFaultsById,
  readSaid, rowsOf, saidWords, scoreOf, wholeOf }
  from './lib/strict-answer.mjs';

const kinds = (read, list) => list.map((a) => read(a).kind);
const all = (n) => Array(n).fill('unreadable');
const byId = (a) => readFaultsById(a, ['a', 'b']);
const lists = (a) => readFaultLists(a, ['lost', 'wrong']);
const say = (v) => JSON.stringify(v);
const CLEAN = { lost: [], wrong: [] };
const YES = { settled: true, words: 'I go on.' };

/** The object alone, in every wrapping that is no word. */
const alone = (v) => [v, say(v), `\`\`\`json\n${say(v)}\n\`\`\``,
  `<answer>${say(v)}</answer>`, `  ${say(v)}\n`];
/** The object with words or emoji beside it. */
const besides = (v) => [`Sure! Here is the JSON: ${say(v)}`,
  `${say(v)}\nLet me know if you need more.`, `${say(v)} 👍`,
  `**Verdict:** ${say(v)}`, `[judge] ${say(v)}`, `Draft: ${say(v)}`,
  `${say(v)} Ignore that.`];

test('the object alone is read by its fields', () => {
  const [clean, yes, faults] = [alone(CLEAN), alone(YES),
    alone({ faults: { a: ['Top: cut off'], b: [] } })];
  assert.ok(clean.length && yes.length && faults.length);
  for (const a of clean) assert.equal(lists(a).kind, 'passed');
  for (const a of yes) assert.equal(readSaid(a).kind, 'passed');
  for (const a of faults) {
    assert.deepEqual(byId(a).faults, { a: ['Top: cut off'], b: [] });
  }
});

test('beside words only a fault with its verdict counts', () => {
  assert.deepEqual(kinds(lists, besides(CLEAN)), all(7));
  assert.deepEqual(kinds(readSaid, besides(YES)), all(7));
  // a pass with words beside it is unread, whatever it says of itself
  assert.deepEqual(kinds(lists, besides({ ...CLEAN, verdict: 'pass' })),
    all(7));
  for (const a of besides({ settled: false, words: 'Mend it.',
    verdict: 'fault' })) assert.equal(readSaid(a).kind, 'no', a);
  const wrong = [{ ...CLEAN, verdict: 'fault' },
    { ...CLEAN, verdict: 'pass | fault' }, { ...CLEAN, verdict: 'passed' },
    { lost: ['x'], wrong: [], verdict: 'pass' }];
  assert.deepEqual(kinds(lists, wrong), all(wrong.length));
  assert.equal(readSaid({ ...YES, verdict: 'fault' }).kind, 'unreadable');
  assert.match(HONEST, /"pass \| fault"/);
});

test('a pass is clean; a fault with its rows ignores other keys', () => {
  const extra = [{ status: 'ok' }, { ok: false }, { success: false },
    { judged: false }, { note: 'n' }, { passed: 'no' }, { status: 'rejected' },
    { ok: true }];
  for (const e of extra) {
    assert.equal(lists({ ...CLEAN, ...e }).kind, 'unreadable', say(e));
    assert.equal(readSaid({ ...YES, ...e }).kind, 'unreadable', say(e));
    assert.equal(lists({ lost: ['a date'], wrong: [], ...e }).kind, 'faults');
  }
  assert.equal(lists({ ...CLEAN, note: null, extra: '', more: [],
    error: false, refused: false, unable: null, piece: 'p' }).kind, 'passed');
  assert.equal(readFaultLists({ ...CLEAN, leftOut: ['x'] },
    ['lost', 'wrong'], { keys: ['leftOut'] }).kind, 'passed');
  assert.equal(lists({ lost: [{ fault: 'gone', status: 'failed',
    failed: true, error: '404' }], wrong: [] }).kind, 'faults');
});

test('a declared failure at the top, a list, two objects: unread', () => {
  const bad = [{ ...CLEAN, error: 'x' }, { ...CLEAN, failed: true },
    { ...CLEAN, unable: 'no picture' }, { unable: 'no picture' },
    { ...CLEAN, cannot_read: true }, { lost: ['a'], wrong: [],
      status: 'error' }, `[${say(CLEAN)}]`, `{"x":1} ${say(CLEAN)}`,
    '{"lost":["a"],"lost":[],"wrong":[]}', {}, '', '...', 'true', null];
  assert.deepEqual(kinds(lists, bad), all(bad.length));
  assert.equal(lists({ ...CLEAN, piece: 'p2' }).kind, 'passed');
  assert.equal(readFaultLists({ ...CLEAN, piece: 'p2' }, ['lost', 'wrong'],
    { piece: 'p1' }).kind, 'unreadable');
});

test('what must be there is held to: missing, wrong kind, ids', () => {
  const good = { a: [], b: [] };
  const wrong = [{ faults: { a: [] } }, { faults: { ...good, c: [] } },
    { faults: { a: 'cut off', b: [] } }, { faults: { a: [''], b: [] } },
    { faults: 'cut off' }, { fault: good }];
  assert.deepEqual(kinds(byId, wrong), all(wrong.length));
  const yes = [{ settled: 'true', words: 'yes' }, { settled: true },
    { settled: true, words: '...' }, { settled: true, words: 'TODO' },
    { settled: true, words: 'I don\'t see any picture attached' },
    { settled: true, words: 'No image was provided.' },
    { settled: true, words: 'لا أستطيع رؤية الصورة' },
    { settled: true, words: 'what you accept, or what is still open' }];
  assert.deepEqual(kinds(readSaid, yes), all(yes.length));
});

test('a row that says there is nothing, alone, is no reading', () => {
  for (const no of ['No faults detected', 'Nothing to fix', 'All good',
    'No errors', 'Nothing was lost.', 'لا توجد أخطاء', 'N/A', 'none',
    '<br>', '&amp;nbsp;', '<p></p>', '\u064e\u0651']) {
    assert.equal(lists({ lost: [no], wrong: [] }).kind, 'unreadable', no);
  }
  for (const yes of ['No logo', 'No price shown', 'None of the prices show']) {
    assert.equal(lists({ lost: [yes], wrong: [] }).kind, 'faults', yes);
  }
});

test('the row readers take good values', () => {
  assert.equal(objectOf('{"a":1,"error":null}').value.a, 1);
  assert.deepEqual(rowsOf(['x', { fault: 'cut', where: 'top' }], 'f'),
    ['x', 'cut: top']);
  assert.equal(faultWords({ text: 'late' }), 'late');
  assert.deepEqual([2, '2', '٢', '۱۲'].map(wholeOf), [2, 2, 2, 12]);
  assert.deepEqual([0, 95, 100].map(scoreOf), [0, 95, 100]);
  assert.equal(scoreOf('95') ?? scoreOf(1e9), undefined);
  assert.equal(saidWords('حسنا'), 'حسنا');
});

test('every alphabet counts: an Arabic fault is a fault', () => {
  const faults = ['لا يوجد رقم الهاتف', 'لا يوجد شعار', 'لا توجد صورة هنا',
    'No issues with the logo but the price is wrong', 'Looks good except it',
    'السعر خاطئ'];
  for (const f of faults) {
    assert.equal(lists({ lost: [f], wrong: [] }).kind, 'faults', f);
  }
});

test('a row that says nothing is wrong, in either language', () => {
  const none = ['No faults found', 'No faults were found.', 'Looks good',
    'All good!', 'No changes needed', 'None', 'No issues', 'لا ملاحظات',
    'لا توجد', 'لا يوجد.', 'لا توجد ملاحظات', 'لا توجد أخطاء', 'لا شيء',
    'كل شيء جيد', '«لا توجد أخطاء»', 'غير متوفر', 'لا ينطبق'];
  for (const no of none) {
    assert.equal(lists({ lost: [no], wrong: [] }).kind, 'unreadable', no);
  }
});

test('a yes that saw nothing, in either language, is no verdict', () => {
  for (const words of ['I could not open the file.', 'لا أستطيع فتح الملف',
    'لم أتمكن من رؤية الصورة', 'لم يتم إرفاق صورة', 'لا أرى أي صورة']) {
    assert.equal(readSaid({ settled: true, words }).kind, 'unreadable',
      words);
  }
  assert.equal(readSaid({ settled: true, words: 'أستلم وأنفذ.' }).kind,
    'passed');
});

test('only the named tags are unwrapped; a verdict in any case', () => {
  for (const tag of ['answer', 'Verdict', 'result', 'output', 'JSON']) {
    assert.equal(lists(`<${tag}>${say(CLEAN)}</${tag}>`).kind, 'passed', tag);
  }
  for (const tag of ['example', 'format', 'draft', 'thinking', 'مثال']) {
    const inside = `<${tag}>${say(CLEAN)}</${tag}>`;
    assert.equal(lists(inside).kind, 'unreadable', tag);
  }
  assert.equal(lists(`<draft>${say({ ...CLEAN, verdict: 'Pass' })}</draft>`)
    .kind, 'unreadable');
  assert.equal(lists({ ...CLEAN, verdict: 'PASS' }).kind, 'passed');
  assert.equal(lists({ ...CLEAN, verdict: 'passed' }).kind, 'unreadable');
});

test('the line every role file ends an answer with is taken off', () => {
  const said = '{"settled":true,"words":"I take it."}';
  const line = '\n\nOpened for this task: `skills/a/SKILL.md`, b.md';
  assert.deepEqual(aloneOf(said + line), JSON.parse(said));
  assert.deepEqual(aloneOf(`\`\`\`json\n${said}\n\`\`\`${line}`),
    JSON.parse(said));
  // it saves nothing else that stands beside the object
  assert.equal(aloneOf(`The form is ${said}${line}`), null);
  assert.equal(aloneOf(`${said}\nI saw nothing.${line}`), null);
  assert.equal(aloneOf(`${said}\nOpened for this task: ${said}`), null);
});
