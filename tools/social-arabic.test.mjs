// LEDGER 4me: no Arabic of a social piece is kept unless the Arabic gate
// passed it, in one batched call a piece; the gate's corrections are
// what is kept; a held text stops the piece and says why.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { arabicLines, arabicPass } from './lib/social-arabic.mjs';
import { withSheet } from './lib/social-arabic-live.mjs';

const A = '\u0646\u0635';
const B = '\u0639\u0646\u0648\u0627\u0646';
const piece = () => ({ kind: 'carousel', picture: 'a desk',
  caption: { en: 'Text', ar: A },
  design: { copy: { en: { headline: 'Title' }, ar: { headline: B } },
    slides: [{ en: { body: 'Text' }, ar: { body: A } }] } });
const fresh = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ar-'));

test('every Arabic line is found, with its English beside it', () => {
  assert.deepEqual(arabicLines(piece()).map((l) => [l.id, l.en]), [
    ['caption.ar', 'Text'], ['design.copy.ar.headline', 'Title'],
    ['design.slides.0.ar.body', 'Text']]);
});

test('one call a piece, and its corrections are what is kept', async () => {
  const calls = [];
  const gate = async (lines) => { calls.push(lines.length);
    return { approved: true, lines: lines.map((l) => ({ ...l,
      ar: `${l.ar} ${B}` })), record: {} }; };
  const pass = arabicPass(gate);
  const dir = fresh();
  const w = piece();
  await pass(w, { dir, id: 'p1' });
  assert.equal(w.design.copy.ar.headline, `${B} ${B}`);
  await pass(w, { dir, id: 'p1' });
  assert.deepEqual(calls, [3], 'unchanged text is not paid for twice');
  w.caption.ar = A;
  await pass(w, { dir, id: 'p1' });
  assert.deepEqual(calls, [3, 3]);
});

test('planted: a held text is not passed, and says why', async () => {
  const pass = arabicPass(async () => ({ approved: false,
    heldBecause: 'two faults stand' }));
  await assert.rejects(pass(piece(), { dir: fresh(), id: 'p1' }),
    /Arabic is held: two faults stand/);
});

test('a piece with no Arabic calls nothing', async () => {
  const pass = arabicPass(async () => assert.fail('called'));
  await pass({ caption: { en: 'x', ar: '' } }, { dir: fresh(), id: 'p1' });
});

test('our own seats are told the signed brand sheet first', async () => {
  const seen = [];
  const seat = { seat: 'e', model: 'm',
    ask: async (t) => { seen.push(t); return 'ok'; } };
  await withSheet(seat, '{"register":"formal"}').ask('TASK');
  assert.match(seen[0], /brand sheet.*formal.*TASK$/s);
  assert.equal(withSheet(seat, ''), seat);
});
