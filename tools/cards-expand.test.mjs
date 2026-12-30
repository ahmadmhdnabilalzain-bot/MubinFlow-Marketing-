// LEDGER 4yg step 8 and 4yo: the owner's card pick and its expansion,
// on a made-up order with stand-ins only (4sm).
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
import { ROOT, tempDir } from './lib/cards-test-kit.mjs';
import { BOOKINGS, CARD, madeOrder, STOCK } from './lib/made-order.mjs';

function copy() {
  const { file, order } = madeOrder();
  return { file, order };
}
const picked = () => {
  const { file, order, pick } = madeOrder();
  return { file, order: { ...order, ownerPick: cardPickRecord(file, pick,
    'owner', '2026-12-21T00:00:00Z') } };
};

test('a pick of a card that was not shown is refused', () => {
  const { file, order, pick: PICK } = madeOrder();
  const bad = cardPickProblems(order, file, { ...PICK, ids: ['card-s-9'] },
    'owner');
  assert.match(bad.join(' '), /card-s-9 was not shown/);
  assert.deepEqual(cardPickProblems(order, file, PICK, 'owner'), []);
  assert.match(cardPickProblems(order, file, { ids: PICK.ids }, 'owner')
    .join(' '), /owner's words/);
});

test('the pick keeps the words and the picture fingerprint', () => {
  const { order } = picked();
  assert.equal(order.ownerPick.words, 'Take the first');
  assert.match(order.ownerPick.card.picture, /^sha256:[0-9a-f]{64}$/);
  assert.deepEqual(cardPictureProblems(order), []);
  assert.deepEqual(countsOf(order), { written: 1, approved: 1 });
  assert.deepEqual(countsOf({}), { written: 8, approved: 5 });
  fs.appendFileSync(path.resolve(order.ownerPick.card.pictureFile), 'x');
  assert.match(cardPictureProblems(order).join(' '), /changed/);
});

test('the fixes of the pick are gated on the document', () => {
  const { order } = picked();
  const doc = (c) => ({ cardPick: { id: 'card-p-1' }, landingConcepts: [
    { id: 'card-p-1', status: 'approved', ...c }] });
  assert.deepEqual(cardExpandFaults(order, doc({ layout: ['Home'],
    heroTreatment: `${STOCK} by name, #12302A ground.` })),
  []);
  const bad = cardExpandFaults(order, doc({ layout: ['Prices'],
    heroTreatment: `${STOCK} shows 48 leads.` })).join(' ');
  assert.match(bad, /"Prices" is not on the brief's pages/);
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
  const shot = path.join(path.dirname(file), 'stock-screen.png');
  fs.writeFileSync(shot, 'png');
  order.screenAssets = [{ id: 'stock-screen',
    product: STOCK, file: shot }];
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

test('registered screens are read, else none are claimed', () => {
  const none = told(false);
  assert.ok(!none.c.screenIds.includes('stock-screen'));
  assert.match(none.text, /Nakhla - Stock: no screens are on file/);
  const has = told(true);
  assert.ok(has.c.screenIds.includes('stock-screen'));
  assert.ok(has.c.screenIds.length <= 6);
  assert.match(has.text, /real screens on file \(stock-screen\)/);
  assert.doesNotMatch(has.text, /Nakhla - Stock: no screens/);
  const doc = { cardPick: { id: 'card-p-1' }, landingConcepts: [{
    ...has.c, status: 'approved',
    heroTreatment: `${STOCK} shows 48 leads.` }] };
  assert.match(cardExpandFaults(has.o, doc).join(' '), /invented figures/);
});

test('a registered screen with no file is refused, never ignored', () => {
  const { order } = picked();
  const o = { ...order, screenAssets: [{ id: 'm', product: 'x',
    file: 'no-such.png' }] };
  assert.throws(() => cardConcept(o, pickedCard(o)), /needs id, product/);
});

for (const on of [false, true]) test(`the rehearsal files the one picked `
  + `concept (screens: ${on})`, () => {
  const { file } = copy();
  withScreen(file, on);
  const pick = path.join(path.dirname(file), 'pick.json');
  fs.copyFileSync(path.join(path.dirname(file), 'docs/card-pick.json'),
    pick);
  // the rehearsal keeps its folder for its user: here it is the test's
  const env = { ...process.env, TMPDIR: tempDir('cards-expand-run-') };
  const flow = (...a) => execFileSync('node', ['--import', 'tsx',
    'tools/visual-flow.mjs', ...a], { cwd: ROOT, encoding: 'utf8', env });
  // a picked picture that failed its check is shown only as the lead's
  // recorded draft, never as a pass (4yg)
  fs.writeFileSync(path.join(path.dirname(cardFiles(file, CARD).picture),
    'check.json'), JSON.stringify({ outcome: 'held',
    reasons: ['the headline is cut at 390 px'] }));
  const id = JSON.parse(fs.readFileSync(pick, 'utf8')).ids[0];
  assert.throws(() => flow('owner-pick', file, pick, '--by', 'owner'),
    (e) => /did not pass its check/.test(`${e.stdout}${e.stderr}`));
  assert.equal(recordDraft(cardFiles(file, id).picture, 'lead',
    '2026-12-24T00:00:00Z').outcome, 'draft');
  flow('owner-pick', file, pick, '--by', 'owner');
  const out = flow('cards-expand', file, '--rehearse');
  assert.match(out, /RECORDED website-concept make/);
});
