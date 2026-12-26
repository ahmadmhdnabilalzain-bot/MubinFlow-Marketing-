// A ruling against a maker who answers in words: the talk ends only on a
// changed record, or for a pure question a new answer, that the one who
// asked takes.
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
import { directorSignOff } from './lib/visual-flow-records.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const RULING = 'Move the named thing.';
const NO = '{"settled":false,"words":"Not yet."}';
const HELD = /ruled and not acted on|not confirmed/;
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'talk-maker-'));

/** One seat by what it is asked. `maker`: its answer to the ruling, as
 * {confirmed, words}; `taken`: the asker takes the new work. */
const seats = ({ changes, refuses, doubts, taken = true, same = 'As before.',
  edit }, seen = []) => {
  let doubted = false;
  return (task) => {
  if (task.includes('Do what the manager ruled')) {
    seen.push('maker');
    edit?.();
    return JSON.stringify({ confirmed: !refuses,
      words: changes ? 'Moved as ruled.' : same });
  }
  if (task.includes('Confirm or not')) {
    seen.push('asker');
    return JSON.stringify({ settled: taken, words: taken ? 'I take it.'
      : 'Still not.' });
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

// the record each of these talks is about cannot be rewritten by the words
// of its maker: a new sentence is not the work (LEDGER 5dp)
for (const [name, run] of Object.entries(SITES)) {
  test(`${name}: a new sentence alone holds`, async () => {
    await assert.rejects(run(seats({})), HELD);
    await assert.rejects(run(seats({ changes: true, refuses: true })),
      /does not confirm|not acted on/);
    const seen = [];
    await assert.rejects(run(seats({ changes: true }, seen)),
      /not acted on/);
    assert.ok(!seen.includes('asker'), 'asked to pass unchanged work');
  });
}

test('study sheets: the same sheets hold, new ones are reported', async () => {
  const go = (changes, doubts, seat = seats({ doubts })) => studyReport({
    dir: dir(), stills: [],
    sheets: async (why) => [{ title: 'Reel 1',
      text: changes && why === RULING ? 'watched again' : 'watch' }],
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

test('hand-over: only a changed document the reader takes ends it',
  async () => {
    const unread = { 'website-copy': { usable: false, words: 'Which?' } };
    const go = async (text, taken) => {
      const file = signed();
      const doc = path.join(path.dirname(file), 'copy.md');
      const edit = text && (() => fs.writeFileSync(doc, text));
      const seen = [];
      const seat = seats({ changes: true, taken, edit }, seen);
      const ask = async ({ task }) => ({ text: task.includes('"usable"')
        ? JSON.stringify(unread) : seat(task) });
      const left = await runHandOvers(file, {}, { ask });
      return { left: left.join(' '), seen };
    };
    // words alone, then spacing alone: held, and the reader is not asked
    for (const text of [null, ' The  hero\u200B line. ']) {
      const got = await go(text);
      assert.match(got.left, /has not confirmed/);
      assert.ok(!got.seen.includes('asker'));
    }
    assert.match((await go('A new line.', false)).left, /has not confirmed/);
    const yes = await go('A new line.');
    assert.equal(yes.left, '');
    assert.deepEqual(yes.seen, ['maker', 'asker']);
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

test('a dropped guide still unconfirmed holds a second run', async () => {
  const gap = { action: 'voice-over', is: 'a voice over', why: 'none' };
  const talks = [];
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
