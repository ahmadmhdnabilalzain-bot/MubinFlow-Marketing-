import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { bookFromFolder, briefWith, confirmFact, keepReading, liveFacts,
  liveWishes, readBook, removeLine, wishContext }
  from './lib/client-wishes.mjs';
import { lessonContext } from './lib/lesson-context.mjs';
import { readComment } from './lib/comment-reading.mjs';
import { judgeWishes, refuseByWishes, wishFaults }
  from './lib/wish-checks.mjs';
import { memory } from './lib/comment-kit.mjs';
import { openRows } from './lib/held-rows.mjs';

const META = { words: 'raw words', at: '2026-12-22T10:00:00Z',
  piece: 'p1', order: 'o1', service: 'social' };
const read = (wishes, facts = []) => ({ wishes, facts });
const SEE = { say: 'Never use the word see.', ban: ['see'], replaces: [] };

test('a wish is kept with the client\'s words, date and piece', async () => {
  const r = memory();
  await keepReading(r, 'c', read([SEE]), META);
  const [w] = liveWishes(await readBook(r, 'c'));
  assert.equal(w.words, 'raw words');
  assert.equal(w.piece, 'p1');
  assert.equal(w.at, META.at);
});

test('a newer wish wins over the one it contradicts', async () => {
  const r = memory();
  const { wishes } = await keepReading(r, 'c',
    read([{ say: 'Keep it formal.', replaces: [] }]), META);
  const id = wishes[0].wish.id;
  const next = await keepReading(r, 'c',
    read([{ say: 'Keep it casual.', replaces: [id] }]), META);
  assert.deepEqual(next.wishes[0].older.map((o) => o.say),
    ['Keep it formal.']);
  assert.deepEqual(liveWishes(await readBook(r, 'c')).map((w) => w.say),
    ['Keep it casual.']);
});

test('a removed line never applies again', async () => {
  const r = memory();
  const { wishes } = await keepReading(r, 'c', read([SEE]), META);
  assert.ok(await removeLine(r, 'c', wishes[0].wish.id, META.at));
  const book = await readBook(r, 'c');
  assert.deepEqual(liveWishes(book), []);
  assert.equal(wishContext(book), '');
});

test('a fact reaches the brief only once confirmed', async () => {
  const r = memory();
  const { facts } = await keepReading(r, 'c',
    read([], ['They sell to brokers.']), META);
  assert.equal(briefWith({}, await readBook(r, 'c')).facts, undefined);
  await confirmFact(r, 'c', facts[0].id, META.at);
  const brief = briefWith({}, await readBook(r, 'c'));
  assert.equal(brief.facts.fromClient[0].say, 'They sell to brokers.');
  assert.equal(liveFacts(await readBook(r, 'c')).length, 1);
});

test('every seat reads the wishes and the language wish', async () => {
  const r = memory();
  await keepReading(r, 'c', read([{ say: 'Always English.',
    languages: ['en'], replaces: [] }]), META);
  const brief = briefWith({ languages: ['en', 'ar'] },
    await readBook(r, 'c'));
  assert.deepEqual(brief.standingWishes, ['Always English.']);
  assert.deepEqual(brief.languages, ['en']);
});

test('the tools read the same book from the service folder', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wish-'));
  const dir = path.join(root, 'service', 'client-wishes');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'demo-co.json'), JSON.stringify({
    value: { version: 1, wishes: [{ say: 'Keep it short.' }],
      facts: [] } }));
  assert.match(wishContext(bookFromFolder(root, 'demo-co')), /short/);
  assert.deepEqual(bookFromFolder(root, 'other').wishes, []);
});

const piece = (en) => ({ caption: { en } });

test('a banned word refuses the piece, not a word holding it', () => {
  assert.equal(wishFaults([SEE], piece('Come and see it')).length, 1);
  assert.equal(wishFaults([SEE], piece('A seed plan')).length, 0);
});

test('two products kept apart refuse a piece with both', () => {
  const w = { say: 'Keep them apart.', apart: ['Payday', 'Campaign'] };
  assert.equal(wishFaults([w], piece('Payday and Campaign')).length, 1);
  assert.equal(wishFaults([w], piece('Payday only')).length, 0);
});

test('no Arabic wish refuses Arabic words', () => {
  const w = { say: 'English only.', languages: ['en'] };
  assert.equal(wishFaults([w], { caption: { ar: 'مرحبا' } }).length, 1);
});

const ask = (text) => async () => ({ text });

test('the judge refuses a numbered breach and an empty answer', async () => {
  const wishes = [{ say: 'Nothing silly.' }];
  const found = await judgeWishes({ ask: ask(
    '{"broken":[{"n":1,"why":"a dancing key"}]}'), wishes,
  piece: piece('x') });
  assert.match(found[0], /dancing key/);
  const none = await judgeWishes({ ask: ask('no idea'), wishes,
    piece: piece('x') });
  assert.equal(none, undefined);
});

test('an empty answer: the piece is not shown, one row names it', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wish-none-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'J-1' }));
  let shown;
  await assert.rejects(async () => {
    shown = await refuseByWishes({ ask: ask('no idea'),
      wishes: [{ say: 'Nothing silly.' }], piece: piece('x'),
      file: path.join(dir, 'people', 'wishes.json'), job: 'J-1', of: 'p1' });
  });
  // no list of breaches came back, so nothing may call the piece clear
  assert.equal(shown, undefined);
  assert.deepEqual(openRows(order, 'J-1').map((r) => [r.matter, r.seat,
    r.to]), [['wish-judge/p1', 'creative-director', 'account-manager']]);
});

test('the judge is not paid for a piece code refuses', async () => {
  let asked = 0;
  await refuseByWishes({ ask: async () => { asked++; return {}; },
    wishes: [SEE], piece: piece('see') });
  assert.equal(asked, 0);
});

test('a website order reads the open lessons of its service', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-'));
  const dir = path.join(root, 'service', 'marketing-lesson');
  fs.mkdirSync(dir, { recursive: true });
  const row = (id, service, repeats, status = 'proposed') => fs
    .writeFileSync(path.join(dir, `${id}.json`), JSON.stringify({ value: {
      service, lesson: { rule: `Do ${id}.`, repeats, status } } }));
  row('once', 'website', 0);
  row('often', 'website', 3);
  row('social', 'social', 9);
  row('mended', 'website', 9, 'approved');
  const line = lessonContext(root, 'website');
  assert.match(line, /\["Do often\.","Do once\."\]/);
  assert.equal(lessonContext(root, 'logo'), '');
});

test('a reader answer that says nothing is no reading', async () => {
  for (const text of ['{}', '{"error":"I cannot"}',
    '{"changes_piece":"false"}', '{"changes_piece":"no","wishes":"x"}']) {
    await assert.rejects(readComment({ ask: ask(text), model: 'm',
      comment: 'No more puns, please.', piece: {}, told: {} }),
    /gave no answer/, text);
  }
});
