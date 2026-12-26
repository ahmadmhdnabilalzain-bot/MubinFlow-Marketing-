// A talk a dead run left unsettled, with no silent turn, is taken up by
// the host's own pass: it is asked again or it has its row. No command is
// run by hand. Stand-in seats and a mock clock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import './lib/ts-load.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { atHome } from './lib/talk-home.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { settle } from './lib/talks.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';

const J = JSON.stringify;
const START = Date.parse('2026-12-01T08:00Z');
const hand = (a) => [`hand-over/${a}@1>web-developer`, 'hand-over', 'order'];
// [talk id, channel, the file it is kept in]
const KINDS = [hand('website-copy'), hand('website-brief'),
  hand('website-design'), ['page-review:home@1', 'page-review', 'order'],
  ['chat-reply:m1@1', 'chat-reply', 'reply'],
  ['study-sheet:1', 'study-sheet', 'study'],
  ['rule-reading:r1@1', 'rule-reading', 'rules']];

/** The talk as last saved when the run dies in the call of `stage`. A
 * killed process runs no clean-up, so what the throw files goes to a
 * folder nothing reads. */
async function left(id, channel, stage) {
  const lost = fs.mkdtempSync(path.join(os.tmpdir(), 'lost-'));
  const talks = atHome([], { file: path.join(lost, 'o.json'), job: 'J1' });
  let snap;
  const die = (s) => {
    if (s !== stage || snap) return;
    snap = J(talks[0]);
    throw new Error('dead');
  };
  const spec = { id, channel, opener: 'web-developer',
    answerer: 'graphic-designer', about: 'Which screen?', rounds: 1,
    material: async () => 'The work.', save: async () => {},
    read: async () => { die('read');
      return { settled: false, words: 'Which screen?' }; },
    again: async () => { die('answer'); return 'For phones.'; },
    act: async () => ({ nothing: true }),
    rule: async () => { die('rule'); return ruled('Name it.', false); },
    have: async () => { die('have'); return had('I have it.'); } };
  await settle(talks, spec).catch((e) => { if (!snap) throw e; });
  return JSON.parse(snap);
}

const records = () => {
  const made = { artifact: 'website-design', role: 'graphic-designer',
    round: 1, files: ['doc.md'] };
  return [{ ...made, kind: 'make' },
    { artifact: 'website-build', role: 'web-developer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })];
};

/** An order folder holding one talk of each kind cut at `stage`. */
async function orderAt(stage) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'open-'));
  const file = path.join(dir, 'order.json');
  const order = { jobNumber: 'J1', talks: [], records: records(),
    signed: ['website-build', 'website-copy'] };
  fs.writeFileSync(path.join(dir, 'doc.md'), 'The hero line.');
  fs.mkdirSync(path.join(dir, 'talks'));
  const where = {};
  for (const [id, channel, at] of KINDS) {
    const talk = await left(id, channel, stage);
    if (at === 'order') order.talks.push(talk);
    else {
      where[id] = path.join(dir, 'talks', `${at}.talks.json`);
      fs.writeFileSync(where[id], J([talk]));
    }
  }
  fs.writeFileSync(file, J(order));
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  const turns = (id) => (where[id] ? read(where[id])[0]
    : read(file).talks.find((t) => t.id === id)).turns.length;
  return { file, turns };
}

/** One look of the host: the order's state, the failed step's sweep, and
 * the release of every row the clock may ask again. */
async function pass(port, file) {
  await port.state('c1', 'o1');
  await withOutcome(file, async () => ({ ok: false, code: 'failed',
    message: 'step' }), 'J1');
  for (const { matter } of openRows(file, 'J1').filter((r) => r.clock)) {
    await releaseRow(file, 'J1', { matter, words: '', by: 'clock',
      clock: true });
  }
}

for (const stage of ['read', 'answer', 'rule', 'have']) {
  test(`a death in the ${stage} call leaves no talk untouched`, async () => {
    mock.timers.enable({ apis: ['Date'], now: START });
    const { file, turns } = await orderAt(stage);
    const before = KINDS.map(([id]) => turns(id));
    const port = websiteOrderPort('c1', { o1: file },
      { main: async () => {} }, false,
      { 'hand-overs': { ask: async () => ({ text: '' }) } });
    for (let h = 0; h <= 30; h += 1) {
      mock.timers.setTime(START + h * 3600_000);
      await pass(port, file);
    }
    const rows = openRows(file, 'J1');
    const untouched = KINDS.map(([id]) => id).filter((id, i) =>
      turns(id) === before[i] && !rows.some((r) => r.matter === id));
    mock.timers.reset();
    assert.deepEqual(untouched, []);
  });
}
