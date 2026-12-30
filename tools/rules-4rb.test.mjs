// LEDGER 4rb: every order's vision is big and ambitious, whatever the
// client's size; nothing frames a client as small or lowers the bar.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ambitionOf, conceptAmbitionFaults, readAmbitionFaults, sizeFaults,
} from './lib/ambition-gate.mjs';
import { wordNotes } from './lib/word-notes.mjs';
import { makeTodo } from './lib/make-text.mjs';
import { conceptShared } from './lib/make-concept.mjs';
import { orderContext } from './lib/order-context.mjs';

const REAL = `${LIVE}/docs/`;
const GOOD = 'Ambition: to be the system every UAE sector runs on, the '
  + 'region\'s best-made business software, in Arabic and English.\n\n'
  + '1. Category: base technology.\n'
  + '3. To whom: an owner of a small or mid-sized UAE business.\n\n'
  + 'S1 The work must make true that a visitor sees a leading system.\n'
  + 'S2 The work must make true that the Arabic site leads.\n'
  + 'S3 The work must make true that the look is world class.\n\n'
  + 'Checks after writing: honest about what is live.';

test('4rb, 5br: a small, simple system is noted for the reader, not '
  + 'refused by the word', () => {
    const bad = GOOD.replace('to be the system every UAE sector runs on',
      'MubinFlow is a small, simple system');
    assert.deepEqual(readAmbitionFaults(bad), []);
    assert.ok(wordNotes(bad, ['website'])
      .some((n) => /small, simple system/.test(n.word)));
    assert.ok(sizeFaults('The client is just a small shop.').length > 0);
    assert.ok(sizeFaults('نظام بسيط للشركات').length > 0);
  });

test('4rb: lowering the bar is caught, buyer size is allowed', () => {
  assert.ok(sizeFaults('Good enough for a small client.').length > 0);
  assert.ok(sizeFaults('They do not need premium work.').length > 0);
  assert.deepEqual(sizeFaults('3. To whom: owners of small businesses.'),
    []);
  assert.deepEqual(sizeFaults('Built for small businesses, built big.'),
    []);
  assert.deepEqual(readAmbitionFaults(GOOD), []);
});

test('4rb: a read with no Ambition section is refused', () => {
  const bare = GOOD.replace(/^Ambition:[^\n]*\n\n/, '');
  assert.equal(ambitionOf(bare), '');
  assert.match(readAmbitionFaults(bare)[0], /no Ambition section/);
  assert.match(ambitionOf(GOOD), /every UAE sector/);
});

test('4rb: the real mubinflow.ae business read, remade, passes', () => {
  const t = fs.readFileSync(`${REAL}business-read.md`, 'utf8');
  assert.match(ambitionOf(t), /massive, multi-sector/);
  assert.deepEqual(readAmbitionFaults(t), []);
});

test('4rb, 5br: mostly guardrail statements are noted to the reader', () => {
  const g = 'Ambition: the best business system in the region, led by '
    + 'Arabic.\n\nS1 You approve every step.\nS2 Honest about what is '
    + 'live.\nS3 See the cost of each piece.\nS4 A calm premium look.';
  assert.deepEqual(readAmbitionFaults(g), []);
  assert.ok(wordNotes(g, ['website'])
    .some((n) => /guardrail/.test(n.why) && /You approve/.test(n.word)));
});

const heads = (h, extra = {}) => ({ landingConcepts: h.map((headline, i) =>
  ({ id: `c${i}`, status: 'approved', headline, message: 'm', ...extra })) });

test('4rb: a concept set of process headlines is refused', () => {
  const flat = heads(['Approved.', 'Live means live', 'You approve every '
    + 'piece', 'One system for UAE sectors', 'Quiet by design']);
  assert.ok(conceptAmbitionFaults(flat).some((x) => /headlines/.test(x)));
  const big = heads(['Every UAE sector, one system', 'Built in Arabic '
    + 'first', 'The region\'s business software', 'Run the whole company',
  'Made for the next decade']);
  assert.deepEqual(conceptAmbitionFaults(big), []);
});

test('4rb: a concept that frames the client as small is refused', () => {
  const b = heads(['Every UAE sector, one system', 'Built for the '
    + 'region', 'Run the company'], { centralIdea: 'A simple, modest '
    + 'site for a small company' });
  assert.ok(conceptAmbitionFaults(b).some((x) => /centralIdea/.test(x)));
});

// frozen: the order's live document moves on to better concepts
test('4rb: the older concept set of the mubinflow.ae order is refused', () => {
  const d = JSON.parse(fs.readFileSync('tools/fixtures/concept-set-4rb.json',
    'utf8'));
  const f = conceptAmbitionFaults(d);
  assert.ok(f.some((x) => /headlines are process/.test(x)), f.join('\n'));
});

test('4rb: the read writer is told Ambition first, checks after', () => {
  const w = makeTodo('business-read');
  assert.match(w, /first section[^.]*`Ambition:`/);
  assert.match(w, /Buyer size is a fact about the audience/);
  assert.match(w, /`Checks after writing:`/);
  assert.match(makeTodo('read-review'), /no `Ambition:` section/);
});

test('4rb: concept writers get the Ambition first and the rule', () => {
  assert.match(conceptShared([], 0, {}, {}, ''), /Start from its Ambition/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '4rb-'));
  const file = `${dir}/read.md`;
  fs.writeFileSync(file, GOOD);
  const order = { businessRead: { file }, intake: { kind: 'stand-in' } };
  const ctx = orderContext(order);
  assert.ok(ctx.indexOf('Ambition (the creative brief, first')
    < ctx.indexOf('Business read:'));
  assert.match(ctx, /every UAE sector runs on/);
});

test('4rb: the gate is wired into the read and the concept checks', () => {
  const read = fs.readFileSync('tools/lib/make-read.mjs', 'utf8');
  // the concept step's gates are one list of data (am-40), which
  // tools/lib/concept-gates.mjs runs whole
  const gates = fs.readFileSync('tools/lib/gate-rules-concept.mjs', 'utf8');
  const runs = fs.readFileSync('tools/lib/concept-gates.mjs', 'utf8');
  assert.match(read, /\.\.\.readAmbitionFaults\(t\)/);
  // the concept gate is a rule the reader judges, not a word run (5br)
  assert.match(gates, /id: 'ambition', ledger: '4rb', by: 'host'/);
  assert.match(runs, /gateFaults\(ART,/);
});

test('4rb: the order\'s live concept document passes the rule', () => {
  const d = JSON.parse(fs.readFileSync(`${REAL}website-concept.json`,
    'utf8'));
  assert.deepEqual(conceptAmbitionFaults(d.body), []);
});
