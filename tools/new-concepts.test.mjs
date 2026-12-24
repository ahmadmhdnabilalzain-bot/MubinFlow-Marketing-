// A new concept round (the owner: build the concepts again): the signed
// round and what was made on it move to `superseded`, the old pick is
// kept as history, and the flow can then make both again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { newConceptsCommand } from './lib/visual-flow-new-concepts.mjs';
import { existsProblems } from './lib/make-rules.mjs';
import { readOrderFile, writeOrderFile } from './lib/hand-edit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'round-'));
fs.cpSync('jobs/mubinflow-ae-site', dir, { recursive: true });
const file = path.join(dir, 'order.json');
const deps = { read: readOrderFile, write: writeOrderFile };
const run = (opts) => newConceptsCommand(file, opts, deps);
const NEW = ['council-record', 'website-concept'];

test('no words of the owner, no new round', async () => {
  const before = fs.readFileSync(file, 'utf8');
  await run({ by: 'owner' });
  assert.equal(process.exitCode, 1);
  process.exitCode = 0;
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

test('the signed round is set aside and can be made again', async () => {
  const order = readOrderFile(file);
  const card = order.ownerPick.ids[0];
  await run({ by: 'owner', said: 'start building the concepts' });
  const now = readOrderFile(file);
  for (const a of NEW) assert.deepEqual(existsProblems(now, a), [], a);
  assert.equal(now.ownerPick, undefined);
  assert.equal(now.councilRun, undefined);
  assert.equal(now.pastPicks.at(-1).ids[0], card);
  assert.equal(now.pastPicks.at(-1).replacedBy.said,
    'start building the concepts');
  assert.ok(now.signed.includes('assessment-website'));
  assert.ok(fs.readdirSync(path.join(dir, 'superseded'))
    .some((f) => f.endsWith('website-concept.records.json')));
});

test('the signed brief stays signed through a new round', async () => {
  const now = readOrderFile(file);
  const before = readOrderFile('jobs/mubinflow-ae-site/order.json');
  assert.equal(now.signed.includes('client-brief'),
    before.signed.includes('client-brief'));
  assert.deepEqual(now.records.filter((r) => r.artifact === 'client-brief'),
    before.records.filter((r) => r.artifact === 'client-brief'));
});
