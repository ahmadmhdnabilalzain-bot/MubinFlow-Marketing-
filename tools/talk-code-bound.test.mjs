// The reviewer's yes holds for the code it was said about and no other:
// changed code is reviewed anew, unchanged code never twice. The campaign
// directions waiting on a talk hold for their own brief alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { had, ruled, lifting, liftingText }
  from './lib/had-testkit.mjs';
import { checkWithModules } from './lib/own-module-step.mjs';
import { makeDirections } from './lib/social-directions.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'bound-'));
const code = (n) => `export default function mount() { return ${n}; }`;
const answer = (score) => JSON.stringify({ score, adjustments: score >= 90
  ? [] : [{ what: 'sharper', where: 'lamp', rule: 'contrast' }],
  words: 'My verdict on the module.' });

function lamp() {
  const dir = temp();
  const file = path.join(dir, 'index.html');
  const at = { code: 1, score: 100, yes: true, reviewed: [], writes: 0 };
  const c = loopConfig();
  const deps = { catalogueRoot: dir, jobsRoot: dir, interact: async () => [],
    loop: { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } },
    ask: async (q) => {
      const say = (text) => ({ costUsd: 0, text });
      if (liftingText(q)) return liftingText(q);
      if (q.task.includes('this ruling')) {
        return say(at.yes ? had('I have it.')
          : JSON.stringify({ confirmed: false, words: 'Say it again.' }));
      }
      if (q.task.includes('"stands"')) {
        return say(ruled('Use the module.'));
      }
      if (q.step !== 'review') {
        at.writes += 1;
        return say(JSON.stringify({ words: 'Changed.', code: code(at.code),
          settled: true }));
      }
      if (q.task.includes('[DATA the module')) at.reviewed.push(at.code);
      return say(answer(at.score));
    } };
  const run = () => {
    fs.writeFileSync(file, '<html><body></body></html>');
    return checkWithModules({ jobNumber: 'J-1', order: {} }, deps,
      { plan: {}, needsModule: [{ what: 'a lamp' }], behaviours: [] },
      file, dir).catch((e) => [e.message]);
  };
  // the code changed on disk: the filed source of the module
  const edit = (n) => fs.writeFileSync(path.join(dir, 'org', 'own-modules',
    'a-lamp.ts'), `${code(n)}\n`);
  return { at, run, edit };
}

test('changed code is reviewed anew, the same code never twice', async () => {
  const { at, run, edit } = lamp();
  assert.deepEqual(await run(), []);
  const paid = () => [at.writes, at.reviewed.length];
  const [writes, first] = paid();
  assert.ok(first);
  assert.deepEqual(await run(), []);
  assert.deepEqual(await run(), []);
  assert.deepEqual(paid(), [writes, first], 'unchanged code was paid for');
  // the one paid step of changed code is its review
  at.code = 2;
  edit(2);
  assert.deepEqual(await run(), []);
  assert.deepEqual(paid(), [writes, first + 1]);
  assert.equal(at.reviewed.at(-1), 2, 'the new code went unreviewed');
  // a write follows only where that review asks for it
  Object.assign(at, { code: 3, score: 10 });
  edit(3);
  await run();
  assert.ok(at.reviewed.includes(3), 'the new code went unreviewed');
  assert.ok(at.writes > writes, 'the review asked for a write');
  const spent = paid();
  await run();
  assert.deepEqual(paid(), spent);
});

test('a late yes files the code it was about, and only that', async (t) => {
  t.mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-01-05T08:00:00Z') });
  const { at, run, edit } = lamp();
  Object.assign(at, { score: 60, yes: false });
  assert.ok((await run()).length);
  const seen = [at.writes, at.reviewed.length];
  at.yes = true;
  t.mock.timers.tick(11 * 60_000);
  assert.deepEqual(await run(), []);
  assert.deepEqual([at.writes, at.reviewed.length], seen);
  Object.assign(at, { code: 3, score: 10 });
  edit(3);
  await run();
  assert.ok(at.reviewed.includes(3), 'the new code went unreviewed');
});

test('a changed brief has its own three directions', async (t) => {
  t.mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-01-05T08:00:00Z') });
  const file = path.join(temp(), 'talks.json');
  const asked = [];
  const three = (s) => JSON.stringify({ pick: 1, options: [
    { say: `Bread arrives before ${s} sits down`, why: 'Mornings' },
    { say: 'One baker answers when an order must change', why: 'Trust' },
    { say: 'Every loaf shows the hour it left the oven', why: 'Fresh' }] });
  let yes = false;
  const say = async (_role, step, task) => {
    if (task && lifting(task)) return lifting(task);
    if (step === 'have') {
      return yes ? had('I have it.')
        : JSON.stringify({ confirmed: false, words: 'Say it again.' });
    }
    if (step === 'rule') return ruled('Work from the first.');
    if (step !== 'read') return 'The first.';
    return JSON.stringify(yes ? { settled: true, words: 'Yes.' }
      : { settled: false, words: 'Which moment comes first?' });
  };
  const run = (brief) => makeDirections({ brief, say, ...fileTalks(file),
    order: 'o-1', dir: path.dirname(file), ask: async (q) => {
      asked.push(q.task);
      return { text: three(brief.who) };
    } });
  await assert.rejects(run({ who: 'the guest' }), { name: 'TalkHeld' });
  yes = true;
  t.mock.timers.tick(11 * 60_000);
  const got = await run({ who: 'the family' });
  assert.match(got.options[0].say, /the family/);
});
