// Review of the one approval (LEDGER 4te): the client's note reaches the
// maker, and a second press of the same note is not a refusal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { approvalOrder, orderOf }
  from './fixtures/site-approval-order.mjs';
import { openMakeHost, docOf } from './lib/make-host.mjs';
import { filedVersion } from './lib/make-rules.mjs';
import { returnedOf } from './lib/make-text.mjs';
import { askDocChange, siteDocsView } from './lib/site-client.mjs';

const COPY = 'website-copy';
const shownOf = (file) => Object.fromEntries(siteDocsView(file).docs
  .map((d) => [d.artifact, d.token]));
const ask = (file, note) => askDocChange(file, COPY,
  { note, by: 'Sara', shown: shownOf(file) });

test('the returned version is the one its maker revises', async () => {
  const { file } = await approvalOrder();
  const note = `Say we deliver. ${'Sundays too. '.repeat(19)}END`;
  assert.deepEqual(await ask(file, note), { ok: true });
  const order = orderOf(file);
  // the record the first make filed, as on a real order
  order.records.push({ artifact: COPY, kind: 'make' });
  assert.equal(filedVersion(order, COPY), 0);
  const w = await openMakeHost(file, order);
  try {
    const { envelope } = (await docOf(w, COPY)).record;
    const many = Array.from({ length: 9 }, () => ({ item: 'cut' }));
    const told = returnedOf({ ...envelope,
      openItems: [...envelope.openItems, ...many] }).openItems;
    assert.match(told.join('\n'), /END/);
  } finally { await w.close(); }
});

test('a note sent twice with a list dash is not refused', async () => {
  const { file } = await approvalOrder();
  const shown = shownOf(file);
  const act = { note: '- Name Dubai.', by: 'Sara', shown };
  assert.deepEqual(await askDocChange(file, COPY, act), { ok: true });
  assert.deepEqual(await askDocChange(file, COPY, act), { ok: true });
  assert.equal(orderOf(file).docChanges.length, 1);
});

test('a note of dashes alone asks for words', async () => {
  const { file } = await approvalOrder();
  assert.deepEqual(await ask(file, ' --- '),
    { ok: false, code: 'no-note' });
});
