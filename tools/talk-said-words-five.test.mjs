// The five checkers asked for "words": one that answers cleanly without
// them is asked twice, then only at the clock's times (10 minutes, 1 hour,
// 6 hours). Between those times a run asks it nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { sheetOf } from './lib/document-sheet.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { had } from './lib/had-testkit.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { trialOf } from './lib/interaction-trial.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { resumer } from './lib/social-order-sorted.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { interactionStep } from './lib/website-interaction.mjs';
import { onDisk } from './talk-probes/shelf.mjs';
import { ends, temp, upWords } from './talk-probes/version-kit.mjs';

const START = Date.parse('2026-12-01T08:00:00.000Z');
const MINUTES = [0, 0, 1, 2, 5, 9, 10, 11, 60, 61, 360];
const WOKEN = [[0, 2], [10, 2], [60, 2], [360, 2]];

/** Runs on a moving clock: at which of them the seat was asked. */
async function reads(t, seat, run, minutes = MINUTES) {
  t.mock.timers.enable({ apis: ['Date'], now: START });
  const got = [];
  for (const m of minutes) {
    t.mock.timers.setTime(START + m * 60_000);
    const was = seat.asked;
    await run().catch(() => {});
    if (seat.asked > was) got.push([m, seat.asked - was]);
  }
  return got;
}
const counter = () => ({ asked: 0 });
const loop = () => {
  const c = loopConfig();
  return { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } };
};

test('the document sheet checker', async (t) => {
  const seat = counter();
  const LINE = { area: 'product', say: 'It sorts post', page: '1' };
  const ask = async ({ role, task, system }) => {
    if (`${system} ${task}`.includes('you have this ruling')
      || task.includes('"ruling"')) return { text: had('I have it.') };
    if (role === 'client-onboarding') {
      return { text: JSON.stringify({ facts: [LINE] }) };
    }
    if (role === 'managing-director') {
      return { text: '{"stands":true,"words":"Keep the sheet."}' };
    }
    seat.asked += 1;
    return { text: '{"lost":[],"wrong":[]}' };
  };
  const state = { talks: onDisk([]) };
  const run = () => sheetOf({ ask, name: 'a.pdf', doc: 'doc-1',
    text: '[Page 1, text layer]\nIt sorts post.', keep: { state } });
  assert.deepEqual(await reads(t, seat, run), WOKEN);
});

test('the interaction plan reviewer', async (t) => {
  const seat = counter();
  const kept = scratch(ends());
  const review = () => {
    seat.asked += 1;
    return { score: 95, adjustments: [] };
  };
  const run = () => interactionStep(kept.ctx, deps({ review }));
  assert.deepEqual(await reads(t, seat, run), WOKEN);
});

test('the own module reviewer', async (t) => {
  const seat = counter();
  const dir = temp(ends(), 'mod-');
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<html><body></body></html>');
  const d = { catalogueRoot: dir, jobsRoot: dir, interact: async () => [],
    loop: loop(), ask: async (q) => {
      if (q.step !== 'review') {
        return { costUsd: 0, text: JSON.stringify({ words: 'Changed.',
          code: 'export default function mount() {}' }) };
      }
      if (!q.actions) return { costUsd: 0, text: upWords(q.task) };
      seat.asked += 1;
      return { costUsd: 0, text: '{"score":95,"adjustments":[]}' };
    } };
  const plan = { plan: {}, needsModule: [{ what: 'a lamp' }],
    behaviours: [] };
  const run = () => checkWithModules({ jobNumber: 'INT-p', order: {} }, d,
    plan, file, dir);
  // here the order's own taking-up wakes the talk and asks nobody, so
  // the reviewer is asked by the run after each time it is due. Rule (c):
  // a wait runs from the last call, here at 11 and then at 62
  assert.deepEqual(await reads(t, seat, run,
    [0, 0, 1, 2, 5, 9, 10, 11, 60, 61, 62, 361, 362, 363]),
  [[0, 2], [11, 2], [62, 2], [363, 2]]);
});

test('the interaction trial director', async (t) => {
  const seat = counter();
  const dir = temp(ends(), 'trial-');
  const frame = path.join(dir, 'f.png');
  const file = path.join(dir, 'build', 'index.html');
  fs.writeFileSync(frame, 'x');
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, '<p>page</p>');
  const d = { jobsRoot: dir, film: async () => [frame], loop: loop(),
    ask: async (q) => {
      if (!q.files) return { costUsd: 0, text: upWords(q.task) };
      seat.asked += 1;
      return { costUsd: 0, text: '{"score":95,"adjustments":[]}' };
    } };
  const check = trialOf({ jobNumber: 'INT-p', order: {} }, d,
    { plan: {}, behaviours: [] });
  assert.deepEqual(await reads(t, seat, () => check(file)), WOKEN);
});

test('the buyer choosing an idea', async (t) => {
  const seat = counter();
  const one = (say) => [{ say, source: 'test' }];
  const P = { buyer: one('A UAE florist')[0], today: one('On a phone'),
    cost: one('A date is missed'), difference: one('One book') };
  const ideas = { ideas: [1, 2, 3, 4].map((n) => ({ line: `line ${n}`,
    scene: `Scene ${n}`, contrast: 'two books', difference: 'One book',
    opens: { who: 'buyer', at: 'workplace' } })) };
  const ask = async ({ task }) => {
    if (!task.includes('<ideas>')) return { text: JSON.stringify(ideas) };
    seat.asked += 1;
    return { text: '{"pick":1}' };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'said-ideas-'));
  const input = { brief: { positioning: P }, piece: 'p1' };
  const resume = resumer(dir, () => 'INT-ideas');
  const run = () => resume('c', 'o1', 'idea-p1', input, async () => ({
    line: await ideaChooser(ask)({ ...input, door: (_s, _r, fn) => fn(),
      ...fileTalks(path.join(dir, 'talks.json')) }) }));
  assert.deepEqual(await reads(t, seat, run), WOKEN);
});
