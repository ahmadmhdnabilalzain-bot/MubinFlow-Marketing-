// What the image model is really asked for a film's picture under a ruling:
// the refused picture only beside other references and named as refused,
// never alone. The writer of the prompt always has it. No model is called.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { openGate } from './lib/pre-make.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { partsPorts } from './lib/social-genfilm-parts-ports.mjs';

const ORDER = 'Show the oven door shut.';
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((x) => ({ ...x,
  seconds: 4 })) };

/** The real picture port; `refuses(request, task)` picks what is refused. */
function world(refuses) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'film-image-'));
  const dir = path.join(root, 'J-9');
  fs.mkdirSync(dir);
  const record = path.join(dir, 'record.json');
  keptRecord(record);
  const writer = fakeModel({});
  const writes = [], renders = [];
  const ask = async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled(ORDER, false) };
    }
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (c.step === 'talk') return { text: had('The hand is wrong.') };
    writes.push(c);
    return writer({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) });
  };
  let uploads = [];
  const real = partsPorts({ job: 'J-9', jobsRoot: root, dir, ask, doors: {
    check: {}, config: config(false), premake: openGate(),
    read: async () => ({ people: true, under21: false }),
    media: { makeUpload: (_k, label, bytes) => ({ label, bytes }),
      planFalEndpoint: (_e, body, more) => {
        uploads = more.uploads;
        return { prompt: body.prompt };
      } },
    run: async (_ctx, op) => {
      const bytes = Buffer.from(`picture ${renders.length + 1}`);
      renders.push({ bytes, prompt: op.prompt, uploads });
      return { ok: true, files: [bytes], cost: 1 };
    } } });
  const judge = async () => (refuses(renders.at(-1), writes.filter((x) =>
    x.step === 'draft').at(-1).task)
    ? { believed: false, change: 'the hand is wrong', taste: true,
      words: 'The hand is wrong.' }
    : { believed: true, words: 'Real.' });
  const run = () => makeGenFilm({ w: { film: FILM }, id: 'p1', dir,
    plate: Buffer.from('p'), approved: true, d: { ...fakePorts([]),
      prepared: undefined, modelRecord: record,
      parts: { ...partsDoors([], { list: textList(dir), judge }),
        talk: peopleTalks({ job: 'J-9', dir, ask }),
        picture: real.picture } } });
  /** Two refused takes, ruled; then one take a person releases. */
  async function released() {
    await run().catch(() => {});
    const talks = JSON.parse(fs.readFileSync(
      path.join(dir, 'people', 'talks.json')));
    const last = renders.at(-1);
    fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
      JSON.stringify([{ talk: talks.at(-1).id, by: 'A. Person',
        on: '2026-12-25' }]));
    const before = renders.length, from = writes.length;
    await run().catch(() => {});
    const next = renders[before];
    const c = writes.slice(from).find((x) => x.step === 'draft'
      && x.task.includes(ORDER));
    assert.ok(next && c, 'the released take was written and made');
    assert.deepEqual((c.files ?? []).map((f) => String(f.bytes)),
      [String(last.bytes)], 'the writer has the refused picture');
    assert.match(c.task, /attached picture was refused/i);
    return { last, next };
  }
  return { released };
}

test('a film picture with references: the refused one goes beside them, '
  + 'named as refused', async () => {
  const w = world((r) => r.uploads.length > 0);
  const { last, next } = await w.released();
  assert.ok(next.uploads.length > 1, 'never the only reference');
  assert.equal(String(next.uploads.at(-1).bytes), String(last.bytes));
  assert.match(next.prompt, new RegExp('last reference picture is the '
    + `refused one, to be changed as follows[^\\n]*${ORDER}[^\\n]*hand is `
    + 'wrong', 'i'));
});

test('a film picture with no reference: the image model gets no refused one',
  async () => {
    const w = world((r, task) => /This place empty/.test(task));
    const { next } = await w.released();
    assert.deepEqual(next.uploads, []);
  });
