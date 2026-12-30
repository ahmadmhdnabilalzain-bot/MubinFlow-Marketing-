// The client's one profile (LEDGER 4zp, 4zq): what the client removed
// stays removed, and no change made while a sheet is being written is
// lost.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  fileRecords, memoryRecords,
} from '../packages/worker-service/src/records.ts';
import {
  marketingDossierAdd, marketingDossierChange, marketingDossierRemove,
} from '../packages/contract/src/marketing-dossier-ops.ts';
import {
  marketingDossierFor,
} from '../packages/contract/src/marketing-dossier-read.ts';
import {
  marketingEmptyDossier,
} from '../packages/contract/src/marketing-dossier.ts';
import {
  changeDossier, readDossier, remember,
} from './lib/client-dossier.mjs';
import { fileDocument } from './lib/document-sheet.mjs';

const AT = '2026-12-22T10:00:00.000Z';
const fact = (say, ref, more = {}) => ({ area: 'difference', say,
  source: { kind: 'chat', ref }, ...more });
const says = (d) => d.facts.filter((f) => !f.removedAt && !f.replacedBy)
  .map((f) => f.say);
const add = (d, ...f) => marketingDossierAdd(d, f, AT).dossier;

test('4zq: a removed fact comes back from no automatic import', () => {
  let d = add(marketingEmptyDossier('a'), fact('Same day', 'chat one'));
  d = marketingDossierRemove(d, d.facts[0].id, AT);
  for (const ref of ['chat one', 'the signed brief', 'a form']) {
    assert.deepEqual(says(add(d, fact('same day.', ref))), [], ref);
  }
  assert.deepEqual(says(add(d, fact('Same day', 'x',
    { product: 'Bread' }))), []);
});

test('4zq: a replaced fact comes back from no automatic import', () => {
  let d = add(marketingEmptyDossier('a'), fact('Two days', 'chat'));
  d = marketingDossierChange(d, d.facts[0].id, 'One day', AT);
  assert.deepEqual(says(add(d, fact('Two days', 'the brief'))),
    ['One day']);
});

test('4zq: only a new statement by the client brings it back', () => {
  let d = add(marketingEmptyDossier('a'), fact('Same day', 'chat'));
  d = marketingDossierRemove(d, d.facts[0].id, AT);
  assert.deepEqual(says(add(d, fact('Same day', 'chat again',
    { stated: true }))), ['Same day']);
});

const folder = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prof-'));

test('4zq: two writes at once lose neither', async () => {
  for (const records of [memoryRecords(), fileRecords(folder())]) {
    await Promise.all([1, 2, 3, 4, 5, 6].map((n) =>
      remember(records, 'a', [fact(`line ${n}`, `ref ${n}`)], AT)));
    assert.equal(says(await readDossier(records, 'a')).length, 6);
  }
});

test('4zq: a removal and a refusal made while the sheet is written '
  + 'stay', async () => {
  const records = fileRecords(folder());
  await remember(records, 'a', [fact('Old line', 'chat')], AT);
  let once = false;
  const ask = async ({ role }) => {
    if (!once) {
      once = true;
      await changeDossier(records, 'a', (d) =>
        marketingDossierRemove(d, d.facts[0].id, AT));
      await remember(records, 'a', [{ area: 'refusal', say: 'No prices',
        source: { kind: 'comment', ref: 'a post' } }], AT);
    }
    return { text: role === 'client-onboarding' ? JSON.stringify({ facts:
      [{ area: 'product', say: 'It sorts post', page: 1 }] })
      // the second reader's own words that nothing is lost: marks alone
      // confirm nothing
      : '{"lost":[],"wrong":[],"leftOut":[],"words":"Nothing is lost."}' };
  };
  await fileDocument(records, 'a', { name: 'a.pdf', service: 'website',
    text: '[Page 1, text layer]\nIt sorts post.' }, { ask, now: AT });
  assert.deepEqual(says(await readDossier(records, 'a')).sort(),
    ['It sorts post', 'No prices']);
});

test('4yy: a line that speaks of the other product is not handed over',
  () => {
    const d = add(marketingEmptyDossier('a'),
      fact('Hot bread', 'x', { product: 'Bakery' }),
      fact('Trays', 'x', { product: 'Catering' }),
      { area: 'buyer', say: 'Bakery: offices. Catering: weddings.',
        source: { kind: 'chat', ref: 'c' } });
    const got = marketingDossierFor(d, { product: 'Bakery' }).facts;
    // the answer on both is divided: each product hears its own half
    assert.deepEqual(got.map((f) => f.say).sort(),
      ['Bakery: offices.', 'Hot bread']);
  });
