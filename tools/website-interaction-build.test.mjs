// The build maker itself (not only the helper) holds to the interaction
// plan: a refused plan stops it before any call, the plan and the live
// guides reach the builder, and a page failing the live check is not
// kept. Stubbed model: nothing is spent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildMaker } from './lib/website-build-maker.mjs';
import { openGate } from './lib/pre-make.mjs';
import { openingForDesign } from './lib/interaction-build.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { scratch } from './lib/interaction-testkit.mjs';

const concept = { id: 'card-x', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const WORDS = 'Frames are fitted by hand in Al Ain, so each pair sits well '
  + 'on your face. Visit the workshop, try the shapes in daylight and '
  + 'leave with glasses that are adjusted while you wait, at no extra '
  + 'charge, by the person who made them for you.';
const GOOD = '<!doctype html><html lang="en" dir="ltr"><head><title>Ghaf '
  + 'eyewear made for your face in Al Ain</title></head><body><main>'
  + `<h1>Frames made for your face</h1><p>${WORDS}</p></main></body></html>`;
const planned = { ok: true, record: { calls: [] }, plan: {
  picked: 'i1', ideas: [{ id: 'i1', does: 'press the frame', answers:
    'the workshop opens', sources: [] }], plan: {}, tool: {}, parts: [],
  used: [], behaviours: [] } };
const run = (t, extra) => {
  const { ctx } = scratch(t);
  const tasks = [];
  const ask = stepAsk(async (r) => {
    tasks.push(r.task); return { text: GOOD, costUsd: 0 };
  });
  const make = buildMaker({ live: true, ask, read, premake: openGate(),
    jobsRoot: ctx.file.replace(/order\.json$/, ''), loop: config(false),
    clip: async () => [], qa: async () => [], ...extra });
  return { make: () => make(ctx), tasks };
};

test('planted: a refused plan stops the build before any call', async (t) => {
  const refusal = { ok: false, code: 'refused', message: 'no plan' };
  const { make, tasks } = run(t, { interaction: async () => refusal });
  assert.deepEqual(await make(), refusal);
  assert.equal(tasks.length, 0);
});

test('planted: the plan reaches the builder and a failed live check is '
  + 'not kept', async (t) => {
  let tried = 0;
  const { make, tasks } = run(t, { interaction: async () => planned,
    interact: async () => (tried += 1,
      ['interaction: a press that does nothing']) });
  const got = await make();
  assert.match(tasks[0], /directed interaction plan/);
  assert.ok(tried >= 1, `check not run: ${got.message}`);
  assert.equal(got.ok, false);
  assert.match(got.message, /a press that does nothing/);
});

test('the design carries the plan and a refused plan stops it',
  async (t) => {
    const { ctx } = scratch(t);
    const got = await openingForDesign(ctx, { live: true,
      interaction: async () => planned });
    assert.match(got.note, /press the frame/);
    const refusal = { ok: false, code: 'refused', message: 'no plan' };
    const made = await makersFor({ live: true, read, premake: openGate(),
      ask: () => assert.fail('no call'), interaction: async () => refusal })[
      'website-design']({ ...ctx, order: { ...ctx.order } });
    assert.deepEqual(made, refusal);
  });

test('R8: the writer answers the opening and the director confirms before '
  + 'the design is prompted', async (t) => {
  const { ctx, dir } = scratch(t);
  const wordmark = path.join(dir, 'wm.png');
  fs.writeFileSync(wordmark, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
  const tasks = [];
  const ask = stepAsk(async (r) => {
    tasks.push(r.task);
    const text = r.task.startsWith('The writer says')
      ? '{"settled":true,"words":"yes"}' : 'I light the pressed frame.';
    return { text, costUsd: 0, model: 'claude-sonnet-5-6' };
  });
  await makersFor({ live: true, read, premake: openGate(), ask, wordmark,
    loop: config(false), jobsRoot: dir, interaction: async () => planned,
    lookFor: async () => ({ note: '', costUsd: 0 }),
    image: async () => ({ png: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      costUsd: 0 }) })['website-design']({ ...ctx }).catch(() => {});
  const [talk] = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'opening-talks.json'), 'utf8'));
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.asker, 'creative-director');
  assert.ok(tasks.some((x) => /confirmed \(data[\s\S]*I light the pressed/
    .test(x)), 'the confirmed words are not in the prompt task');
});
