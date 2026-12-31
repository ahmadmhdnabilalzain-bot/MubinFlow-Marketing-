// The signoff command takes the signed-in seat's client id: a client's
// order is signed by that id alone, never by a name; with none it
// signs only an order whose client is ourselves.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { madeAwaitingBrief } from './lib/made-order.mjs';
import { approvalOrder, orderOf, WORD }
  from './fixtures/site-approval-order.mjs';
import { viaFlow } from './lib/owner-sign.mjs';
import { approveSiteDocs, siteDocsView } from './lib/site-client.mjs';

const NOT_YOURS = /REFUSED sign-not-your-order: only the order's own /;
const brief = (file, ...more) => viaFlow(['signoff', file,
  'client-brief', '--typed', 'Confirmed', ...more]);
const signed = (file) => orderOf(file).signed.includes('client-brief');

test('by hand, no name and no other client signs a brief', async () => {
  const { file } = await madeAwaitingBrief();
  for (const more of [[], ['--by', 'Sara'], ['--by', 'nakhla-site'],
    ['--client', 'demo-florist'], ['--client', '']]) {
    const r = await brief(file, ...more);
    assert.equal(r.ok, false, String(more));
    assert.match(r.lines.join('\n'), NOT_YOURS);
  }
  assert.equal(signed(file), false);
  const own = await brief(file, '--client', 'nakhla-site');
  assert.equal(own.ok, true, own.lines.join('\n'));
  assert.equal(signed(file), true);
});

test('with no client id our own site is still signed', async () => {
  const { file } = await madeAwaitingBrief();
  const order = { ...orderOf(file), ownSite: true };
  fs.writeFileSync(file, JSON.stringify(order));
  const r = await brief(file);
  assert.equal(r.ok, true, r.lines.join('\n'));
});

test('a client approves their documents by their seat\'s id', async () => {
  const { file } = await approvalOrder();
  const shown = Object.fromEntries(siteDocsView(file).docs
    .map((d) => [d.artifact, d.token]));
  const act = { typed: WORD, by: 'Sara', shown };
  for (const client of [undefined, 'demo-florist']) {
    const r = await approveSiteDocs(file, { ...act, client });
    assert.equal(r.ok, false, String(client));
  }
  // the team's own papers, signed by their seats; the copy is not
  assert.deepEqual(orderOf(file).signed, ['measurement-plan',
    'website-brief', 'arabic-brand-sheet']);
  const r = await approveSiteDocs(file, { ...act,
    client: 'demo-bakery' });
  assert.deepEqual(r, { ok: true });
  assert.ok(orderOf(file).signed.includes('website-copy'));
});
