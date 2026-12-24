// The cast is written fields (who, sex, age, dress): a missing one is
// asked of the seat once, never guessed from the scene's prose, and a
// man and a woman of one job are two people, cast once each.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { castFor } from './lib/cast-of.mjs';
import { bibleOf, personOnFile } from './lib/people-cast.mjs';
import { characterOf, DRESS } from './lib/social-people.mjs';
import { personOf } from './lib/people-casting.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cf-'));
const who = characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character;
const HIM = { who: 'the baker', sex: 'man', age: 50, dress: 'smart-modest' };
const HER = { who: 'the client', sex: 'woman', age: 31, dress: 'headscarf' };
const seat = (a, log) => async (c) => (log.push(c.task),
  { text: JSON.stringify(a) });

for (const [main, other] of [[HIM, 'a woman colleague in a headscarf'],
  [HER, 'a man beside her, he points']]) {
  test(`the ${main.sex} stays the main person beside ${other}`, async () => {
    const log = [];
    const scene = `The main person counts stock while ${other} waits.`;
    const c = await castFor({ character: who, scene, fields: main,
      ask: seat({}, log) });
    assert.equal(log.length, 0, 'every field written: nothing asked');
    const bible = bibleOf(c, scene);
    assert.equal(bible.who, main.sex);
    assert.equal(bible.age, main.age);
    assert.match(c.sheet, new RegExp(`adult ${main.sex} aged ${main.age}`));
    assert.ok(c.sheet.includes(DRESS[main.dress]));
  });
}

test('a missing field is asked once and written ones are kept', async () => {
  const dir = tmp();
  const log = [];
  const ask = seat({ ...HER, sex: 'man', age: 44, dress: 'smart-modest' }, log);
  const args = { character: who, scene: 'At the counter', dir, ask,
    fields: { dress: 'apron' } };
  const a = await castFor(args);
  const b = await castFor(args);
  assert.equal(log.length, 1);
  assert.match(log[0], /keep exactly: \{"dress":"apron"\}/);
  assert.deepEqual([a.sex, a.dress, a.id], ['man', 'apron', b.id]);
  fs.rmSync(dir, { recursive: true });
});

test('nothing is guessed: no answer is no cast', async () => {
  await assert.rejects(castFor({ character: who, scene: 'she waits',
    ask: seat({}, []) }), /not stated clearly/);
  await assert.rejects(castFor({ character: who, scene: 'x',
    ask: seat({ ...HIM, age: 19 }, []) }), (e) => e.underAge);
  assert.throws(() => bibleOf(who, 'a woman, she waits'), /written fields/);
});

test('two people of one job; one person asked twice is one', async () => {
  const dir = tmp();
  const cast = (fields) => castFor({ character: who, fields, dir,
    ask: seat({}, []) });
  const [him, her, again] = await Promise.all([cast(HIM), cast(HER),
    cast({ ...HIM, age: 53 })]);
  assert.notEqual(him.id, her.id);
  assert.equal(again.id, him.id);
  assert.equal(her.sex, 'woman');
  fs.rmSync(dir, { recursive: true });
});

test('no cast id is an error, never the first folder', async () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'cast', 'x'), { recursive: true });
  assert.throws(() => personOnFile(dir), /no cast id was given/);
  await assert.rejects(personOf({ dir }, {}), /no cast id was given/);
  fs.rmSync(dir, { recursive: true });
});

test('two people of one job never share their looks', async () => {
  const { castFor } = await import('./lib/cast-of.mjs');
  const { characterOf } = await import('./lib/social-people.mjs');
  const base = characterOf({ business: 'Kestrel', order: 'o' }).character;
  const looks = [];
  for (let age = 25; age < 40; age++) {
    const p = await castFor({ character: base, fields: { who: 'owner',
      sex: 'woman', age, dress: 'headscarf' } });
    assert.doesNotMatch(p.sheet, /grey/);
    looks.push(p.sheet.replace(/^.*?aged \d+, /, ''));
  }
  assert.ok(new Set(looks).size > 3, 'looks come from the person');
});
