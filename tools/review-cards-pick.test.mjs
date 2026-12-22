// Review of W-CARDS-4: the concept that is signed is the picked card's.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { signoffCommand } from './lib/make-signoff.mjs';
import { conceptDocFaults, repickFaults } from './lib/concept-set.mjs';
import { refusals } from './visual-flow.mjs';

const card = (id) => ({
  ownerPick: { card: { id, pictureFile: 'none' } }, records: [],
  signed: [], job: 'agency-only' });
const doc = (...ids) => ({ body: { landingConcepts: ids.map((id) =>
  ({ id })) } });

test('a concept of another card is not the picked concept', () => {
  assert.deepEqual(conceptDocFaults(card('b'), doc('b').body), []);
  assert.match(conceptDocFaults(card('b'), doc('a').body)[0], /card b/);
  assert.match(conceptDocFaults(card('b'), doc('b', 'a').body)[0],
    /card b/);
  assert.deepEqual(conceptDocFaults({}, doc('a').body), []);
});

test('the step sign-off refuses the other card\'s concept', () => {
  const rec = { artifact: 'website-concept', kind: 'sign-off',
    role: 'creative-director', points: [] };
  const bad = refusals(card('b'), rec, doc('a'), [], null, {});
  assert.ok(bad.some((b) => /picked card b/.test(b)), bad.join('\n'));
});

test('a card is not picked over five concepts already signed', () => {
  const five = { signed: ['website-concept'] };
  assert.equal(repickFaults(five, 'card-a').length, 1);
  assert.deepEqual(repickFaults({ signed: [] }, 'card-a'), []);
});

test('the typed sign-off refuses the other card\'s concept', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-cards-'));
  const file = path.join(dir, 'concept.json');
  fs.writeFileSync(file, JSON.stringify(doc('a')));
  const order = { ...card('b'), client: 'c', awaiting: [{ artifact:
    'website-concept', version: 1, doc: file }] };
  let wrote = 0;
  const lines = [];
  const log = console.log;
  const code = process.exitCode;
  console.log = (s) => lines.push(s);
  try {
    // the order file sits beside its waiting document
    await signoffCommand(path.join(dir, 'o.json'), 'website-concept',
      { typed: 'no' },
      { read: () => order, write: () => { wrote += 1; }, agents: [] });
  } finally { console.log = log; process.exitCode = code; }
  assert.match(lines.join('\n'), /picked card b/);
  assert.equal(wrote, 0);
});
