// The gate in the flow's real path: makeSiteDoc files no website document
// while a talk about it is not confirmed by the seat that opened it.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeSiteDoc } from './lib/make-site-docs.mjs';
import { REVIEWERS } from './lib/site-doc-frame.mjs';
import { settledSaid } from './lib/site-testkit.mjs';

const ORDER = `${LIVE}/order.json`;

const run = async (t, seat) => {
  const record = { envelope: { artifact: 'website-copy', version: 2,
    status: 'signed-off', openItems: [], ledger: [],
    reviews: REVIEWERS['website-copy']
      .map((by) => ({ by, verdict: 'agree' })) } };
  const w = { client: 'demo', store: { list: async () => ({ ok: true,
    records: [{ record, version: 1 }] }) } };
  const said = [];
  t.mock.method(console, 'log', (m) => said.push(m));
  let filed = 0;
  const loop = { makeDoc: async () => ({ doc: { record, version: 1 },
    runs: [] }), file: async () => { filed += 1; } };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-gate-'));
  const order = { ...JSON.parse(fs.readFileSync(ORDER, 'utf8')),
    client: 'demo', signed: [], records: [], talks: [{
    id: 'website-copy:g1@v2', channel: 'site-return', asker: 'gulf-reader',
    to: 'copywriter', question: 'The first line.', state: 'answered',
    answer: 'Version 2: written anew.', turns: [
      { by: 'gulf-reader', kind: 'ask', text: 'The first line.' },
      { by: 'copywriter', kind: 'answer',
        text: 'Version 2: written anew.' }] }] };
  await makeSiteDoc(w, 'order.json', order, { artifact: 'website-copy',
    needs: [] }, { job: 'INT-demo' }, { file: path.join(dir, 'order.json'),
    jobsRoot: dir, write: () => {}, seat,
    loop: { reviewHold: { held: false, lifts: [] } } }, loop);
  fs.rmSync(dir, { recursive: true, force: true });
  process.exitCode = 0;
  return { filed, order, said: said.join('\n') };
};

test('a talk whose reviewer run fails holds the document back', async (t) => {
  const got = await run(t, async () => {
    throw new Error('the reviewer run failed');
  });
  assert.equal(got.filed, 0, got.said);
  assert.match(got.said, /make-run-failed: website-copy: .*run failed/);
});

test('once the reviewer confirms, the document is filed', async (t) => {
  const got = await run(t, async ({ task }) => settledSaid(task));
  assert.equal(got.filed, 1, got.said);
  assert.equal(got.order.talks[0].state, 'confirmed');
});
