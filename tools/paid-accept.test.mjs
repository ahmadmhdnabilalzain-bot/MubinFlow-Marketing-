// An answer is kept only once its caller's reading function took it, a
// filed one is never deleted, a talk's question is always asked anew.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { answeredMedia, command, hasFile } from './lib/paid-answers.mjs';
import { settle } from './lib/talks.mjs';
import { FORM } from './lib/talk-say.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const dir = tempDir('paid-accept-');
const calls = path.join(dir, 'calls');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
// the stand-in answers with the words after "SAY " in its task
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
let inp = "";
process.stdin.on("data", (d) => (inp += d));
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  const task = JSON.parse(inp).message.content.at(-1).text;
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: /SAY ([^\\n]*)/.exec(task)?.[1] ?? "fine", session_id: "s",
    usage: {}, modelUsage: { [a[a.indexOf("--model") + 1]]: {} } }));
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
writeCap(path.join(dir, 'jobs', 'internal', 'INT-acc'), 100);

const bought = () => fs.readFileSync(calls, 'utf8').length;
const spent = async (fn) => {
  const was = bought();
  await fn();
  return bought() - was;
};
const at = (step, role = 'logo-designer') => ({ job: 'INT-acc', step, role,
  service: 'logo-and-identity' });
const ask = (task, read, step = 'one', role) => withUsage(at(step, role),
  () => claudeAsk({ model: 'claude-sonnet-5-6', system: 'You answer.',
    task, work: 'draft', read }));
const words = (t) => JSON.parse(t).words.trim() !== '';
const stop = () => { throw Object.assign(new Error('held'), { held: true }); };
/** A command that ends held after `fn`. */
const held = (fn) => () => command(async () => { await fn(); stop(); })
  .catch(() => {});

test('1: a talk\'s question is asked anew under any step name', async () => {
  const talks = [];
  const run = held(() => settle(talks, { id: `used/${talks.length}`,
    channel: 'hand-over', opener: 'copywriter', answerer: 'web-developer',
    about: 'A doubt.', again: async () => 'An answer.',
    read: async () => {
      // the opener's own question, as the talk road asks it
      await withUsage(at('notes'), () => claudeAsk({ channel: 'floor-judge',
        model: 'claude-sonnet-5-6', system: 'You answer.',
        task: `${FORM.confirm}\nSAY nonsense`, read: (t) => t }));
      throw new Error('unreadable');
    } }).catch(() => {}));
  assert.equal(await spent(run), 1);
  talks.length = 0;
  assert.equal(await spent(run), 1);
});

test('2: an answer its reading function does not take is not kept',
  async () => {
    for (const [said, read] of [['...', (t) => t], ['{"words":""}', words],
      ['not JSON', words], ['{"a":1}', (t) => JSON.parse(t).b]]) {
      const run = held(() => ask(`SAY ${said}`, read, 'two'));
      assert.equal(await spent(run), 1, said);
      assert.equal(await spent(run), 1, `${said} again`);
    }
  });

test('2: an accepted answer is read back', async () => {
  const run = held(() => ask('SAY {"words":"yes"}', words, 'two-b'));
  assert.equal(await spent(run), 1);
  assert.equal(await spent(run), 0);
});

test('3: what is filed stays through a later error that read it back',
  async () => {
    const one = () => ask('SAY kept', (t) => t, 'three');
    assert.equal(await spent(held(one)), 1);
    assert.equal(await spent(() => command(async () => {
      await one();
      throw new Error('later');
    }).catch(() => {})), 0);
    assert.equal(await spent(held(one)), 0);
  });

test('4: a maker\'s answer nobody took is asked again, after a checker '
  + 'asked', async () => {
  const maker = () => ask('SAY draft', () => false, 'four', 'logo-designer');
  const checker = () => ask('SAY seen', (t) => t, 'four',
    'quality-reviewer');
  const run = () => command(async () => {
    await maker();
    await checker();
    throw new Error('refused');
  }).catch(() => {});
  assert.equal(await spent(run), 2);
  assert.equal(await spent(() => command(maker)), 1);
});

test('5: a render its caller did not take is bought again', async () => {
  let paid = 0;
  const buy = (reading) => command(() => withUsage(at('five'),
    () => answeredMedia({ n: reading ? 1 : 2 }, async () => {
      paid += 1;
      return { ok: true, files: reading ? [new Uint8Array([1])] : [] };
    }, reading ?? hasFile)));
  await buy();
  await buy();
  assert.equal(paid, 2);
  await buy(hasFile);
  await buy(hasFile);
  assert.equal(paid, 3);
});
