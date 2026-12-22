// Adults only (4zi): the word net on both lists, the reading step whose
// unclear answer is a refusal, the judge's youngest age, and the way
// round a refusal that never stops an order. No model is called.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { adultsOnly, youngWord } from './lib/people-age.mjs';
import { admit, makeReader } from './lib/people-read.mjs';
import { adultShot, EMPTY, wordsRead } from './lib/adult-shot.mjs';
import { adultsSeen, judgePeople } from './lib/people-judge.mjs';
import { AgeRefused } from './lib/people-age.mjs';
import { MINORS, THINGS } from './fixtures/adults-lists.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ad-'));

test('words that ask for someone young are refused', () => {
  for (const s of MINORS) assert.throws(() => adultsOnly(s),
    /adults only/, s);
});

test('the age of a thing is not the age of a person', () => {
  for (const s of THINGS) assert.equal(youngWord(s), undefined, s);
});

const answer = (text) => async () => ({ text });

test('the reading: fixed shape, unclear is refused, kept per prompt',
  async () => {
    let calls = 0;
    const dir = tmp();
    const read = makeReader({ dir, ask: async () => (calls += 1,
      { text: '{"people":true,"under21":false}' }) });
    await admit('a man at a counter', read);
    await admit('a man at a counter', read);
    assert.equal(calls, 1);
    await makeReader({ dir, ask: answer('no') })('a man at a counter');
    for (const bad of ['maybe', '{"people":true}', '']) {
      await assert.rejects(admit('a desk', makeReader({ ask: answer(bad) })),
        /no clear answer/, bad);
    }
    await assert.rejects(admit('a shop', makeReader({ ask: async () => {
      throw new Error('down'); } })), /no clear answer/);
    await assert.rejects(admit('ein Kind', makeReader({
      ask: answer('{"people":true,"under21":true}') })), /under 21/);
    fs.rmSync(dir, { recursive: true });
  });

test('a refusal rewrites with adults, then nobody, then an empty place',
  async () => {
    const dir = tmp();
    const seen = [];
    const got = await adultShot({ scene: 'a pupil, age 12', people: true,
      read: wordsRead, dir,
      rewrite: async (_w, how) => (how === 'adults' ? 'a youngster waves'
        : 'a quiet counter'),
      shot: async (words, people) => (seen.push([words, people]), 'ok') });
    assert.equal(got, 'ok');
    assert.deepEqual(seen, [['a quiet counter', false]]);
    const log = fs.readFileSync(path.join(dir, 'age', 'refusals.jsonl'),
      'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.deepEqual(log.map((l) => l.then), ['adults', 'nobody']);
    assert.ok(log.every((l) => l.reason));
    let last;
    await adultShot({ scene: 'a man', people: true, read: wordsRead,
      shot: async (w) => { if (w !== EMPTY) throw new AgeRefused('x');
        last = w; } });
    assert.equal(last, EMPTY);
    fs.rmSync(dir, { recursive: true });
  });

test('the judge states the youngest age; unsure or young is a no',
  async () => {
    assert.equal(adultsSeen({ youngest: 'nobody' }), true);
    assert.equal(adultsSeen({ youngest: 21 }), true);
    for (const youngest of [20, 12, undefined, 'unsure', '30']) {
      assert.equal(adultsSeen({ youngest }), false, String(youngest));
    }
    const ask = async (c) => ({ text: c.step === 'locate' ? '{"boxes":[]}'
      : '{"believed":true,"youngest":16}' });
    const v = await judgePeople({ bytes: Buffer.from('p'), ask,
      models: { find: 'a', judge: 'b' },
      cut: () => [{ name: 't.jpg', bytes: Buffer.from('t') }] });
    assert.equal(v.believed, false);
    assert.equal(v.underage, true);
  });
