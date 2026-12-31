// Inside a talk only the question put to a seat goes by its turn: the same
// turn after a death is given back, a new turn is new. Work is kept like
// any other, and a remake carries what was refused, so it is new by itself.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { command } from './lib/paid-answers.mjs';
import { asTalk } from './lib/paid-held.mjs';
import { HAVE_ASK } from './lib/talks.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { ALL_POINTS } from './lib/points-testkit.mjs';

const dir = tempDir('paid-turn-');
const calls = path.join(dir, 'calls');
const say = path.join(dir, 'say');
const YES = JSON.stringify({ confirmed: true, words: 'I have it.',
  points: ALL_POINTS });
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
fs.writeFileSync(say, YES);
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
process.stdin.resume();
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: fs.readFileSync(${JSON.stringify(say)}, "utf8"),
    session_id: "s", usage: {},
    modelUsage: { [a[a.indexOf("--model") + 1]]: {} } }));
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
writeCap(path.join(dir, 'jobs', 'internal', 'INT-turn'), 100);

const bought = () => fs.readFileSync(calls, 'utf8').length;
const spent = async (fn) => {
  const was = bought();
  await command(fn);
  return bought() - was;
};
const ask = (o) => withUsage({ job: 'INT-turn', step: 'turn',
  role: 'logo-designer', service: 'logo-and-identity' },
() => claudeAsk({ model: 'claude-sonnet-5-6', system: 'You answer.',
  ...o }));
const talk = (turns) => ({ id: 'floor/1', turns: Array(turns).fill({}) });
const question = (turns, task = `Do you have it?\n${HAVE_ASK}`) => () =>
  asTalk(() => ask({ task, channel: 'floor-judge' }), talk(turns));

test('a question is given back for the same turn, asked for a new one',
  async () => {
    assert.equal(await spent(question(2)), 1);
    assert.equal(await spent(question(2)), 0);
    assert.equal(await spent(question(3)), 1);
  });

test('a no, or words that cannot be read, are never given back',
  async () => {
    fs.writeFileSync(say, JSON.stringify({ confirmed: false,
      words: 'I do not.', points: ALL_POINTS }));
    assert.equal(await spent(question(4)), 1);
    assert.equal(await spent(question(4)), 1);
    fs.writeFileSync(say, 'something else');
    assert.equal(await spent(question(5)), 1);
    assert.equal(await spent(question(5)), 1);
  });

test('work declared inside a talk is kept; a remake that carries the '
  + 'refused work is new', async () => {
  const made = (task) => () => asTalk(() => ask({ task, work: 'draft' }),
    talk(2));
  fs.writeFileSync(say, 'A page.');
  assert.equal(await spent(made('Write the page.')), 1);
  assert.equal(await spent(made('Write the page.')), 0);
  assert.equal(await spent(made('Write the page.\nRefused: A page.\n'
    + 'Points: too long.')), 1);
});

test('two orders of one client with the same talk id and turn never share',
  async () => {
    fs.writeFileSync(say, YES);
    const at = (job) => () => withUsage({ job, step: 'turn',
      role: 'logo-designer', service: 'logo-and-identity' }, () => asTalk(
      () => claudeAsk({ model: 'claude-sonnet-5-6', system: 'You answer.',
        task: `Do you have it?\n${HAVE_ASK}`, channel: 'floor-judge' }),
      talk(2)));
    for (const job of ['INT-turn-a', 'INT-turn-b']) {
      writeCap(path.join(dir, 'jobs', 'internal', job), 100);
      assert.equal(await spent(at(job)), 1, job);
      assert.equal(await spent(at(job)), 0, job);
    }
  });
