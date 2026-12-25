// LEDGER 4yg step 8 and 4yo: the owner's card pick and its expansion,
// on the stored own-site order with stand-ins only (4sm).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  cardFiles, cardPickProblems, cardPickRecord, cardPictureProblems,
  recordDraft,
} from './lib/card-pick.mjs';
import {
  cardConcept, cardExpandFaults, countsOf, expandShared, pickedCard,
} from './lib/concept-expand.mjs';
import { reviewBlock } from './lib/expand-hold.mjs';
import { beforeConcept, ROOT, tempDir } from './lib/cards-test-kit.mjs';

const JOB = path.join(ROOT, 'jobs/mubinflow-ae-site');
const PICK = { ids: ['card-s-3'], words: '1 approved', fixes: {
  menu: ['Home'], banned: ['Pricing', 'Sign in'],
  noFigures: ['MubinFlow - Marketing'] } };

function copy() {
  const dir = tempDir('cards-expand-test-');
  fs.cpSync(JOB, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const order = beforeConcept(JSON.parse(fs.readFileSync(file, 'utf8')));
  delete order.conceptNotes; // the live order's note is not the fixture's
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
  const bad = cardPickProblems(order, file, { ...PICK, ids: ['card-s-4'] },
    'owner');
  assert.match(bad.join(' '), /card-s-4 was not shown/);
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
  assert.match(bad, /no invented figures beside/);
});

test('a paid expansion is held until the owner lifts 4ua', () => {
  const { order } = picked();
  assert.match(reviewBlock(order, os.tmpdir(), { reviewHold: {
    held: true, lifts: [] } }), /4ua/);
  assert.equal(reviewBlock(order, os.tmpdir(), { reviewHold: {
    held: false } }), null);
});

/** The order with one Marketing screen registered, or none. */
function withScreen(file, on) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  // the live order records its own screens: each case sets its own
  if (!on) {
    fs.writeFileSync(file, JSON.stringify({ ...order,
      screenAssets: undefined }));
    return;
  }
  const shot = path.join(path.dirname(file), 'marketing-home.png');
  fs.writeFileSync(shot, 'png');
  order.screenAssets = [{ id: 'marketing-home',
    product: 'MubinFlow - Marketing', file: shot }];
  fs.writeFileSync(file, JSON.stringify(order));
}

const told = (on) => {
  const { file, order } = picked();
  withScreen(file, on);
  const o = { ...order, screenAssets: JSON.parse(fs.readFileSync(file,
    'utf8')).screenAssets };
  const c = cardConcept(o, pickedCard(o));
  return { o, c, text: expandShared(o, c, {}, {}) };
};

test('registered Marketing screens are read, else none are claimed', () => {
  const none = told(false);
  assert.ok(!none.c.screenIds.includes('marketing-home'));
  assert.match(none.text, /Marketing: no screens are on file/);
  const has = told(true);
  assert.ok(has.c.screenIds.includes('marketing-home'));
  assert.ok(has.c.screenIds.length <= 6);
  assert.match(has.text, /real screens on file \(marketing-home\)/);
  assert.doesNotMatch(has.text, /Marketing: no screens/);
  const doc = { cardPick: { id: 'card-s-3' }, landingConcepts: [{
    ...has.c, status: 'approved',
    heroTreatment: 'MubinFlow - Marketing shows 48 leads.' }] };
  assert.match(cardExpandFaults(has.o, doc).join(' '), /invented figures/);
});

test('a registered screen with no file is refused, never ignored', () => {
  const { order } = picked();
  const o = { ...order, screenAssets: [{ id: 'm', product: 'x',
    file: 'no-such.png' }] };
  assert.throws(() => cardConcept(o, pickedCard(o)), /needs id, product/);
});

for (const on of [false, true]) test(`the rehearsal files the one picked `
  + `concept (Marketing screens: ${on})`, () => {
  const { file } = copy();
  withScreen(file, on);
  const pick = path.join(path.dirname(file), 'pick.json');
  fs.writeFileSync(pick, JSON.stringify(JSON.parse(fs.readFileSync(
    path.join(JOB, 'docs/card-pick.json'), 'utf8'))));
  // the rehearsal keeps its folder for its user: here it is the test's
  const env = { ...process.env, TMPDIR: tempDir('cards-expand-run-') };
  const flow = (...a) => execFileSync('node', ['--import', 'tsx',
    'tools/visual-flow.mjs', ...a], { cwd: ROOT, encoding: 'utf8', env });
  // the owner's filed pick is of a picture that failed its check: shown
  // only as the lead's recorded draft, never as a pass (4yg)
  const id = JSON.parse(fs.readFileSync(pick, 'utf8')).ids[0];
  assert.throws(() => flow('owner-pick', file, pick, '--by', 'owner'),
    (e) => /did not pass its check/.test(`${e.stdout}${e.stderr}`));
  assert.equal(recordDraft(cardFiles(file, id).picture, 'lead',
    '2026-12-24T00:00:00Z').outcome, 'draft');
  flow('owner-pick', file, pick, '--by', 'owner');
  const out = flow('cards-expand', file, '--rehearse');
  assert.match(out, /RECORDED website-concept make/);
});
