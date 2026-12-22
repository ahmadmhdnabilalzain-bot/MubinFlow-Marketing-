// The rehearsal writer takes a pick made on the client's own page, which
// carries no owner fixes (LEDGER 4yg).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { standInBody } from './lib/cards-expand-standin.mjs';

const concept = { id: 'card-s-1', centralIdea: 'The work first.',
  headline: 'See the work', screenIds: [] };

/** A brief with one product in stock. */
function brief() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sb-')),
    'client-brief.json');
  fs.writeFileSync(file, JSON.stringify({ body: { offerAndSalesProcess: {
    heroStock: [{ product: 'Demo - Bookings', inStock: true }] } } }));
  return { artifact: 'client-brief', files: [file] };
}

test('a pick with no fixes is written out', () => {
  const order = { job: 'client', client: 'demo', records: [brief()],
    ownerPick: { card: { id: 'card-s-1', fixes: {} } } };
  const body = standInBody(order, concept, {});
  assert.equal(body.cardPick.id, 'card-s-1');
  assert.deepEqual(body.conceptReview, { job: 'client',
    shownToClient: false });
});
