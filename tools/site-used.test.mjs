// A website document built by code is handed in with its producer's own
// sentence on each document it was built from (4sm): the seat is asked,
// code writes no sentence for it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { submitBuilt } from './lib/site-doc-file.mjs';

const SAID = JSON.stringify({ 'assessment-website@1': {
  words: 'The brief puts the menu first, as it was found hidden.',
  wrong: false },
own: { wrong: false } });
const cacheDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'used-'));
const ASK = 'add to `used` your own sentence for assessment-website@1: '
  + 'what you took from it, or `wrong` true and what is wrong';

/** A store that holds the assessment and a host that asks for rows. */
function host(sent) {
  const has = (input) => input.used?.some((u) => u.words);
  return { client: 'c1', m: { marketingTaskId: () => 't1',
    marketingTodoOf: () => 'Hand in.' },
  store: { create: async () => ({ ok: true }),
    list: async () => ({ ok: true, records: [{ record: { envelope: {
      artifact: 'assessment-website', version: 1, author: 'web-developer' },
    body: { finding: 'the menu is hard to find' } } }] }) },
  tools: { forRun: () => ({ call: async (name, input) => {
    // as the host does it: the check passes, the hand-in asks
    if (name !== 'artifact_submit') {
      return { ok: true, output: { faults: [] } };
    }
    if (!has(input)) return { ok: false, message: ASK };
    sent.push(input.used);
    return { ok: true };
  } }) } };
}

test('the producer says what it took, and that is handed in', async () => {
  const sent = [];
  const asked = [];
  const seat = async (spec) => {
    asked.push(spec);
    return SAID;
  };
  const r = await submitBuilt(host(sent), 'website-brief',
    { envelope: { builtFrom: [] }, body: {} }, { job: 'j1' }, null, 0,
    { seat, cacheDir: cacheDir(), save: () => {}, jobNumber: 'J-9',
      order: { jobNumber: 'J1', talks: [] } });
  assert.deepEqual(r.faults, []);
  assert.equal(asked[0].role, 'account-manager');
  assert.match(asked[0].task, /the menu is hard to find/);
  assert.deepEqual(sent, [[{ ref: { artifact: 'assessment-website',
    version: 1 }, words:
    'The brief puts the menu first, as it was found hidden.' }]]);
});

test('a crash between answer and submit: still one call', async () => {
  const sent = [];
  let calls = 0;
  const seat = async () => { calls += 1; return SAID; };
  const dir = cacheDir();
  const dies = host(sent);
  const forRun = dies.tools.forRun;
  dies.tools = { forRun: (r) => ({ call: async (name, input) => {
    if (name === 'artifact_submit' && input.used) {
      throw new Error('the process died');
    }
    return forRun(r).call(name, input);
  } }) };
  const go = (h) => submitBuilt(h, 'website-brief',
    { envelope: { builtFrom: [] }, body: {} }, { job: 'j1' }, null, 0,
    { seat, cacheDir: dir, save: () => {}, jobNumber: 'J-9',
      order: { jobNumber: 'J1', talks: [] } });
  await assert.rejects(go(dies), /the process died/);
  assert.deepEqual((await go(host(sent))).faults, []);
  assert.equal(calls, 1);
  assert.equal(sent.length, 1);
});

test('a seat that gives no sentence leaves the document unfiled',
  async () => {
    const sent = [];
    const r = await submitBuilt(host(sent), 'website-brief',
      { envelope: { builtFrom: [] }, body: {} }, { job: 'j1' }, null, 0,
      { seat: async () => '{}', cacheDir: cacheDir(),
        order: { jobNumber: 'J1', talks: [] }, jobNumber: 'J-9',
        save: () => {} });
    assert.match(r.faults.join(), /no sentence/);
    assert.equal(sent.length, 0);
  });
