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
  const asked = [], renders = [], writes = [];
  let believed = true;
  let by;
  let made = 0;
  const ask = async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled(ORDER, false) };
    }
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    // the judge's own look at a take asked with nobody in it
    if (c.task.startsWith('This picture was asked with nobody')) {
      return { text: JSON.stringify({ settled: false, taste: true,
        words: 'waxy skin, it is made.' }) };
    }
    if (c.step === 'talk') return { text: had('It looks made.') };
    asked.push(c.task);
    writes.push(c);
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
    judge: async () => ({ believed: by ? by() : believed, tells: [],
      change: 'waxy skin' }), ask,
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
  return { dir, door, asked, renders, writes, release,
    refuse: () => { believed = false; },
    judgeBy: (fn) => { by = fn; } };
}

const refusedUpload = (render) => render.uploads.filter((u) =>
  u.label === 'refused-take').map((u) => String(u.bytes));
const LINE = new RegExp('last reference picture is the refused one, to be '
  + 'changed as follows, never a likeness to copy: ' + ORDER
  + '[^\\n]*waxy skin', 'i');
/** The writing seat's draft under the ruling, since `from`. */
const drafts = (w, from) => w.writes.slice(from).filter((c) =>
  c.step === 'draft' && c.task.includes(ORDER));

/** The writer has the refused picture, told it is refused. */
function writerHas(w, from, last) {
  const [c] = drafts(w, from);
  assert.ok(c, 'the writer has the manager\'s words');
  assert.deepEqual((c.files ?? []).map((f) => String(f.bytes)),
    [String(last.bytes)]);
  assert.match(c.task, /attached picture was refused/i);
  assert.ok(c.task.includes(last.prompt), 'and the refused prompt');
  assert.match(c.task, /waxy skin/, 'and the judge\'s finding');
}

/** Scenes at `ratio` ruled against after two takes. */
async function held(w, more) {
  const person = await w.door.person(who, 'a woman at a desk');
  w.refuse();
  const make = (ratio = '4:5') => w.door.make({ prompt: 'a desk', ratio,
    character: person.id, piece: 'p1 cover', ...more });
  await assert.rejects(make());
  return { make, last: w.renders.at(-1) };
}

test('a shot: the refused picture goes to the writer, and beside the '
  + 'sheet to the image model, named as refused', async () => {
  const w = world();
  const { make, last } = await held(w);
  const before = w.renders.length;
  const from = w.writes.length;
  w.release();
  await make().catch(() => {});
  assert.equal(w.renders.length, before + 1, 'one release, one take');
  const next = w.renders.at(-1);
  assert.deepEqual(refusedUpload(next), [String(last.bytes)]);
  assert.equal(String(next.uploads.at(-1).bytes), String(last.bytes));
  assert.ok(next.uploads.length > 1, 'never the only reference');
  assert.match(next.prompt, LINE);
  writerHas(w, from, last);
});

test('a place with no other reference: the image model gets no refused '
  + 'picture', async () => {
  const w = world();
  const { make, last } = await held(w, { people: false });
  const from = w.writes.length;
  w.release();
  await make().catch(() => {});
  assert.deepEqual(w.renders.at(-1).uploads, []);
  writerHas(w, from, last);
});

test('a casting front view: the writer has it, the image model does not',
  async () => {
    const w = world();
    w.refuse();
    const cast = () => w.door.person(who, 'a woman at a desk');
    await assert.rejects(cast());
    const last = w.renders.at(-1);
    const before = w.renders.length;
    const from = w.writes.length;
    w.release();
    // the takes on file are lost: the view is made with none of this run
    fs.rmSync(path.join(w.dir, 'takes'), { recursive: true });
    await cast().catch(() => {});
    assert.deepEqual(w.renders[before].uploads, []);
    writerHas(w, from, last);
  });

for (const [kind, more] of [['shot', {}], ['place', { people: false }]]) {
  for (const [from, to] of [['4:5', '9:16'], ['9:16', '4:5']]) {
    test(`a ${kind}: a release at ${from} opens nothing at ${to}`,
      async () => {
        const w = world();
        const person = await w.door.person(who, 'a woman at a desk');
        w.refuse();
        const make = (ratio) => w.door.make({ prompt: 'a desk', ratio,
          character: person.id, piece: 'p1 cover', ...more });
        await assert.rejects(make(from));
        w.release();
        const before = w.renders.length;
        await make(to).catch(() => {});
        const made = w.renders.slice(before);
        assert.equal(made.length, 2, 'its own two takes, none released');
        for (const r of made) assert.deepEqual(refusedUpload(r), []);
      });
  }
}

test('a casting release for one age opens nothing for another', async () => {
  const w = world();
  w.refuse();
  await assert.rejects(w.door.person(who, 'a woman at a desk'));
  w.release();
  const before = w.renders.length;
  // the order keeps who was cast: drop it, so the new age is written
  fs.rmSync(path.join(w.dir, 'cast'), { recursive: true, force: true });
  await w.door.person({ ...who, age: 39 }, 'a woman at a desk')
    .catch(() => {});
  assert.match(w.writes.at(-1).task, /aged 39/);
  assert.equal(w.renders.length - before, 2, 'none released');
});

test('a refused take cut off while being filed leaves none, never a torn '
  + 'one', async (t) => {
  const { keepRefused, refusedTake } =
    await import('./lib/picture-identity.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'torn-'));
  const write = fs.writeFileSync;
  // the run dies with half of the words written
  t.mock.method(fs, 'writeFileSync', (file, data, ...rest) => {
    if (!String(data).startsWith('{')) return write(file, data, ...rest);
    write(file, String(data).slice(0, 5), ...rest);
    throw new Error('the run died');
  });
  assert.throws(() => keepRefused(dir, 'k', { bytes: Buffer.from('x'),
    prompt: 'p', why: 'w' }), /died/);
  t.mock.restoreAll();
  assert.equal(refusedTake(dir, 'k'), undefined);
});

for (const [kind, more] of [['shot', {}], ['place', { people: false }]]) {
  test(`a crash between a ${kind}'s saved talk and its row: the rerun `
    + 'files the row', async () => {
    const w = world();
    const person = await w.door.person(who, 'a woman at a desk');
    w.refuse();
    const make = () => w.door.make({ prompt: 'a desk', ratio: '4:5',
        piece: 'p1 cover',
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

test('two posts with the same person and words: a release of one buys the '
  + 'other nothing', async () => {
  const w = world();
  const person = await w.door.person(who, 'a woman at a desk');
  w.refuse();
  const make = (piece) => w.door.make({ prompt: 'a desk', ratio: '4:5',
    character: person.id, piece });
  await assert.rejects(make('post-1'));
  w.release();
  const before = w.renders.length;
  await make('post-2').catch(() => {});
  const made = w.renders.slice(before);
  assert.equal(made.length, 2, 'its own two takes, none released');
  for (const r of made) assert.deepEqual(refusedUpload(r), []);
});

test('a people picture that names no piece is refused', async () => {
  const w = world();
  const person = await w.door.person(who, 'a woman at a desk');
  const before = w.renders.length;
  for (const more of [{}, { people: false }]) {
    await assert.rejects(w.door.make({ prompt: 'a desk', ratio: '4:5',
      character: person.id, ...more }), /names its piece/);
  }
  assert.equal(w.renders.length, before, 'nothing was rendered');
});

test('a call with no piece buys nothing, not even the casting', async () => {
  const w = world();
  await assert.rejects(w.door.make({ prompt: 'a desk', ratio: '4:5',
    character: who }), /names its piece/);
  assert.equal(w.renders.length, 0);
  assert.equal(w.writes.length, 0);
});

test('a casting full view goes with the face, the refused one named as the '
  + 'one to change', async () => {
  const w = world();
  const faceOk = () => w.renders.length < 2;
  w.judgeBy(faceOk);
  const cast = () => w.door.person(who, 'a woman at a desk');
  await assert.rejects(cast());
  const last = w.renders.at(-1);
  const before = w.renders.length;
  const from = w.writes.length;
  w.release();
  await cast().catch(() => {});
  const next = w.renders[before];
  assert.equal(next.uploads.length, 2, 'the face and the refused one');
  assert.deepEqual(refusedUpload(next), [String(last.bytes)]);
  assert.match(next.prompt, LINE);
  writerHas(w, from, last);
});
