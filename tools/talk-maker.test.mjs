// A ruling against a maker whose work is its words: held while it says
// what it said before; taken on once it says something new.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { handedOver } from './lib/gap-handover.mjs';
import { runHandOvers } from './lib/hand-over.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { openingReceipt } from './lib/opening-receipt.mjs';
import { openingTalk } from './lib/opening-talk.mjs';
import { studyReport } from './lib/study-talk.mjs';
import { directorSignOff } from './lib/visual-flow-make.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const RULING = 'Move the named thing.';
const NO = '{"settled":false,"words":"Not yet."}';
const HELD = /ruled and not acted on|not confirmed/;
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'talk-maker-'));

/** One seat by what it is asked; `changes`: it heeds a ruling. */
const seats = (changes, seen = []) => (task) => {
  if (task.includes('"stands"')) return ruled(RULING, false);
  if (task.includes('"confirmed"')) return had('I have it.');
  if (task.includes('"settled"')) return NO;
  if (!task.includes(RULING)) return 'As before.';
  seen.push(task);
  return changes ? 'Moved as ruled.' : 'As before.';
};

const opening = (ask) => {
  const root = dir();
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, '{}');
  return [{ file, order: {}, jobNumber: 'J1' },
    { jobsRoot: root, ask: async (c) => ({ text: ask(c.task), costUsd: 0 }) }];
};

const SITES = {
  'opening note': async (seat) => openingTalk(...opening(seat), 'A note.'),
  'studies choice': async (seat) => {
    const got = await openingReceipt(...opening(seat),
      { actions: ['website:build'], material: 'The study.' });
    if (got.refusal) throw new Error(got.refusal.message);
    return got.note;
  },
  'guide handed over': async (seat) => handedOver(
    [{ gap: { action: 'voice-over', is: 'a voice over', why: 'none' },
      near: [] }], { talks: [], say: async (_r, _s, t) => seat(t),
      maker: 'film-editor' }),
  'guide dropped': async (seat) => handedOver(
    [{ gap: { action: 'voice-over', is: 'a voice over', why: 'none' },
      near: [], note: 'web guide refused: no source' }],
    { talks: [], maker: 'film-editor', say: async (_r, _s, t, channel) =>
      (channel === 'guide-dropped' ? seat(t) : '{"settled":true,"words":"Y"}'),
    }),
};

for (const [name, run] of Object.entries(SITES)) {
  test(`${name}: nothing new holds the talk; new words end it`, async () => {
    await assert.rejects(run(seats(false)), HELD);
    const seen = [];
    const got = await run(seats(true, seen));
    assert.equal(seen.length, 1, 'the maker was not given the ruling');
    // what goes on from a writer is what it said under the ruling
    if (name === 'opening note') assert.match(got, /Moved as ruled\./);
  });
}

test('study sheets: the same sheets hold, new ones are reported', async () => {
  const go = (changes) => studyReport({ dir: dir(), stills: [],
    sheets: async (why) => [{ title: 'Reel 1',
      text: changes && why === RULING ? 'watched again' : 'watch' }],
    task: (parts) => `report on ${parts[0].text}`,
    claude: async ({ task, role }) => {
      if (role) return { text: seats(true)(task) };
      return { text: task.includes('SHEETS:') ? `Draft.\nSHEETS: ${NO}`
        : task.split('\n')[0] };
    } });
  await assert.rejects(go(false), HELD);
  assert.match((await go(true)).text, /^report on watched again/);
});

test('open talk: the same answer holds; a new one ends it', async () => {
  const ask = JSON.stringify({ ask: { to: 'web-developer',
    question: 'How long may the hero line be?' } });
  const run = (changes) => {
    const w = openTalkWorld();
    const seat = seats(changes);
    return w.run((c) => {
      if (c.agent === 'copywriter') {
        if (c.task.includes('was ruled on')) return had('I have it.');
        return c.task.includes('(confirmed)') ? 'Built.' : ask;
      }
      return seat(c.task);
    });
  };
  await assert.rejects(run(false), HELD);
  assert.equal((await run(true)).text, 'Built.');
});

/** An order with one signed document to hand over. */
function signed() {
  const root = dir();
  fs.writeFileSync(path.join(root, 'copy.md'), 'The hero line.');
  const file = path.join(root, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  return file;
}

test('hand-over: the same answer holds the order; a new one ends it',
  async () => {
    const unread = { 'website-copy': { usable: false, words: 'Which?' } };
    const go = async (changes) => {
      const seat = seats(changes);
      const ask = async ({ task }) => ({ text: task.includes('"usable"')
        ? JSON.stringify(unread) : seat(task) });
      return runHandOvers(signed(), {}, { ask });
    };
    assert.match((await go(false)).join(' '), /has not confirmed/);
    assert.deepEqual(await go(true), []);
  });
