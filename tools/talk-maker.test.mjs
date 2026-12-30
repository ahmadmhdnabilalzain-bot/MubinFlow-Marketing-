// A ruling against a maker who answers in words: the talk ends only on a
// changed record, or for a pure question a new answer, that the one who
// asked takes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
<<<<<<< HEAD
import { handedOver } from './lib/gap-handover.mjs';
||||||| merged common ancestors
import { handedOver } from './lib/gap-handover.mjs';
import { runHandOvers } from './lib/hand-over.mjs';
=======
import { runHandOvers } from './lib/hand-over.mjs';
>>>>>>> origin/claude/w-fourth-join
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { studyReport } from './lib/study-talk.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';

const RULING = 'Move the named thing.';
const NO = '{"settled":false,"words":"Not yet."}';
const HELD = /ruled and not acted on|not confirmed/;
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'talk-maker-'));

/** One seat by what it is asked. `maker`: its answer to the ruling, as
 * {confirmed, words}; `taken`: the asker takes the new work. */
const seats = ({ changes, refuses, doubts, taken = true,
  same = 'As before.' }, seen = []) => {
  let doubted = false;
  return (task) => {
  // a writer asked to rework its record hands nothing back
  if (task.includes('cannot stay as it is')) return '';
  if (task.includes('Do what the manager ruled')) {
    seen.push('maker');
    return JSON.stringify({ confirmed: !refuses,
      words: changes ? 'Moved as ruled.' : same });
  }
  if (task.includes('Confirm or not')) {
    seen.push('asker');
    return JSON.stringify({ points: [{ point: 'it', says: 'as said' }],
      settled: taken, words: taken ? 'I take it.' : 'Still not.' });
  }
  if (task.includes('"stands"')) return ruled(RULING, false);
  if (task.includes('"confirmed"')) {
    if (!doubts || doubted) return had('I have it.');
    doubted = true;
    return JSON.stringify({ confirmed: false, words: 'Say it again.' });
  }
  if (task.includes('"settled"')) return NO;
  return 'As before.';
  };
};

<<<<<<< HEAD
||||||| merged common ancestors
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
  test(`${name}: held unless new and taken`, async () => {
    await assert.rejects(run(seats({})), HELD);
    await assert.rejects(run(seats({ changes: true, refuses: true })),
      /does not confirm|not acted on/);
    await assert.rejects(run(seats({ changes: true, taken: false })),
      /did not take|not acted on/);
    const seen = [];
    const got = await run(seats({ changes: true }, seen));
    assert.deepEqual(seen, ['maker', 'asker']);
    // a no to the ruling, taken back when asked again, is not the asker's
    // no to the new work
    const again = [];
    await run(seats({ changes: true, doubts: true }, again));
    assert.deepEqual(again, ['maker', 'asker']);
    // what goes on from a writer is what it said under the ruling
    if (name === 'opening note') assert.match(got, /Moved as ruled\./);
  });
}

=======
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
};

for (const [name, run] of Object.entries(SITES)) {
  test(`${name}: held unless new and taken`, async () => {
    await assert.rejects(run(seats({})), HELD);
    await assert.rejects(run(seats({ changes: true, refuses: true })),
      /does not confirm|not acted on/);
    await assert.rejects(run(seats({ changes: true, taken: false })),
      /did not take|not acted on/);
    const seen = [];
    const got = await run(seats({ changes: true }, seen));
    assert.deepEqual(seen, ['maker', 'asker']);
    // a no to the ruling, taken back when asked again, is not the asker's
    // no to the new work
    const again = [];
    await run(seats({ changes: true, doubts: true }, again));
    assert.deepEqual(again, ['maker', 'asker']);
    // what goes on from a writer is what it said under the ruling
    if (name === 'opening note') assert.match(got, /Moved as ruled\./);
  });
}

>>>>>>> origin/claude/w-fourth-join
test('study sheets: the same sheets hold, new ones are reported', async () => {
  const go = (changes, doubts, seat = seats({ doubts })) => studyReport({
    dir: dir(), stills: [],
    sheets: async (why) => [{ title: 'Reel 1',
      text: changes && why?.startsWith(RULING) ? 'watched again'
        : 'watch' }],
    task: (parts) => `report on ${parts[0].text}`,
    claude: async ({ task, role }) => {
      if (role) return { text: seat(task) };
      const ruledOn = task.includes('The ruling on the reel sheets');
      const said = ruledOn ? '{"settled":true,"words":"I take it."}' : NO;
      return { text: `${task.split('\n')[0]}\nSHEETS: ${said}` };
    } });
  await assert.rejects(go(false), HELD);
  assert.match((await go(true)).text, /^report on watched again/);
  // J's case: a no to the ruling, taken back, is not a no to the sheets
  assert.match((await go(true, true)).text, /^report on watched again/);
});

test('open talk: the same answer holds; a new one ends it', async () => {
  const ask = JSON.stringify({ ask: { to: 'web-developer',
    question: 'How long may the hero line be?' } });
  const run = (changes, doubts, same) => {
    const w = openTalkWorld();
    const seat = seats({ changes, doubts, same });
    return w.run((c) => {
      if (c.agent === 'copywriter') {
        if (c.task.includes('Confirm or not')) return seat(c.task);
        if (c.task.includes('was ruled on')) return seat(c.task);
        return c.task.includes('(confirmed)') ? 'Built.' : ask;
      }
      return seat(c.task);
    });
  };
  await assert.rejects(run(false), HELD);
  // spacing and invisible marks make no new answer
  await assert.rejects(run(false, false, '  As\u200B  before. '), HELD);
  assert.equal((await run(true)).text, 'Built.');
  assert.equal((await run(true, true)).text, 'Built.');
});

<<<<<<< HEAD
test('handed over: the same answer on a rerun is still no act', async () => {
  const talks = jobTalks();
  const seat = seats({});
  const go = () => handedOver(
    [{ gap: { action: 'voice-over', is: 'a voice over', why: 'none' },
      near: [{ file: 'n.md', body: 'Nearest.' }] }],
    { talks, say: async (_r, _s, t) => seat(t),
      maker: 'film-editor' });
  await assert.rejects(go(), HELD);
  await assert.rejects(go(), HELD);
  assert.equal(talks.length, 1);
  assert.ok(!talks[0].acted, 'the rerun closed on the old words');
});

test('a dropped guide still unconfirmed holds a second run', async () => {
  const gap = { action: 'voice-over', is: 'a voice over', why: 'none' };
  const talks = jobTalks();
  const run = (note, guide) => handedOver([{ gap, near: [], note }], {
    talks, maker: 'film-editor', say: async (_r, _s, t, channel) =>
      (channel === 'guide-dropped' ? guide(t)
        : '{"settled":true,"words":"Y"}') });
  await assert.rejects(run('web guide refused: no source', seats({})), HELD);
  // the next run's note differs; the talk on file is still owed
  await assert.rejects(run('research failed lately', seats({})), HELD);
  assert.equal(talks.filter((t) => t.channel === 'guide-dropped').length, 1);
  // the seat away: asked again later, and words still are not the work
  talks.length = 0;
  const good = seats({ changes: true });
  await assert.rejects(run('web guide refused: no source', (t) => {
    if (t.includes('"confirmed"')) throw new Error('the seat is away');
    return good(t);
  }), /the seat is away/);
  await assert.rejects(run('research failed lately', good), HELD);
  assert.equal(talks.filter((t) => t.channel === 'guide-dropped').length, 1);
});

test('open talk: "Done." comes back with the open point; a full answer'
  + ' closes', async () => {
  const ask = JSON.stringify({ ask: { to: 'web-developer',
    question: 'How long may the hero line be?' } });
  const FULL = 'Eight words at most.';
  const made = [];
  const asked = [];
  const rest = seats({});
  const w = openTalkWorld();
  const got = await w.run((c) => {
    if (c.task.includes('Do what the manager ruled')) {
      made.push(c.task);
      return JSON.stringify({ confirmed: true,
        words: made.length === 1 ? 'Done.' : FULL });
    }
    if (c.task.includes('for each point the ruling named')) {
      asked.push(c.task);
      const says = c.task.includes(FULL) ? 'eight words' : '';
      return JSON.stringify({ points: [{ point: 'the length', says }],
        settled: true, words: 'I take it.' });
    }
    if (c.agent !== 'copywriter') return rest(c.task);
    if (c.task.includes('Confirm or not')) return NO;
    if (c.task.includes('was ruled on')) return rest(c.task);
    return c.task.includes('(confirmed)') ? 'Built.' : ask;
  });
  assert.equal(got.text, 'Built.');
  assert.equal(made.length, 2);
  assert.match(made[1], /of the new work: the length/);
  // the asker is shown the ruling, the old answer and the new one
  for (const part of [RULING, 'As before.', 'Done.']) {
    assert.ok(asked[0].includes(part), `the asker never saw ${part}`);
  }
});
||||||| merged common ancestors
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
    const go = async (changes, doubts) => {
      const seat = seats({ changes, doubts });
      const ask = async ({ task }) => ({ text: task.includes('"usable"')
        ? JSON.stringify(unread) : seat(task) });
      return runHandOvers(signed(), {}, { ask });
    };
    assert.match((await go(false)).join(' '), /has not confirmed/);
    assert.deepEqual(await go(true), []);
    assert.deepEqual(await go(true, true), []);
  });

test('handed over: the same answer on a rerun is still no act', async () => {
  const talks = [];
  const seat = seats({});
  const go = () => handedOver(
    [{ gap: { action: 'voice-over', is: 'a voice over', why: 'none' },
      near: [{ file: 'n.md', body: 'Nearest.' }] }],
    { talks, say: async (_r, _s, t) => seat(t),
      maker: 'film-editor' });
  await assert.rejects(go(), HELD);
  await assert.rejects(go(), HELD);
  assert.equal(talks.length, 1);
  assert.ok(!talks[0].acted, 'the rerun closed on the old words');
});
=======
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
    const go = async (changes, doubts) => {
      const seat = seats({ changes, doubts });
      const ask = async ({ task }) => ({ text: task.includes('"usable"')
        ? JSON.stringify(unread) : seat(task) });
      return runHandOvers(signed(), {}, { ask });
    };
    assert.match((await go(false)).join(' '), /has not confirmed/);
    assert.deepEqual(await go(true), []);
    assert.deepEqual(await go(true, true), []);
  });
>>>>>>> origin/claude/w-fourth-join
