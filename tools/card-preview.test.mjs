// The card preview (LEDGER 4yg, 4yh), with recorded stand-ins (4sm):
// the prompt from the card, the references, the reader's refusal, one
// remake and the hold. Nothing is paid.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { cardPrompt, markNameOf, screenIdsOf } from './lib/card-preview.mjs';
import { parseRead, readFaults } from './lib/card-preview-read.mjs';
import { previewCard } from './lib/card-preview-run.mjs';
import { PNG } from './lib/preview-testkit.mjs';

const card = { id: 'c1', headline: 'One name. A system.',
  lead: 'Choose your system.',
  firstScreen: 'Real company fleet and client home screens rise.',
  look: '#F4F6F8 on #10151C headline. Inter with IBM Plex Sans Arabic.',
  motion: 'Still.' };
const facts = { products: ['A - One', 'A - Two'], marks: ['Live'],
  actions: ['Start Two', 'Book a demo'], rivals: ['Salesforce'],
  footer: ['DET Licence No. 1633275', '\u00a9 2026 Q'] };
const good = [card.headline, card.lead, ...facts.products,
  ...facts.actions, ...facts.footer];
const faultsOf = (extra, lines = good) => readFaults({ faults: [],
  lines: [...lines, ...extra] }, card, facts);

test('the prompt is built from the card, with no Arabic type', () => {
  assert.deepEqual(screenIdsOf(card), ['client-home', 'company-fleet']);
  const p = cardPrompt(card, facts, screenIdsOf(card), ['the lead']);
  for (const s of [card.headline, card.lead, card.firstScreen,
    'Book a demo', 'faults: the lead']) assert.ok(p.includes(s), s);
  assert.ok(!p.includes('Plex Sans Arabic'));
  assert.equal(markNameOf(card), 'mubinflow-wordmark-paper.svg');
});

test('the reader holds the lettering to the card and records', () => {
  assert.deepEqual(faultsOf([]), []);
  assert.match(faultsOf([], good.slice(1))[0], /headline .* not exact/);
  for (const [line, why] of [['AED 99', /price/], ['Smart AI', /"AI"/],
    ['Better than Salesforce', /Salesforce/],
    ['DET Licence No. 1633999', /records/], ['\u00a9 2025 Q', /records/]]) {
    assert.match(faultsOf([line]).join(), why, line);
  }
  assert.equal(parseRead('no json'), null);
});

/** A run whose reader gives `reads` in turn (the last repeats). */
async function run(reads) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'card-test-'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-files-'));
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  const sent = [];
  let n = 0;
  const d = { model: 'm',
    image: async (a) => { sent.push(a); return { png: PNG,
      costUsd: 0.1 }; },
    ask: async () => ({ costUsd: 0.01, text: JSON.stringify({ faults: [],
      lines: reads[Math.min(n++, reads.length - 1)] }) }) };
  const opts = { 'screens-dir': dir, 'brand-dir': dir };
  const row = await previewCard(card, { out, order: {}, opts, facts }, d);
  return { row, sent, dir: path.join(out, card.id) };
}

test('references go with the call; one remake fixes it', async () => {
  const r = await run([good.slice(1), good]);
  assert.equal(r.row.outcome, 'passed');
  assert.equal(r.row.rounds, 2);
  assert.deepEqual(r.sent[0].refs.map((x) => x.label), ['wordmark',
    'screen client-home', 'screen company-fleet']);
  assert.match(r.sent[1].prompt, /headline .* is missing/);
  for (const f of ['prompt.txt', 'preview.png', 'check.json']) {
    assert.ok(fs.existsSync(path.join(r.dir, f)), f);
  }
});

test('still wrong after the remake: held with its reasons', async () => {
  const r = await run([good.slice(1)]);
  assert.equal(r.row.outcome, 'held');
  assert.equal(r.sent.length, 2);
  assert.match(r.row.reasons[0], /headline/);
});
