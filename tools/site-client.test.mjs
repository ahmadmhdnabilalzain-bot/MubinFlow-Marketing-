// The client's one approval of the site copy: the version shown is the
// version signed, a second press records once, a change sends it back,
// and nothing internal is shown. The brief and the sheet are ours.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { approvalOrder, orderOf, WORD }
  from './fixtures/site-approval-order.mjs';
import { openMakeHost, docOf } from './lib/make-host.mjs';
import { file as filing } from './lib/visual-flow-filing.mjs';
import { approveSiteDocs, askDocChange, siteDocsView }
  from './lib/site-client.mjs';

// signed by our seats before the client is asked anything
const OURS = ['measurement-plan', 'website-brief', 'arabic-brand-sheet'];
const by = 'Sara';
const client = 'demo-bakery'; // the signed-in seat's id
const shownOf = (view) => Object.fromEntries(view.docs
  .map((d) => [d.artifact, d.token]));
const statusOf = async (file, artifact) => {
  const w = await openMakeHost(file, orderOf(file));
  try { return (await docOf(w, artifact)).record.envelope; }
  finally { await w.close(); }
};

test('the page holds the copy, and nothing internal', async () => {
  const { file } = await approvalOrder();
  const v = siteDocsView(file);
  assert.equal(v.canApprove, true);
  assert.deepEqual(v.docs.map((d) => d.artifact), ['website-copy']);
  assert.deepEqual(v.docs[0].pages.map((p) => p.path), ['/', '/contact']);
  assert.doesNotMatch(JSON.stringify(v),
    /reviews|selfCheck|creative-director|costUsd|openItems|claude/);
  assert.equal(v.facts[0].step, 'documents-ready');
});

test('a wrong word signs nothing', async () => {
  const { file } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  const r = await approveSiteDocs(file, { typed: 'banana', by, shown });
  assert.deepEqual(r, { ok: false, code: 'wrong-word' });
  assert.deepEqual(orderOf(file).signed, OURS);
});

test('a version changed since the page was opened is refused', async () => {
  const { file, order } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  const doc = JSON.parse(fs.readFileSync(order.awaiting[0].doc, 'utf8'));
  doc.body.pages[0].english += ' More.';
  fs.writeFileSync(order.awaiting[0].doc, JSON.stringify(doc));
  const r = await approveSiteDocs(file, { typed: WORD, by, client, shown });
  assert.deepEqual(r, { ok: false, code: 'changed' });
  assert.deepEqual(orderOf(file).signed, OURS);
});

test('one word approves the copy; a double press records once',
  async () => {
    const { file } = await approvalOrder();
    const act = { typed: WORD, by, client, shown: shownOf(siteDocsView(file)) };
    const [a, b] = await Promise.all([approveSiteDocs(file, act),
      approveSiteDocs(file, act)]);
    assert.deepEqual([a.ok, b.ok], [true, true]);
    const o = orderOf(file);
    assert.equal(o.signed.length, 4);
    assert.equal(o.awaiting.length, 0);
    assert.equal(o.records.filter((r) => r.kind === 'sign-off').length, 1);
    assert.equal(siteDocsView(file).facts.at(-1).step,
      'documents-approved');
    assert.equal((await statusOf(file, 'website-copy')).clientApproval
      .name, by);
  });

test('a change sends the copy back, with the note', async () => {
  const { file } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  const ask = { note: 'Say we deliver on Sundays.', by, shown };
  assert.deepEqual(await askDocChange(file, 'website-copy', ask),
    { ok: true });
  assert.deepEqual(await askDocChange(file, 'website-copy', ask),
    { ok: true });
  const o = orderOf(file);
  assert.equal(o.docChanges.length, 1);
  assert.deepEqual(o.awaiting, []);
  assert.deepEqual(o.signed, OURS);
  const e = await statusOf(file, 'website-copy');
  assert.equal(e.status, 'changes-requested');
  assert.match(e.openItems[0].item, /Sundays/);
  const v = siteDocsView(file);
  assert.equal(v.canApprove, false);
  assert.equal(v.docs[0].state, 'change-asked');
  const r = await approveSiteDocs(file, { typed: WORD, by, client,
    shown: shownOf(v) });
  assert.deepEqual(r, { ok: false, code: 'not-ready' });
});

test('an empty note or a document not waiting is refused', async () => {
  const { file } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  assert.equal((await askDocChange(file, 'website-copy',
    { note: '  ', by, shown })).code, 'no-note');
  assert.equal((await askDocChange(file, 'measurement-plan',
    { note: 'x', by, shown })).code, 'not-ready');
});

test('under a new version the client reads what they signed, filed by '
  + 'the flow', async () => {
  const { file } = await approvalOrder();
  const r = await approveSiteDocs(file,
    { typed: WORD, by, client, shown: shownOf(siteDocsView(file)) });
  assert.equal(r.ok, true);
  const order = orderOf(file);
  // the order's signed business read, which every make needs (4jz)
  order.businessRead = { file: 'read.md', version: 1,
    writtenBy: 'marketing-strategist', signedBy: 'account-manager' };
  const w = await openMakeHost(file, order);
  try {
    const old = (await docOf(w, 'website-copy')).record;
    const [first, ...rest] = old.body.pages;
    const doc = { record: { envelope: { ...old.envelope, version: 2 },
      body: { ...old.body, pages: [{ ...first, text: { ...first.text,
        en: { ...first.text.en, body: 'NEW UNSEEN WORDS' } } },
      ...rest] } } };
    const runs = [{ role: 'copywriter', kind: 'make' },
      { role: 'creative-director', kind: 'sign-off', status: 'signed-off' }];
    await filing(w, file, order, 'website-copy', { doc, runs },
      { row: { clientApproval: 'typed' } }, { agents: null,
        write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)) });
  } finally { await w.close(); }
  const [d] = siteDocsView(file).docs;
  assert.equal(d.state, 'waiting');
  assert.match(JSON.stringify(d.pages), /NEW UNSEEN WORDS/);
  assert.equal(d.approved.version, 1);
  assert.doesNotMatch(JSON.stringify(d.approved.pages), /NEW UNSEEN/);
});
