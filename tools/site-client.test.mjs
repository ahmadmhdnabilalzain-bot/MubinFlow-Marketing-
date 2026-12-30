// The client's one approval of the three website documents: the version
// shown is the version signed, a second press records once, a change
// sends back that one document alone, and nothing internal is shown.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { approvalOrder, orderOf, WORD }
  from './fixtures/site-approval-order.mjs';
import { openMakeHost, docOf } from './lib/make-host.mjs';
import { file as filing } from './lib/visual-flow-filing.mjs';
import { approveSiteDocs, askDocChange, siteDocsView }
  from './lib/site-client.mjs';

const by = 'Sara';
const client = 'demo-bakery'; // the signed-in seat's id
const shownOf = (view) => Object.fromEntries(view.docs
  .map((d) => [d.artifact, d.token]));
const statusOf = async (file, artifact) => {
  const w = await openMakeHost(file, orderOf(file));
  try { return (await docOf(w, artifact)).record.envelope; }
  finally { await w.close(); }
};

test('the page holds the three, and nothing internal', async () => {
  const { file } = await approvalOrder();
  const v = siteDocsView(file);
  assert.equal(v.canApprove, true);
  assert.deepEqual(v.docs.map((d) => d.artifact), ['website-brief',
    'arabic-brand-sheet', 'website-copy']);
  assert.deepEqual(v.docs[2].pages.map((p) => p.path), ['/', '/contact']);
  assert.doesNotMatch(JSON.stringify(v),
    /reviews|selfCheck|creative-director|costUsd|openItems|claude/);
  assert.equal(v.facts[0].step, 'documents-ready');
});

test('a wrong word signs nothing', async () => {
  const { file } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  const r = await approveSiteDocs(file, { typed: 'banana', by, shown });
  assert.deepEqual(r, { ok: false, code: 'wrong-word' });
  assert.deepEqual(orderOf(file).signed, ['measurement-plan']);
});

test('a version changed since the page was opened is refused', async () => {
  const { file, order } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  const doc = JSON.parse(fs.readFileSync(order.awaiting[2].doc, 'utf8'));
  doc.body.pages[0].english += ' More.';
  fs.writeFileSync(order.awaiting[2].doc, JSON.stringify(doc));
  const r = await approveSiteDocs(file, { typed: WORD, by, client, shown });
  assert.deepEqual(r, { ok: false, code: 'changed' });
  assert.deepEqual(orderOf(file).signed, ['measurement-plan']);
});

test('one word approves the three; a double press records once',
  async () => {
    const { file } = await approvalOrder();
    const act = { typed: WORD, by, client, shown: shownOf(siteDocsView(file)) };
    const [a, b] = await Promise.all([approveSiteDocs(file, act),
      approveSiteDocs(file, act)]);
    assert.deepEqual([a.ok, b.ok], [true, true]);
    const o = orderOf(file);
    assert.equal(o.signed.length, 4);
    assert.equal(o.awaiting.length, 0);
    assert.equal(o.records.filter((r) => r.kind === 'sign-off').length, 3);
    assert.equal(siteDocsView(file).facts.at(-1).step,
      'documents-approved');
    assert.equal((await statusOf(file, 'website-copy')).clientApproval
      .name, by);
  });

test('a change sends back that one document, with the note', async () => {
  const { file } = await approvalOrder();
  const shown = shownOf(siteDocsView(file));
  const ask = { note: 'Say we deliver on Sundays.', by, shown };
  assert.deepEqual(await askDocChange(file, 'website-copy', ask),
    { ok: true });
  assert.deepEqual(await askDocChange(file, 'website-copy', ask),
    { ok: true });
  const o = orderOf(file);
  assert.equal(o.docChanges.length, 1);
  assert.deepEqual(o.awaiting.map((x) => x.artifact),
    ['website-brief', 'arabic-brand-sheet']);
  const e = await statusOf(file, 'website-copy');
  assert.equal(e.status, 'changes-requested');
  assert.match(e.openItems[0].item, /Sundays/);
  const v = siteDocsView(file);
  assert.equal(v.canApprove, false);
  assert.equal(v.docs[2].state, 'change-asked');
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
    const old = (await docOf(w, 'website-brief')).record;
    const doc = { record: { envelope: { ...old.envelope, version: 2 },
      body: { ...old.body, objective: 'NEW UNSEEN WORDS' } } };
    const runs = [{ role: 'marketing-strategist', kind: 'make' },
      { role: 'account-manager', kind: 'sign-off', status: 'signed-off' }];
    await filing(w, file, order, 'website-brief', { doc, runs },
      { row: { clientApproval: 'typed' } }, { agents: null,
        write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)) });
  } finally { await w.close(); }
  const d = siteDocsView(file).docs.find((x) =>
    x.artifact === 'website-brief');
  assert.equal(d.state, 'waiting');
  assert.match(d.text, /NEW UNSEEN WORDS/);
  assert.equal(d.approved.version, 1);
  assert.doesNotMatch(d.approved.text, /NEW UNSEEN WORDS/);
});
