// The card picture for a client's own order (LEDGER 4yh): the client's
// logo, not ours; screens only when the order has some; no card held for
// screens a business never had.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { cardRefs } from './lib/card-preview.mjs';
import { briefOf, writeTask } from './lib/card-prompt-write.mjs';
import { readerTask } from './lib/card-preview-read.mjs';
import { PNG } from './lib/preview-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-client-'));
fs.writeFileSync(path.join(dir, 'logo.png'), PNG);
const order = { brand: { kind: 'existing', logo: { file: 'logo.png' },
  colours: [] } };
const card = { firstScreen: 'A cake on a linen table.',
  look: '#111111 on #FAFAFA headline.' };

test('a client with no screens gets their logo and no screen', () => {
  const r = cardRefs(card, order, { 'brand-dir': dir });
  assert.deepEqual(r.reasons, []);
  assert.equal(path.basename(r.wmFile), 'logo.png');
  assert.deepEqual(r.screens, []);
});

test('an order with screens still needs the card to name one', () => {
  const withScreen = fs.mkdtempSync(path.join(os.tmpdir(), 'card-scr-'));
  fs.writeFileSync(path.join(withScreen, 'client-home.png'), PNG);
  const r = cardRefs(card, order, { 'brand-dir': dir,
    'screens-dir': withScreen });
  assert.match(r.reasons.join(), /names no real screen/);
});

test('the prompt and reader name the client, not MubinFlow', () => {
  const facts = { brand: 'Demo Bakery', products: [], marks: [],
    actions: ['Order'], rivals: [], footer: [] };
  const b = briefOf(card, facts, []);
  const p = writeTask(card, b);
  // no screen reference and no other business's name among the facts
  assert.equal(b.refs.length, 1);
  assert.ok(!p.slice(p.indexOf('## The card')).includes('MubinFlow'));
  assert.match(readerTask(facts), /Demo Bakery wordmark/);
});

test('a screen named by a client with none is not asked for', () => {
  const r = cardRefs({ ...card, firstScreen: 'The client home screen.' },
    order, { 'brand-dir': dir });
  assert.deepEqual([r.reasons, r.screens], [[], []]);
});
