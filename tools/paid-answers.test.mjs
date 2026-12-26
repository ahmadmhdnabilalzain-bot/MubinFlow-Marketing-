// The paid door keeps an accepted answer by the whole request: the same
// request again buys nothing, any changed part of it buys that call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { generateWith } from './lib/gen-loop-ports.mjs';
import { kept } from './lib/paid-answers.mjs';
import { readAnswer } from './lib/gen-loop-answer.mjs';
import { LoopRefusal } from './lib/gen-loop-config.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const dir = tempDir('paid-answers-');
const bin = path.join(dir, 'bin');
const calls = path.join(dir, 'calls');
fs.mkdirSync(bin);
fs.writeFileSync(calls, '');
// a stand-in command: counts its runs; a review is answered in its shape
fs.writeFileSync(path.join(bin, 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
const model = a[a.indexOf("--model") + 1];
let inp = "";
process.stdin.on("data", (d) => (inp += d));
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  const n = fs.readFileSync(${JSON.stringify(calls)}, "utf8").length;
  const said = JSON.parse(inp).message.content.at(-1).text;
  const checked = [...said.matchAll(/^## segment (\\S+)$/gm)]
    .map((m) => ({ segment: m[1], reason: "read" }));
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: model.includes("opus")
      ? JSON.stringify({ adjustments: [], checked }) : "draft " + n,
    session_id: "s", modelUsage: { [model]: {} }, usage: {} }));
});
`, { mode: 0o755 });
process.env.PATH = `${bin}${path.delimiter}${process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
writeCap(path.join(process.env.MF_JOBS_ROOT, 'internal', 'INT-kept'), 100);

const bought = () => fs.readFileSync(calls, 'utf8').length;
const spent = async (fn) => {
  const was = bought();
  const out = await fn();
  return [bought() - was, out];
};
const at = (step = 'one', role = 'logo-designer') => ({ job: 'INT-kept',
  step, role, service: 'logo-and-identity' });
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
const req = { model: 'claude-sonnet-5-6', system: 'You answer.',
  task: 'Name one bakery.', work: 'draft' };
const ask = (over = {}, ctx = at()) => withUsage(ctx,
  () => claudeAsk({ ...req, ...over }));

test('the same accepted request is bought once; any changed part again',
  async () => {
    const one = () => kept(() => ask());
    const [first, a] = await spent(one);
    const [again, b] = await spent(one);
    assert.deepEqual([first, again], [1, 0]);
    assert.equal(b.text, a.text);
    assert.equal(b.costUsd, 0);
    for (const [over, ctx] of [[{ system: 'You reply.' }], [{ task: 'Two.' }],
      [{ files: [{ name: 'a.png', bytes: PNG }] }],
      [{ model: 'claude-opus-5-6' }], [{}, at('two')],
      [{}, at('one', 'creative-director')]]) {
      const [n] = await spent(() => kept(() => ask(over, ctx)));
      assert.equal(n, 1, JSON.stringify([over, ctx?.step, ctx?.role]));
    }
  });

test('two asks of the same words in one step stay two', async () => {
  const two = () => kept(async () => [await ask({ task: 'Twins.' }),
    await ask({ task: 'Twins.' })]);
  const [first, a] = await spent(two);
  const [again, b] = await spent(two);
  assert.deepEqual([first, again], [2, 0]);
  assert.deepEqual(b.map((x) => x.text), a.map((x) => x.text));
});

test('what the caller refused, and what no caller keeps, is bought again',
  async () => {
    const refused = () => kept(async () => {
      await ask({ task: 'Refuse me.' });
      throw new Error('refused');
    }).catch(() => {});
    assert.equal((await spent(refused))[0], 1);
    assert.equal((await spent(refused))[0], 1);
    const bare = () => ask({ task: 'Bare.' });
    assert.equal((await spent(bare))[0], 1);
    assert.equal((await spent(bare))[0], 1);
  });

test('a finished loop run again buys nothing; a changed file buys',
  async () => {
    const run = (bytes) => kept(() => generateWith({ id: 'INT-kept:l',
      kind: 'text', service: 'logo-and-identity', task: 'A tag line.' },
    (c) => withUsage(at(`l-${c.step}`), () => claudeAsk({ ...c,
      ...(c.channel ? {} : { work: c.work ?? 'draft' }),
      files: [{ name: 'a.png', bytes }] })),
    { config: config(false), folder: { job: 'INT-kept',
      root: process.env.MF_JOBS_ROOT } }));
    const [first, a] = await spent(() => run(PNG));
    const [again, b] = await spent(() => run(PNG));
    assert.ok(first > 0, 'the first run asks');
    assert.equal(again, 0, `a finished loop bought ${again} again`);
    assert.equal(b.content, a.content);
    const [changed] = await spent(() => run(Buffer.concat([PNG, PNG])));
    assert.ok(changed > 0, 'a changed file was never seen');
  });

test('an answer the loop cannot read is bought again, its repair is not',
  async () => {
    const run = () => kept(() => {
      let seen = 0;
      return readAnswer((t) => ask({ task: t }, at('shape')), 'Shape.',
        (text) => {
          if (seen++ === 0) throw new LoopRefusal('not the shape');
          return text;
        });
    });
    const [first, a] = await spent(run);
    const [again, b] = await spent(run);
    assert.deepEqual([first, again], [2, 1]);
    assert.ok(b && a);
  });
