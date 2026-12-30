// The signed copy of a document, made by the real flow: a changed, cut or
// missing copy or a moved folder costs only that one document's
// "approved", and a second yes shows the second version.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { approvalOrder, orderOf, WORD }
  from './fixtures/site-approval-order.mjs';
import { openMakeHost, docOf } from './lib/make-host.mjs';
import { file as filing } from './lib/visual-flow-filing.mjs';
import { approveSiteDocs, siteDocsView } from './lib/site-client.mjs';

const TWO = ['website-brief', 'arabic-brand-sheet'];
const shownOf = (v) => Object.fromEntries(v.docs
  .map((d) => [d.artifact, d.token]));
const yes = async (file) => {
  const r = await approveSiteDocs(file,
    { typed: WORD, by: 'Sara', client: orderOf(file).client,
      shown: shownOf(siteDocsView(file)) });
  assert.equal(r.ok, true, JSON.stringify(r));
};

/** Version `version` of both documents, filed by the flow and waiting. */
async function make(file, version) {
  for (const artifact of TWO) {
    const order = orderOf(file);
    order.businessRead = { file: 'read.md', version: 1,
      writtenBy: 'marketing-strategist', signedBy: 'account-manager' };
    const w = await openMakeHost(file, order);
    try {
      const old = (await docOf(w, artifact, version - 1)).record;
      const { clientApproval: _a, approval: _b, release: _c, ...early }
        = old.envelope;
      const envelope = { ...early, version, status: 'signed-off' };
      const doc = { envelope, body: old.body };
      const made = await w.store.create(order.client, 'document',
        { client: order.client, jobNumber: w.job, ...doc });
      assert.ok(made.ok, made.message);
      const runs = [{ role: 'marketing-strategist', kind: 'make' },
        { role: 'account-manager', kind: 'sign-off',
          status: 'signed-off' }];
      await filing(w, file, order, artifact, { doc: { record: doc },
        runs }, { row: { clientApproval: 'typed' } }, { agents: null,
        write: (f, o) => fs.writeFileSync(f, JSON.stringify(o)) });
    } finally { await w.close(); }
  }
}

/** Signed once, then a second version waiting. */
async function waiting() {
  const { file } = await approvalOrder();
  await yes(file);
  await make(file, 2);
  return file;
}
const view = (file) => Object.fromEntries(siteDocsView(file).docs
  .map((d) => [d.artifact, d]));
const copyOf = (file) => path.join(path.dirname(file),
  orderOf(file).clientApproved['website-brief'].file);
const onlyTheBriefIsLost = (file) => {
  const d = view(file);
  assert.equal(d['website-brief'].approved, undefined);
  assert.equal(d['website-brief'].approvedFault, true);
  assert.equal(d['website-brief'].state, 'waiting');
  assert.equal(d['arabic-brand-sheet'].approved.version, 1);
};

for (const [name, harm] of [
  ['a changed copy', (f) => fs.appendFileSync(copyOf(f), ' ')],
  ['a cut copy', (f) => fs.writeFileSync(copyOf(f), '{"body":')],
  ['a missing copy', (f) => fs.rmSync(copyOf(f))],
]) {
  test(`${name} costs only that document`, async () => {
    const file = await waiting();
    assert.equal(view(file)['website-brief'].approved.version, 1);
    harm(file);
    onlyTheBriefIsLost(file);
  });
}

test('a moved order folder keeps its signed copies', async () => {
  const file = await waiting();
  const home = path.dirname(file);
  const moved = `${home}-moved`;
  fs.cpSync(home, moved, { recursive: true });
  fs.rmSync(path.join(home, 'approved'), { recursive: true });
  const order = JSON.parse(fs.readFileSync(path.join(moved, 'order.json'),
    'utf8'));
  for (const a of order.awaiting) {
    a.doc = path.join(moved, path.relative(home, a.doc));
  }
  fs.writeFileSync(path.join(moved, 'order.json'), JSON.stringify(order));
  const d = view(path.join(moved, 'order.json'));
  assert.equal(d['website-brief'].approved.version, 1);
});

test('a second yes shows the second version', async () => {
  const file = await waiting();
  await yes(file);
  await make(file, 3);
  assert.equal(view(file)['website-brief'].approved.version, 2);
});
