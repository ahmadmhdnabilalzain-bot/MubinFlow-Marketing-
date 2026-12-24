// A new concept round (the owner: build the concepts again): the signed
// round and what was made on it move to `superseded`, the old pick is
// kept as history, and the flow can then make both again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pickedIdOf, repickFaults, withCardPick }
  from './lib/concept-set.mjs';
import { cardNext } from './lib/card-path.mjs';
import { newConceptsCommand } from './lib/visual-flow-new-concepts.mjs';
import { existsProblems } from './lib/make-rules.mjs';
import { readOrderFile, writeOrderFile } from './lib/hand-edit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'round-'));
fs.cpSync('jobs/mubinflow-ae-site', dir, { recursive: true });
const file = path.join(dir, 'order.json');
const deps = { read: readOrderFile, write: writeOrderFile };
const run = (opts) => newConceptsCommand(file, opts, deps);
const NEW = ['council-record', 'website-concept'];
// the live order moves on, so the copy is given an old round of its own
const seed = readOrderFile(file);
fs.writeFileSync(path.join(dir, 'old-concept.json'), '{"body":{}}');
writeOrderFile(file, { ...seed, councilRun: { id: 'old' },
  ownerPick: { ids: ['card-old'], by: 'owner' },
  signed: [...new Set([...seed.signed, 'website-concept'])],
  records: [...seed.records, ...NEW.map((artifact) => ({ artifact,
    version: 1, files: [path.join(dir, 'old-concept.json')] }))] });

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

test('the old round\'s app pick no longer counts once set aside', () => {
  const at = '2026-12-21T20:45:25.032Z';
  const order = { conceptPath: 'cards', picks: [{ pick: 'card-s-3', at }],
    pastPicks: [{ at, card: { id: 'card-s-3' } }] };
  assert.deepEqual(repickFaults(order, 'card-b-1'), []);
  assert.equal(pickedIdOf(order), null);
  const again = { ...order, picks: [...order.picks,
    { pick: 'card-b-1', at: '2026-12-24T11:00:00.000Z' }] };
  assert.equal(pickedIdOf(again), 'card-b-1');
});

test('a new round\'s pick replaces the set-aside pick in `picks`', () => {
  const at = '2026-12-21T20:45:25.032Z';
  const now = '2026-12-24T11:00:00.000Z';
  const order = { conceptPath: 'cards', picks: [{ pick: 'card-s-3', at }],
    pastPicks: [{ at, card: { id: 'card-s-3' } }],
    ownerPick: { card: { id: 'card-b-1' }, by: 'owner', words: 'yes',
      at: now } };
  assert.deepEqual(withCardPick(order).picks.map((p) => p.pick),
    ['card-b-1']);
});

test('with only a set-aside pick, the client\'s pick is still due', () => {
  const at = '2026-12-21T20:45:25.032Z';
  const order = { conceptPath: 'cards', picks: [{ pick: 'card-s-3', at }],
    pastPicks: [{ at, card: { id: 'card-s-3' } }],
    signed: ['concept-cards', 'card-preview'] };
  assert.equal(cardNext(order).step, 'pick');
});
