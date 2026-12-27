// The approved words on both roads to a design, from orders the journey
// itself filed: the list is never empty, and an empty one on an approved
// design is no answer, never a pass. USD 0.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { put, read, world } from './lib/build-match-testkit.mjs';
import { approvedWords, missingWords } from './lib/build-words.mjs';
import { filed, previewed } from './lib/preview-flowkit.mjs';

const OWN = new URL('../jobs/fixtures-own-site/', import.meta.url).pathname;
const CARD = 'See complete business systems built for the work you do.';

/** Our own site's card order as its journey left it, beside a built page. */
function journey(shows) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-road-'));
  for (const f of ['order.json', 'docs/concept-cards.json']) {
    put(path.join(dir, f), fs.readFileSync(path.join(OWN, f), 'utf8'));
  }
  put(path.join(dir, 'build', 'en', 'index.html'), `<!doctype html>`
    + `<meta charset="utf-8"><h1>${shows}</h1>`);
  const file = path.join(dir, 'order.json');
  return { file, order: read(file) };
}

test('card road: the journey\'s own order is held to its card', async () => {
  const good = journey(CARD);
  const { id } = good.order.ownerPick.card;
  assert.deepEqual(approvedWords(good.order, id, good.file), [CARD]);
  assert.equal(await missingWords(good.order, good.file), undefined);
  const other = journey(CARD.replace('See complete', 'See simple'));
  assert.equal(await missingWords(other.order, other.file), CARD);
});

test('concept sheet road: the list is not empty', async () => {
  const { w, ids } = await filed('words-road');
  await previewed(w);
  const words = approvedWords(read(w.file), ids[0], w.file);
  assert.ok(words.length > 0 && words.every(Boolean), JSON.stringify(words));
});

test('an approved design with no words on file cannot be said', async () => {
  const w = world();
  const order = { ...read(w.file), records: read(w.file).records
    .filter((r) => r.artifact !== 'concept-preview') };
  await assert.rejects(missingWords(order, w.file, { concept: 'c-1' }),
    /no approved headline/);
});
