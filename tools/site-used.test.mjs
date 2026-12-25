// A website document built by code is handed in with its producer's own
// sentence on each document it was built from (4sm): the seat is asked,
// code writes no sentence for it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { submitBuilt } from './lib/site-doc-file.mjs';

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
      artifact: 'assessment-website', version: 1 },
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
    return JSON.stringify({ 'assessment-website@1': {
      words: 'The brief puts the menu first, as it was found hidden.' } });
  };
  const r = await submitBuilt(host(sent), 'website-brief',
    { envelope: { builtFrom: [] } }, { job: 'j1' }, null, 0,
    { seat, cacheDir: cacheDir() });
  assert.deepEqual(r.faults, []);
  assert.equal(asked[0].role, 'account-manager');
  assert.match(asked[0].task, /the menu is hard to find/);
  assert.deepEqual(sent, [[{ ref: { artifact: 'assessment-website',
    version: 1 }, words:
    'The brief puts the menu first, as it was found hidden.' }]]);
});

test('a seat that gives no sentence leaves the document unfiled',
  async () => {
    const sent = [];
    await assert.rejects(submitBuilt(host(sent), 'website-brief',
      { envelope: { builtFrom: [] } }, { job: 'j1' }, null, 0,
      { seat: async () => '{}', cacheDir: cacheDir() }), /no sentence/);
    assert.equal(sent.length, 0);
  });
