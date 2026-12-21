// LEDGER 4yg step 8 and 4yo: the owner's card pick and its expansion,
// on the stored own-site order with stand-ins only (4sm).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  cardPickProblems, cardPickRecord, cardPictureProblems,
} from './lib/card-pick.mjs';
import { cardExpandFaults, countsOf } from './lib/concept-expand.mjs';
import { reviewBlock } from './lib/expand-hold.mjs';
import { ROOT } from './lib/cards-test-kit.mjs';

const JOB = path.join(ROOT, 'jobs/mubinflow-ae-site');
const PICK = { ids: ['card-s-3'], words: '1 approved', fixes: {
  menu: ['Home'], banned: ['Pricing', 'Sign in'],
  noFigures: ['MubinFlow - Marketing'] } };

function copy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-expand-test-'));
  fs.cpSync(JOB, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  delete order.ownerPick;
  fs.writeFileSync(file, JSON.stringify(order));
  return { file, order };
}
const picked = () => {
  const { file, order } = copy();
  return { file, order: { ...order, ownerPick: cardPickRecord(file, PICK,
    'owner', '2026-12-21T00:00:00Z') } };
};

test('a pick of a card that was not shown is refused', () => {
  const { file, order } = copy();
  const bad = cardPickProblems(order, file, { ...PICK, ids: ['card-b-1'] },
    'owner');
  assert.match(bad.join(' '), /card-b-1 was not shown/);
  assert.deepEqual(cardPickProblems(order, file, PICK, 'owner'), []);
  assert.match(cardPickProblems(order, file, { ids: PICK.ids }, 'owner')
    .join(' '), /owner's words/);
});

test('the pick keeps the words and the picture fingerprint', () => {
  const { order } = picked();
  assert.equal(order.ownerPick.words, '1 approved');
  assert.match(order.ownerPick.card.picture, /^sha256:[0-9a-f]{64}$/);
  assert.deepEqual(cardPictureProblems(order), []);
  assert.deepEqual(countsOf(order), { written: 1, approved: 1 });
  assert.deepEqual(countsOf({}), { written: 8, approved: 5 });
  fs.appendFileSync(path.resolve(order.ownerPick.card.pictureFile), 'x');
  assert.match(cardPictureProblems(order).join(' '), /changed/);
});

test('the fixes of the pick are gated on the document', () => {
  const { order } = picked();
  const doc = (c) => ({ cardPick: { id: 'card-s-3' }, landingConcepts: [
    { id: 'card-s-3', status: 'approved', ...c }] });
  assert.deepEqual(cardExpandFaults(order, doc({ layout: ['Home'],
    heroTreatment: 'MubinFlow - Marketing by name, #10151C ground.' })),
  []);
  const bad = cardExpandFaults(order, doc({ layout: ['Pricing'],
    heroTreatment: 'MubinFlow - Marketing shows 48 leads.' })).join(' ');
  assert.match(bad, /"Pricing" is not on the brief's pages/);
  assert.match(bad, /no figures beside/);
});

test('a paid expansion is held until the owner lifts 4ua', () => {
  const { order } = picked();
  assert.match(reviewBlock(order, os.tmpdir(), { reviewHold: {
    held: true, lifts: [] } }), /4ua/);
  assert.equal(reviewBlock(order, os.tmpdir(), { reviewHold: {
    held: false } }), null);
});

test('the rehearsal files the one picked concept', () => {
  const { file } = copy();
  const pick = path.join(path.dirname(file), 'pick.json');
  fs.writeFileSync(pick, JSON.stringify(JSON.parse(fs.readFileSync(
    path.join(JOB, 'docs/card-pick.json'), 'utf8'))));
  const flow = (...a) => execFileSync('node', ['--import', 'tsx',
    'tools/visual-flow.mjs', ...a], { cwd: ROOT, encoding: 'utf8' });
  flow('owner-pick', file, pick, '--by', 'owner');
  const out = flow('cards-expand', file, '--rehearse');
  assert.match(out, /RECORDED website-concept make/);
});
