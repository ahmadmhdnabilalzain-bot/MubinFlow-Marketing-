// The Arabic brand sheet against its checklists: what code can fill.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { arabicSheet } from './lib/site-sheet-doc.mjs';
import { sheetFaults } from './lib/site-sheet-checks.mjs';

const FACTS = { client: 'Demo', live: ['Demo Box'], versions: {},
  concept: { headline: { en: 'Built well.', ar: 'بنيناه جيدا.' } } };
const gated = [];
const made = async () => (await arabicSheet({ client: 'demo' }, FACTS, {
  cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')),
  seat: async () => { throw new Error('no seat is needed'); },
  pageGate: async (lines, step) => {
    gated.push(step);
    return { approved: true, lines };
  } })).document;

test('the sample line carries no claim, has a gloss, is gated', async () => {
  const [web] = (await made()).body.register.channels;
  assert.notEqual(web.sampleLine, FACTS.concept.headline.ar);
  assert.match(web.whereAndWhy, /Sample line in English: "/);
  assert.ok(gated.includes('sheet-sample'));
});

test('a mixed audience, other channels, no placeholder', async () => {
  const { body, envelope } = await made();
  assert.match(body.register.addressRule, /mixed audience/);
  assert.doesNotMatch(JSON.stringify(body.numbersAndFormats), /000 0000/);
  assert.match(JSON.stringify(envelope.openItems), /Social and e-mail/);
});

test('the free check refuses each hole', async () => {
  const doc = await made();
  assert.deepEqual(sheetFaults(doc.body), []);
  for (const [cut, what] of [
    [(b) => { b.register.channels[0].whereAndWhy = 'All.'; }, /gloss/],
    [(b) => { b.register.addressRule = 'Plural.'; }, /mixed/],
    [(b) => { b.numbersAndFormats.formats[3].written = '+971 4 000 0000'; },
      /placeholder/]]) {
    const b = structuredClone(doc.body);
    cut(b);
    assert.match(sheetFaults(b).join(), what);
  }
});
