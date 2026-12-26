// After "does not stand" the maker gets the manager's words and the refused
// work: the take bought on the ruling carries the refused picture and its
// prompt. Real people door, stand-in seats, no model.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { characterOf } from './lib/social-people.mjs';
import { falDoor } from './lib/people-door.mjs';
import { openGate } from './lib/pre-make.mjs';
import { openRows } from './lib/held-rows.mjs';

const ORDER = 'Turn the face to the window.';
const who = { ...characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character, sex: 'woman', age: 38, dress: 'headscarf' };

/** A real door whose casting is accepted and whose scenes are refused. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refused-'));
  const writer = fakeModel({});
  const asked = [], renders = [];
  let believed = true;
  let made = 0;
  const ask = async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled(ORDER, false) };
    }
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    // the judge's own look at a take asked with nobody in it
    if (c.task.startsWith('This picture was asked with nobody')) {
      return { text: '{"settled":false,"words":"It is made.","taste":true}' };
    }
    if (c.step === 'talk') return { text: had('It looks made.') };
    asked.push(c.task);
    return writer({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) });
  };
  let uploads = [];
  const door = falDoor({ job: 'INT-ruled', dir, check: {},
    model: 'nano_banana_3', config: config(false), premake: openGate(),
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    media: { makeUpload: (_k, label, bytes) => ({ label, bytes }),
      planFalEndpoint: (_e, body, more) => {
        uploads = more.uploads;
        return { prompt: body.prompt };
      } },
    judge: async () => ({ believed, tells: [], change: 'waxy skin' }), ask,
    look: async () => ({ ok: true, youngest: 'nobody' }),
    run: async (_ctx, op) => {
      made += 1;
      const bytes = Buffer.from(`picture ${made}`);
      renders.push({ bytes, prompt: op.prompt, uploads });
      return { ok: true, files: [bytes], cost: 1 };
    } });
  const release = () => {
    const [talk] = JSON.parse(fs.readFileSync(
      path.join(dir, 'people', 'talks.json'))).filter((t) => !t.acted
      && t.turns.some((x) => x.kind === 'ruling'));
    fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
      JSON.stringify([{ talk: talk.id, by: 'A. Person', on: '2026-12-25' }]));
  };
  return { dir, door, asked, renders, release,
    refuse: () => { believed = false; } };
}

const refusedUpload = (render) => render.uploads.filter((u) =>
  u.label === 'refused-take').map((u) => String(u.bytes));

test('a released take carries the refused picture and its prompt',
  async () => {
    const w = world();
    const person = await w.door.person(who, 'a woman at a desk');
    w.refuse();
    const make = () => w.door.make({ prompt: 'a desk', ratio: '4:5',
      character: person.id });
    await assert.rejects(make());
    const before = w.renders.length;
    const last = w.renders.at(-1);
    w.release();
    w.asked.length = 0;
    await make().catch(() => {});
    assert.equal(w.renders.length, before + 1, 'one release, one take');
    assert.deepEqual(refusedUpload(w.renders.at(-1)), [String(last.bytes)]);
    const task = w.asked.find((t) => t.includes(ORDER));
    assert.ok(task, 'the writer has the manager\'s words');
    assert.ok(task.includes(last.prompt), 'and the refused prompt');
  });

test('a casting view made anew under a ruling has the refused one, with no '
  + 'take of this run to go on', async () => {
  const w = world();
  w.refuse();
  await assert.rejects(w.door.person(who, 'a woman at a desk'));
  const last = w.renders.at(-1);
  const before = w.renders.length;
  w.release();
  // another age words the bible anew: no filed take serves this run
  await w.door.person({ ...who, age: 39 }, 'a woman at a desk')
    .catch(() => {});
  const next = w.renders[before];
  assert.deepEqual(refusedUpload(next), [String(last.bytes)]);
});

test('a place made under a ruling has the refused picture', async () => {
  const w = world();
  w.refuse();
  const place = () => w.door.make({ prompt: 'an empty shop', ratio: '4:5',
    people: false });
  await assert.rejects(place());
  const last = w.renders.at(-1);
  const before = w.renders.length;
  w.release();
  await place().catch(() => {});
  assert.equal(w.renders.length, before + 1, 'one release, one take');
  assert.deepEqual(refusedUpload(w.renders.at(-1)), [String(last.bytes)]);
});

for (const [kind, more] of [['shot', {}], ['place', { people: false }]]) {
  test(`a crash between a ${kind}'s saved talk and its row: the rerun `
    + 'files the row', async () => {
    const w = world();
    const person = await w.door.person(who, 'a woman at a desk');
    w.refuse();
    const make = () => w.door.make({ prompt: 'a desk', ratio: '4:5',
      character: person.id, ...more });
    const rows = () => openRows(path.join(w.dir, 'order.json'));
    await assert.rejects(make());
    const had = rows().map((r) => r.matter);
    assert.equal(had.length, 1);
    fs.rmSync(path.join(w.dir, 'held.json'));
    const paid = w.renders.length;
    await assert.rejects(make());
    assert.deepEqual(rows().map((r) => r.matter), had);
    assert.equal(w.renders.length, paid, 'no more paid makes');
  });
}
