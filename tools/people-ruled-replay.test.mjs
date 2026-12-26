// A take on file is heard by its talk once: a rerun that reads it back asks
// the manager nothing again, whatever was ruled. Real people door.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { falDoor } from './lib/people-door.mjs';
import { openGate } from './lib/pre-make.mjs';
import { characterOf } from './lib/social-people.mjs';

const who = { ...characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character, sex: 'woman', age: 38, dress: 'headscarf' };

function world(stands) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-'));
  const writer = fakeModel({});
  let rulings = 0, made = 0, believed = true;
  const ask = async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) {
      rulings += 1;
      return { text: ruled('Mend it.', stands) };
    }
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (c.task.startsWith('This picture was asked with nobody')) {
      return { text: JSON.stringify({ settled: false, taste: true,
        words: 'Flat light.' }) };
    }
    if (c.step === 'talk') return { text: had('Flat light.') };
    return writer({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) });
  };
  const door = falDoor({ job: 'INT-replay', dir, check: {},
    model: 'nano_banana_3', config: config(false), premake: openGate(),
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    media: { makeUpload: (_k, label) => ({ label }),
      planFalEndpoint: () => ({}) },
    judge: async () => ({ believed, tells: [], change: 'flat' }),
    look: async () => ({ ok: true, youngest: 'nobody' }), ask,
    run: async () => ({ ok: true,
      files: [Buffer.from(`picture ${made += 1}`)], cost: 1 }) });
  return { door, refuse: () => { believed = false; },
    counts: () => ({ rulings, made }) };
}

const run = (p) => p.catch((e) => e.message);

for (const stands of [true, false]) {
  for (const [kind, more] of [['shot', {}], ['place', { people: false }]]) {
    test(`a ${kind} ruled ${stands ? '"stands"' : 'against'} is ruled once `
      + 'over three reruns', async () => {
      const w = world(stands);
      const person = await w.door.person(who, 'a woman at a desk');
      w.refuse();
      const make = () => w.door.make({ prompt: 'a desk', ratio: '4:5',
        character: person.id, piece: 'p1 cover', ...more });
      await run(make());
      const first = w.counts();
      for (let n = 0; n < 3; n += 1) await run(make());
      assert.deepEqual(w.counts(), first);
      assert.equal(first.rulings, 1);
    });
  }
  test(`a casting view ruled ${stands ? '"stands"' : 'against'} is ruled `
    + 'once over three reruns', async () => {
    const w = world(stands);
    w.refuse();
    const cast = () => w.door.person(who, 'a woman at a desk');
    await run(cast());
    const first = w.counts();
    for (let n = 0; n < 3; n += 1) await run(cast());
    assert.deepEqual(w.counts(), first);
    assert.equal(first.rulings, 1);
  });
}
