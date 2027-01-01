// A prompt that says which fields a yes and a no hold is judged by those
// fields, whatever its flag is called: the door asks for the same ones and
// takes them. Every prompt in tools/lib that says so is a row.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { pointed, turnAsked } from './lib/talk-door.mjs';
import { holds } from './lib/talk-say.mjs';
import { pointsFor } from './lib/points-testkit.mjs';
import { HAVE_ASK, RULE_ASK } from './lib/talks.mjs';
import { readAsk } from './lib/cards-drop-talk.mjs';

const LIB = path.join(import.meta.dirname, 'lib');
const PAIR = /holds\(\s*'(\w+)',\s*'(\w+)'\)/g;
// the flags a prompt names its yes or no by; `wrong` true is the no
const FLAG = /"(settled|confirmed|stands|agrees|usable|wrong)":\s*[tf]/g;
const SKIP = /test|testkit|standin|stand-in|cases|kit|probe|fake/;

const found = fs.readdirSync(LIB, { recursive: true })
  .filter((f) => f.endsWith('.mjs') && !SKIP.test(f))
  .flatMap((f) => {
    const src = fs.readFileSync(path.join(LIB, f), 'utf8')
      .replace(/['`]\s*\n?\s*\+\s*['`]/g, '');
    return [...src.matchAll(PAIR)].map((m) => ({ file: f, yes: m[1],
      no: m[2], flag: [...src.slice(Math.max(0, m.index - 700), m.index)
        .matchAll(FLAG)].at(-1)?.[1] }));
  });

const ask = (r) => `Answer one JSON object: {${r.flag
  ? `"${r.flag}": true or false, ` : ''}"words": "…"}. ${
  holds(r.yes, r.no)}`;

/** The reply with exactly the fields the prompt asks for on that side. */
const reply = (r, yes) => JSON.stringify({
  ...(r.flag ? { [r.flag]: r.flag === 'wrong' ? !yes : yes } : {}),
  words: 'My own words on it.', points: pointsFor(yes ? r.yes : r.no) });

const through = (task, text) => pointed(async () => ({ text }))({ task });

test('the prompts that say their fields are found', () => {
  assert.ok(found.length >= 15, `${found.length} rows`);
});

for (const r of found) {
  for (const yes of [true, false]) {
    test(`${r.file} ${r.flag ?? 'no flag'} ${yes ? 'yes' : 'no'}: the `
      + 'asked fields are taken', async () => {
      await assert.doesNotReject(through(ask(r), reply(r, yes)));
    });
  }
  test(`${r.file}: the door asks for no other fields`, async () => {
    let sent;
    await pointed(async (o) => { sent = o.task;
      return { text: reply(r, true) }; })({ task: ask(r) });
    const added = sent.slice(ask(r).length);
    for (const kind of [r.yes, r.no]) {
      for (const id of Object.keys(pointsFor(kind))) {
        assert.ok(added.includes(`${id}:`), `${kind} field ${id}`);
      }
    }
    assert.equal(turnAsked({ task: ask(r) }).pair.no, r.no);
  });
}

test('a no with a field missing still goes back', async () => {
  const r = { flag: 'confirmed', yes: 'approval', no: 'change' };
  const whole = JSON.parse(reply(r, false));
  delete whole.points.changes;
  await assert.rejects(through(ask(r), JSON.stringify(whole)),
    { name: 'Unpointed' });
});

// every prompt that offers a flag states what each answer to it holds
const OFFERS = /"(settled|confirmed|stands)":\s*t/g;
const SAID = /holds\(\s*'\w+'|(HAVE|RULE)_ASK\b/;

test('no prompt offers a flag without saying its fields', async () => {
  const bare = fs.readdirSync(LIB, { recursive: true })
    .filter((f) => f.endsWith('.mjs') && !SKIP.test(f)
      && f !== 'talk-door.mjs')
    .flatMap((f) => {
      const src = fs.readFileSync(path.join(LIB, f), 'utf8')
        .replace(/^\s*(\/\/|\/?\*).*$/gm, '')
        .replace(/['`]\s*\n?\s*\+\s*['`]/g, '');
      return [...src.matchAll(OFFERS)].filter((m) => !SAID.test(src.slice(
        Math.max(0, m.index - 700), m.index + 900)))
        .map((m) => `${f}: ${m[1]}`);
    });
  assert.deepEqual(bare, []);
  // and the door refuses an answer to such a prompt that holds none
  const planted = 'Answer one JSON object: {"settled":true|false}.';
  await assert.rejects(through(planted, '{"settled":true,"words":"Yes."}'),
    { name: 'Unpointed' });
});

test('the shared asks say their fields, and only one order each', () => {
  const of = (ask) => turnAsked({ task: ask }).pair;
  assert.deepEqual([of(HAVE_ASK).yes, of(HAVE_ASK).no],
    ['answer', 'question']);
  assert.deepEqual([of(RULE_ASK).yes, of(RULE_ASK).no],
    ['decision', 'decision']);
  for (const agrees of [true, false]) {
    const read = readAsk('My answer.', agrees);
    assert.deepEqual([of(read).yes, of(read).no], ['approval', 'change']);
    assert.equal(read.match(/Where yes:/g).length, 1);
  }
});

test('one entry may have its points beside it, and two may not', async () => {
  const r = { flag: 'usable', yes: 'approval', no: 'question' };
  const points = pointsFor('approval');
  const entry = { usable: true, words: 'Usable.' };
  await assert.doesNotReject(through(ask(r),
    JSON.stringify({ copy: entry, points })));
  await assert.rejects(through(ask(r),
    JSON.stringify({ copy: entry, design: entry, points })),
  { name: 'Unpointed' });
});

test('one kind for both sides is listed once', async () => {
  let sent;
  await pointed(async (o) => { sent = o.task;
    return { text: reply({ flag: 'stands', yes: 'decision', no: 'decision' },
      true) }; })({ task: RULE_ASK });
  const added = sent.slice(RULE_ASK.length);
  const [id] = Object.keys(pointsFor('decision'));
  assert.equal(added.split(`${id}:`).length - 1, 1);
});
