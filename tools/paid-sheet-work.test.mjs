// Writing and mending a fact sheet are work, so what was paid for them is
// kept; only the question put to a seat is a talk's turn.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sheetOf } from './lib/document-sheet.mjs';
import { sheetAsk } from './lib/document-read.mjs';
import { had } from './lib/had-testkit.mjs';

const LINE = { area: 'product', say: 'It sorts post', page: '1' };
const LOST = { area: 'product', say: 'It files post too', page: '1' };
// the reader answers in its own words, as it is asked to
const CLEAN = '{"lost":[],"wrong":[],"words":"Nothing is lost now."}';
const text = '[Page 1, text layer]\nIt sorts post and files it.';

test('the writer and the mend declare work; the reader is asked by its '
  + 'channel', async () => {
  const seen = [];
  const ask = async (q) => {
    const writer = q.role === 'client-onboarding';
    seen.push([writer, q.work, q.channel]);
    // a ruling and a confirmation are each the seat's own words
    if (/"confirmed"|"ruling"|you have this ruling/
      .test(`${q.system} ${q.task}`)) return { text: had('I have it.') };
    if (writer) {
      return { text: JSON.stringify({ facts: q.task.includes('[THE SHEET]')
        ? [LINE, LOST] : [LINE] }) };
    }
    const mended = q.task.includes('files post too');
    return { text: mended ? CLEAN : JSON.stringify({ lost: [LOST],
      wrong: [], words: 'One point is lost.' }) };
  };
  await sheetOf({ ask, name: 'a.pdf', text, doc: 'doc-1',
    keep: { state: {} } });
  const writes = seen.filter(([writer]) => writer);
  assert.ok(writes.length >= 2, 'written and mended');
  assert.deepEqual([...new Set(writes.map(([, w, c]) => `${w} ${c}`))],
    ['client-brief undefined']);
  assert.deepEqual([...new Set(seen.filter(([writer]) => !writer)
    .map(([, w, c]) => `${w} ${c}`))], ['undefined document-sheet']);
});

test('the sheet\'s own door hands the work on, not the channel', async () => {
  const got = [];
  const call = async (q) => got.push([q.work, q.channel]);
  await sheetAsk({ role: 'client-onboarding', system: 's', task: 't',
    model: 'm', work: 'client-brief' }, call);
  await sheetAsk({ role: 'account-manager', system: 's', task: 't',
    model: 'm' }, call);
  assert.deepEqual(got, [['client-brief', undefined],
    [undefined, 'document-sheet']]);
});
