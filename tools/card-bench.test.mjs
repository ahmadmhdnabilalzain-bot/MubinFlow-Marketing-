// On the card path the blind bench of five written concepts is replaced
// by the cards' own blind ranking and fresh read (LEDGER 4yg): the pick
// is checked against the card record. Never a skip.
import { recordMade } from './lib/picture-record.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { cardBenchProblems } from './lib/card-bench.mjs';
import { pictureFingerprint } from './lib/card-pick.mjs';

const card = { id: 'card-s-1', total: 21, scores: { reads: 5 } };
const record = { shown: ['card-s-1'], kept: [card], readerDropped: [] };

function order(rec = record) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-'));
  const pictureFile = path.join(dir, 'preview.png');
  const cards = path.join(dir, 'concept-cards.json');
  fs.writeFileSync(pictureFile, 'png');
  recordMade(pictureFile, { model: 'picture seat' });
  fs.writeFileSync(cards, JSON.stringify(rec));
  return { ownerPick: { card: { id: 'card-s-1', cards, pictureFile,
    picture: pictureFingerprint(pictureFile) } } };
}
const says = (o, words) => assert.match(
  cardBenchProblems(o).join('; '), words);

test('a shown, ranked, read card with its picture stands', () => {
  assert.deepEqual(cardBenchProblems(order()), []);
});

test('each missing piece of the card record is named', () => {
  says(order({ ...record, shown: [] }), /not among the shown/);
  says(order({ ...record, kept: [] }), /not among the kept/);
  says(order({ ...record, kept: [{ id: 'card-s-1' }] }), /blind scores/);
  says(order({ ...record, readerDropped: [{ id: 'card-s-1' }] }),
    /fresh read/);
  const gone = order();
  fs.writeFileSync(gone.ownerPick.card.pictureFile, 'other');
  says(gone, /picture/);
  const none = order();
  fs.rmSync(none.ownerPick.card.cards);
  says(none, /no card record/);
});
