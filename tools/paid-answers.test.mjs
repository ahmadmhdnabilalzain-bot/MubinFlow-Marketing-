// The paid door keeps an accepted answer by the whole request: the same
// request again buys nothing, any changed part of it buys that call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { generateWith } from './lib/gen-loop-ports.mjs';
import { answeredMedia, command, hasFile, hasSound }
  from './lib/paid-answers.mjs';
import { endSilentAsks } from './lib/ask-over.mjs';
import { HAVE_ASK, RULE_ASK } from './lib/talks.mjs';
import { FORM } from './lib/talk-say.mjs';
import { readAnswer } from './lib/gen-loop-answer.mjs';
import { asTalk } from './lib/paid-held.mjs';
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
  const away = !fs.existsSync(${JSON.stringify(path.join(dir, 'back'))});
  if (away && inp.includes("SILENT")) {
    // an overloaded service: what claude says when it can give no answer
    console.log(JSON.stringify({ type: "result", is_error: true,
      api_error_status: 529, result: "overloaded", session_id: "s",
      usage: {} }));
    return;
  }
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  const n = fs.readFileSync(${JSON.stringify(calls)}, "utf8").length;
  const said = JSON.parse(inp).message.content.at(-1).text;
  const checked = [...said.matchAll(/^## segment (\\S+)$/gm)]
    .map((m) => ({ segment: m[1], reason: "read" }));
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: model.includes("opus")
      ? JSON.stringify({ adjustments: [], checked })
      : said.includes("JSON") && !said.includes("NOTJSON")
        ? JSON.stringify({ draft: n }) : "draft " + n,
    session_id: "s", usage: {},
    modelUsage: { [said.includes("WRONG") ? "claude-haiku-4-5" : model]: {} },
  }));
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
  task: 'Name one bakery.', work: 'draft', read: (text) => text };
const ask = (over = {}, ctx = at()) => withUsage(ctx,
  () => claudeAsk({ ...req, ...over }));

test('the same accepted request is bought once; any changed part again',
  async () => {
    const one = () => command(() => ask());
    const [first, a] = await spent(one);
    const [again, b] = await spent(one);
    assert.deepEqual([first, again], [1, 0]);
    assert.equal(b.text, a.text);
    assert.equal(b.costUsd, 0);
    for (const [over, ctx] of [[{ system: 'You reply.' }], [{ task: 'Two.' }],
      [{ files: [{ name: 'a.png', bytes: PNG }] }],
      [{ model: 'claude-opus-5-6' }], [{}, at('two')],
      [{}, at('one', 'creative-director')]]) {
      const [n] = await spent(() => command(() => ask(over, ctx)));
      assert.equal(n, 1, JSON.stringify([over, ctx?.step, ctx?.role]));
    }
  });

test('two asks of the same words in one step stay two', async () => {
  const two = () => command(async () => [await ask({ task: 'Twins.' }),
    await ask({ task: 'Twins.' })]);
  const [first, a] = await spent(two);
  const [again, b] = await spent(two);
  assert.deepEqual([first, again], [2, 0]);
  assert.deepEqual(b.map((x) => x.text), a.map((x) => x.text));
});

test('what a reader took stays through a throw; two quiet throws renew it '
  + 'once', async () => {
  const fails = () => command(async () => {
    await ask({ task: 'Refuse me.' });
    throw new Error('refused');
  }).catch(() => {});
  const counts = [];
  for (let i = 0; i < 5; i += 1) counts.push((await spent(fails))[0]);
  assert.deepEqual(counts, [1, 0, 0, 1, 0]);
});

test('a finished loop run again buys nothing; a changed file buys',
  async () => {
    const run = (bytes) => command(() => generateWith({ id: 'INT-kept:l',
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

test('an answer the loop cannot read is never read back',
  async () => {
    const run = () => command(() => {
      let bad;
      return readAnswer(async (t, read) => (await ask({ task: t, read },
        at('shape'))).text, 'Shape.',
        (text) => {
          if ((bad ??= text) === text) throw new LoopRefusal('not it');
          return text;
        });
    });
    const [first, a] = await spent(run);
    const [again, b] = await spent(run);
    // the second bad answer says other words, so its repair is another call
    assert.deepEqual([first, again], [2, 2]);
    assert.ok(b && a);
  });

test('a picture or a sound already paid for is read back; a changed shape, '
  + 'picture or word is bought', async () => {
  let paid = 0;
  const op = { endpoint: 'fal-ai/x', body: { prompt: 'A shop front.',
    image_size: { width: 1080, height: 1350 }, image_urls: ['data:a'] } };
  const buy = (request) => command(() => withUsage(at('picture'),
    () => answeredMedia(request, async () => {
      paid += 1;
      return { ok: true, files: [new Uint8Array([paid, 2])], cost: 40_000 };
    }, hasFile)));
  const a = await buy(op);
  const b = await buy(op);
  assert.equal(paid, 1);
  assert.deepEqual([...b.files[0]], [...a.files[0]]);
  assert.equal(b.cost, 0);
  for (const body of [{ image_size: { width: 1080, height: 1920 } },
    { prompt: 'A shop window.' }, { image_urls: ['data:b'] }]) {
    await buy({ ...op, body: { ...op.body, ...body } });
  }
  assert.equal(paid, 4);
  const spoken = () => command(() => withUsage(at('voice'),
    () => answeredMedia({ text: 'Hello' }, async () => {
      paid += 1;
      return { ok: true, made: { bytes: Buffer.from('hi'), cost: 9 } };
    }, hasSound)));
  await spoken();
  const again = await spoken();
  assert.equal(paid, 5);
  assert.equal(Buffer.from(again.made.bytes).toString(), 'hi');
  assert.equal(again.made.cost, 0);
});

test('a render that failed is bought again', async () => {
  let paid = 0;
  const buy = () => command(() => withUsage(at('broken'),
    () => answeredMedia({ a: 1 }, async () => {
      paid += 1;
      return { ok: false, code: 'render-refused', message: 'no' };
    })));
  await buy();
  await buy();
  assert.equal(paid, 2);
});

const held = (fn) => command(async () => {
  await fn();
  throw Object.assign(new Error('held'), { held: true });
}).catch(() => {});

test('a declared talk ask under any step name is asked anew, held or not',
  async () => {
    for (const mark of [FORM.confirm, HAVE_ASK, RULE_ASK]) {
      const run = () => held(() => asTalk(() => ask(
        // a question declares no work: it has a channel
        { task: `${mark}\n\nthe case`, work: undefined,
          channel: 'floor-judge' }, at('review'))));
      assert.equal((await spent(run))[0], 1);
      assert.equal((await spent(run))[0], 1, mark.slice(0, 40));
    }
  });

test('an answer that cannot be read, or from another model, is not kept',
  async () => {
    for (const task of ['Reply with one JSON object only. NOTJSON',
      'WRONG model']) {
      const run = () => held(() => ask({ task, read: (t) => JSON.parse(t) },
        at('unread')).catch(() => {}));
      assert.equal((await spent(run))[0], 1);
      assert.equal((await spent(run))[0], 1, task);
    }
  });

test('two asks at once: what one refuses is its own, not the other\'s',
  async () => {
    const run = () => command(async () => {
      let done;
      const other = new Promise((r) => { done = r; });
      let bad;
      await Promise.all([
        readAnswer(async (t, read) => {
          const got = await ask({ task: t, read }, at('r'));
          await other;
          return got.text;
        }, 'Refused once.', (x) => {
          if ((bad ??= x) === x) throw new LoopRefusal('no');
          return x;
        }),
        ask({ task: 'Kept.' }, at('s')).then(done),
      ]);
    });
    assert.equal((await spent(run))[0], 3);
    // the other's answer is read back; the refused one and the repair of
    // its new words are bought
    assert.equal((await spent(run))[0], 2);
    const [n] = await spent(() => command(() => ask({ task: 'Kept.' },
      at('s'))));
    assert.equal(n, 0);
  });

test('a seat with no answer keeps its mark: asked twice, then its clock',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'],
      now: Date.parse('2026-12-01T06:00:00Z') });
    const asks = ['SILENT bakery.'].map((task) =>
      () => command(() => ask({ task })));
    assert.equal(asks.length, 1);
    for (const one of asks) {
      for (let n = 0; n < 4; n += 1) {
        await assert.rejects(one(), { noAnswer: true });
      }
    }
    fs.writeFileSync(path.join(dir, 'back'), '');
    t.mock.timers.setTime(Date.parse('2026-12-09T06:00:00Z'));
    for (const one of asks) assert.equal((await spent(one))[0], 1);
  });

test('a silent ask ended at delivery is never asked again', async () => {
  fs.rmSync(path.join(dir, 'back'), { force: true });
  const one = () => command(() => ask({ task: 'SILENT cake.' }));
  for (let n = 0; n < 2; n += 1) {
    await assert.rejects(one(), { noAnswer: true });
  }
  endSilentAsks(path.join(process.env.MF_JOBS_ROOT, 'internal',
    'INT-kept'));
  fs.writeFileSync(path.join(dir, 'back'), '');
  const was = bought();
  await assert.rejects(one(), (e) => Boolean(e.held));
  assert.equal(bought(), was);
});
