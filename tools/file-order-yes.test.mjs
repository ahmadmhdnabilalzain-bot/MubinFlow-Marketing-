// A make for a client is refused without that client's own yes to the
// brief. An order given as a file carries the yes as `briefYes`: who,
// when and which brief version. The signoff command writes it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ownerSign } from './lib/owner-sign.mjs';
import { madeAwaitingBrief, madeOrder } from './lib/made-order.mjs';
import { docOf, openMakeHost } from './lib/make-util.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** Files a document built on the brief of that version. */
async function cite(file, version, yes) {
  const order = { ...read(file), ...(yes ? { briefYes: yes } : {}) };
  const w = await openMakeHost(file, order);
  try {
    if (!await docOf(w, 'client-brief', version)) {
      const one = (await docOf(w, 'client-brief', 1)).record;
      const made = await w.store.create(w.client, 'document', { ...one,
        envelope: { ...one.envelope, version } });
      assert.equal(made.ok, true, made.message);
    }
    const site = read(path.join(path.dirname(file),
      'docs/assessment-website.json'));
    const { release: _r, clientApproval: _a, ...envelope } = site.envelope;
    return await w.store.create(w.client, 'document', { client: w.client,
      body: site.body, envelope: { ...envelope, client: w.client,
        version: 70 + version,
        builtFrom: [{ artifact: 'client-brief', version }] } });
  } finally { await w.close(); }
}

const YES = { by: 'Noor', at: '2026-12-22T09:00:00.000Z', version: 1 };

test('without the client\'s yes the brief cannot be built on', async () => {
  const { file } = await madeAwaitingBrief();
  const r = await cite(file, 1);
  assert.equal(r.ok, false);
  assert.match(r.message, /no yes to its brief is on file/);
});

test('with the yes on the order it can', async () => {
  const { file } = await madeAwaitingBrief();
  const r = await cite(file, 1, YES);
  assert.equal(r.ok, true, r.message);
});

test('a yes older than the cited brief is refused', async () => {
  const { file } = await madeAwaitingBrief();
  const r = await cite(file, 2, YES);
  assert.equal(r.ok, false);
  assert.match(r.message, /said yes to v1, not to v2/);
});

test('a yes with a field missing is refused in words', async () => {
  const { file } = await madeAwaitingBrief();
  await assert.rejects(cite(file, 1, { by: 'Noor', version: 1 }),
    /briefYes needs who \(by\), when \(at\) and the brief version/);
});

test('the typed signoff writes the yes on the order', async () => {
  const { file } = await madeAwaitingBrief();
  const r = await ownerSign(file, { typed: 'Confirmed', by: 'Noor',
    client: 'nakhla-site' });
  assert.equal(r.ok, true, r.lines.join('\n'));
  const { at, ...yes } = read(file).briefYes;
  assert.deepEqual(yes, { by: 'Noor', version: 1 });
  assert.ok(Date.parse(at));
  assert.equal((await cite(file, 1)).ok, true);
});

// A sold order's brief is made in the host's store: the order file only
// holds it on record. Its first document stopped, "not on file".
test('a brief on the order\'s records is on file in its own store',
  async () => {
    const { file, order } = madeOrder();
    fs.rmSync(`${file}.store`, { recursive: true, force: true });
    const doc = path.join(path.dirname(file), 'docs/client-brief.json');
    const sold = { ...order, briefYes: YES,
      records: [{ artifact: 'client-brief', files: [doc] }] };
    for (const opened of ['first', 'second']) {
      const w = await openMakeHost(file, sold);
      try {
        const held = await w.store.list(w.client, 'document',
          (d) => d.envelope.artifact === 'client-brief');
        assert.equal(held.records.length, 1, opened);
      } finally { await w.close(); }
    }
    const r = await cite(file, 1, YES);
    assert.equal(r.ok, true, r.message);
  });
