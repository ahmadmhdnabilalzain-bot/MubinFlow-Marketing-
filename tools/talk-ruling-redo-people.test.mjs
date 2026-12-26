// The people judge's ruling reaches the picture maker through the real
// door (lib/people-door.mjs): the words whole, the refused picture and the
// prompt that made it, and the new take is judged again. Stand-ins, USD 0.
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { falDoor } from './lib/people-door.mjs';
import { openGate } from './lib/pre-make.mjs';
import { characterOf } from './lib/social-people.mjs';

const RULING = `RULED-START ${'keep both hands on the loaf; '.repeat(20)}`
  + 'RULED-END';
const who = characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character;
const HIM = { ...who, sex: 'man', age: 40, dress: 'smart-modest' };

/** The door with every paid port recorded; no take is believed until the
 * one asked under the ruling. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'redo-people-'));
  const log = { writer: [], renders: [], uploads: [], judged: [],
    prompts: [] };
  let n = 0;
  // the sheet's review asks nothing, so the draft is the prompt sent
  const writer = fakeModel({ review: (c) => JSON.stringify({
    adjustments: [], checked: c.segments.map((x) => ({ segment: x.id,
      reason: 'read' })) }), draft: (c) => {
    log.writer.push(c);
    return `PROMPT-${log.writer.length}: a baker at a table`;
  } });
  const seat = (c) => {
    const say = (text) => ({ text, costUsd: 0, model: c.model });
    if (c.task.startsWith(TALK_FORM.rule)) return say(ruled(RULING, false));
    if (c.task.startsWith(TALK_FORM.have)) return say(had('I have it.'));
    // the judge's own look at a take with nobody in it: never content
    if (c.files?.length) {
      log.judged.push(String(c.files[0].bytes));
      return say('{"settled":false,"words":"It looks made.","taste":false}');
    }
    return say('{"settled":true,"words":"This take is real."}');
  };
  const door = falDoor({ job: 'INT-redo', dir, check: {},
    config: config(false), premake: openGate(),
    media: { makeUpload: (...a) => {
      log.uploads.push(a);
      return { label: a[1] };
    }, planFalEndpoint: (endpoint, body) => {
      log.prompts.push(body.prompt);
      return { endpoint, ...body };
    } },
    ask: (c) => (c.step === 'talk' || c.channel === 'people-judge'
      ? seat(c) : writer({ ...c, segments: [...String(c.carried)
        .matchAll(/## segment (\S+)/g)].map((m) => ({ id: m[1] })) })),
    look: async () => ({ ok: true, youngest: 'nobody' }),
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    judge: async (bytes) => judge(bytes),
    run: async (plan) => {
      n += 1;
      log.renders.push({ n, plan });
      return { ok: true, files: [Buffer.from(`RENDER-${n}`)], cost: 1 };
    } });
  const judge = (bytes) => {
    log.judged.push(String(bytes));
    // the views the person is cast from pass: the shots are what is judged
    if (log.casting) return { believed: true, tells: [] };
    return { believed: false, tells: [], change: 'waxy skin',
      words: 'It looks made.' };
  };
  return { dir, door, log };
}

const release = (dir, message) => {
  const talk = /"talk": "([^"]+)"/.exec(message)?.[1];
  assert.ok(talk, `no release form in: ${message}`);
  fs.mkdirSync(path.join(dir, 'people'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
    JSON.stringify([{ talk, by: 'account-manager', on: '2026-12-26' }]));
};

const everything = (v) => JSON.stringify(v, (k, x) => (x?.type === 'Buffer'
  ? Buffer.from(x.data).toString() : x)) ?? '';

/** What the maker was handed for the one take bought on the release. */
async function ruledTake(shot) {
  const w = world();
  const ask = await shot(w);
  const first = await w.door.make(ask).then(() => '', (e) => e.message);
  assert.match(first, /release/, 'the two refused takes did not hold');
  const [wrote, drew] = [w.log.writer.length, w.log.renders.length];
  const refused = { prompt: w.log.prompts.at(-1),
    picture: `RENDER-${drew}` };
  release(w.dir, first);
  w.log.uploads.length = 0;
  await w.door.make(ask).catch(() => {});
  const writer = w.log.writer.slice(wrote);
  const renders = w.log.renders.slice(drew);
  assert.equal(renders.length, 1, 'one take is bought on a release');
  const task = writer[0]?.task ?? '';
  assert.match(refused.prompt, /PROMPT-/);
  const missing = [];
  if (!task.includes(RULING)) missing.push('the ruling whole');
  if (!task.includes(refused.prompt)) missing.push('the refused prompt');
  // the refused picture goes to the seat that writes the new prompt
  if (!everything(writer[0]?.files).includes(refused.picture)) {
    missing.push('the refused picture, to the writer');
  }
  // the image model may have it only beside other references and named
  // as refused in its own prompt
  const sent = w.log.uploads.map((u) => everything(u));
  if (sent.some((u) => u.includes(refused.picture))
    && (sent.length < 2 || !/refused/i.test(w.log.prompts.at(-1)))) {
    missing.push('the image model got it alone or unnamed');
  }
  if (!w.log.judged.includes(`RENDER-${renders[0].n}`)) {
    missing.push('a judgement of the new take');
  }
  return missing;
}

test('people-judge, a scene with a person: the ruled take gets the words, '
  + 'the refused picture and its prompt', async () => {
  assert.deepEqual(await ruledTake(async (w) => {
    w.log.casting = true;
    const { id } = await w.door.person(HIM);
    w.log.casting = false;
    return { ratio: '4:5', prompt: 'a baker kneading dough', character: id,
      piece: 'p1 cover' };
  }), []);
});

test('people-judge, a scene with nobody: the ruled take gets the words, '
  + 'the refused picture and its prompt', async () => {
  assert.deepEqual(await ruledTake(async () => ({ ratio: '4:5',
    prompt: 'a shop shelf', people: false, refs: [], piece: 'p1 cover' })),
  []);
});
