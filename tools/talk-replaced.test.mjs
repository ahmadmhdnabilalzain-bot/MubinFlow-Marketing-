// A reworked record replaces the old one in what every later step reads;
// the old stays in the talk's history (LEDGER 5dp). Real makers, stand-in
// seats.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { makersFor } from './lib/website-makers.mjs';
import { buildMaker } from './lib/website-build-maker.mjs';
import { handedOver } from './lib/gap-handover.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { scratch } from './lib/interaction-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';

const NEW = 'The frame opens on the first screen.';
const OLD = 'one idea';
const PLAN = 'press the frame';
const concept = { id: 'card-x', centralIdea: OLD, palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const planned = { ok: true, record: { calls: [] }, plan: {
  picked: 'i1', ideas: [{ id: 'i1', does: PLAN, answers: 'it opens',
    sources: [] }], plan: {}, tool: {}, parts: [], used: [],
  behaviours: [] } };

/** The seats of one talk that is ruled, reworked and taken. */
function seat(task) {
  if (task.includes('cannot stay as it is')) return NEW;
  if (task.includes('Confirm or not')) {
    return '{"settled":true,"words":"I take it."}';
  }
  if (task.includes('"stands"')) return ruled('Name the screen.', false);
  if (task.includes('"confirmed"')) return had('I have it.');
  if (task.includes('"settled"')) {
    return '{"settled":false,"words":"Which screen is first?"}';
  }
  return undefined;
}

// the talk's seats answer first; the maker's own steps go to `other`
const asked = (tasks, other) => {
  const rest = stepAsk(async (r) => ({ text: other, costUsd: 0 }));
  return async (r) => {
    tasks.push(r.task);
    const text = seat(r.task);
    return text === undefined ? { model: 'claude-sonnet-5-6',
      ...await rest(r) } : { text, costUsd: 0, model: 'claude-sonnet-5-6' };
  };
};

const png = () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wm-')),
    'wm.png');
  fs.writeFileSync(file, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
  return file;
};

const make = (t, more) => {
  const { ctx } = scratch(t);
  const tasks = [];
  const deps = { live: true, read, premake: openGate(), loop: config(false),
    jobsRoot: ctx.file.replace(/order\.json$/, ''),
    interaction: async () => planned, ...more(tasks) };
  return { ctx, tasks, deps };
};

test('studies choice: the builder reads the new record, not the old',
  async (t) => {
    const { ctx, tasks, deps } = make(t, (all) => ({
      ask: asked(all, '<!doctype html>'),
      interact: async () => [], clip: async () => [], qa: async () => [] }));
    await buildMaker(deps)(ctx).catch(() => {});
    const built = tasks
      .find((x) => x.includes('Build the page of this concept'));
    assert.ok(built, 'nothing was built');
    assert.ok(built.includes(NEW), 'the builder never read it');
    assert.ok(!built.includes(OLD), 'the builder still reads the old');
  });

test('opening note: the design reads the new note, not the old',
  async (t) => {
    const { ctx, tasks, deps } = make(t, (all) => ({
      ask: asked(all, 'I light the pressed frame.'),
      wordmark: png(),
      image: async () => ({ png: Buffer.from([0x89]), costUsd: 0 }) }));
    await makersFor(deps)['website-design']({ ...ctx }).catch(() => {});
    const prompt = tasks.find((x) => x.includes('Write the image prompt for'));
    assert.ok(prompt, 'no prompt was asked');
    assert.ok(prompt.includes(NEW), 'the design never read it');
    assert.ok(!prompt.includes(PLAN), 'the design still reads the old');
  });

const GAP = { action: 'voice-over', is: 'a voice over', why: 'none' };
for (const [kind, note, channel] of [['research notes', undefined,
  'guide-research'], ['a dropped guide', 'web guide refused: no source',
  'guide-dropped']]) {
  test(`${kind}: the block holds the new record, not the old`, async () => {
    const talks = [];
    const say = async (_r, _s, task, ch) => (ch === channel
      ? seat(task) ?? 'As before.' : '{"settled":true,"words":"Y"}');
    const hand = () => handedOver([{ gap: GAP, note,
      near: [{ file: 'n.md', body: 'The old study.' }] }],
    { talks, maker: 'film-editor', say });
    for (const block of [await hand(), await hand()]) {
      assert.ok(block.includes(NEW), block);
      assert.ok(!block.includes('The old study.'), 'the old is still read');
    }
    assert.ok(JSON.stringify(talks).includes('The old study.'), 'history');
  });
}
