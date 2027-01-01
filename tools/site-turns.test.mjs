// One short line per screen a product's scroll turn shows: the screens
// are the signed concept's, English by the writer, Arabic by the seat
// and the gate, a missing or claiming line refused.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { factsOf } from './lib/site-facts.mjs';
import { turnLines, turnScreens } from './lib/site-turns.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { plantScreens } from './lib/planted-screens.mjs';
import { MarketingWebsiteCopyBody } from
  '../packages/contract/src/marketing-art-website-copy.ts';

const order = () => plantScreens(JSON.parse(fs.readFileSync(
  `${FROZEN}/order.json`, 'utf8')));
const asked = (task) => JSON.parse(task.slice(task.lastIndexOf('\n[') + 1));

function ctxOf({ en = (l) => l, ar = (l) => l } = {}) {
  const tasks = [];
  const seat = async ({ step, task }) => {
    tasks.push(task);
    const lines = asked(task.split('\nYour answer:')[0]);
    return JSON.stringify({ lines: step.startsWith('turns-en')
      ? en(lines.map((l) => ({ screen: l.screen,
        en: 'Your team sees the work in one place.' })))
      : lines.map((l) => ({ id: l.id, ar: 'ترون العمل في مكان واحد.' })) });
  };
  return { tasks, order: order(), seat,
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'turns-')),
    pageGate: async (lines) => ({ approved: true, lines: ar(lines) }) };
}
const run = (ctx) => turnLines({ ...ctx, order: undefined,
  screenAssets: ctx.order.screenAssets }, factsOf(order()),
conceptOf(order()));

test('the screens are the concept\'s turns, in its order', () => {
  const got = turnScreens(conceptOf(order()), factsOf(order()).products);
  assert.deepEqual(got.map((s) => s.screen), ['broker-home',
    'company-fleet', 'company-medical', 'client-claims',
    'marketing-content-calendar', 'marketing-concepts']);
  assert.equal(got[5].product, 'MubinFlow - Marketing');
});

test('each screen gets one line in both languages', async () => {
  const ctx = ctxOf();
  const got = await run(ctx);
  MarketingWebsiteCopyBody.shape.turns.parse(got);
  assert.equal(got.length, 6);
  assert.match(got[0].line.ar, /[\u0600-\u06FF]/);
  assert.match(ctx.tasks[0], /A month of posts/);
});

test('a missing line, a figure or a promise is refused', async () => {
  for (const en of [(l) => l.slice(1),
    (l) => l.map((x) => ({ ...x, en: 'Close 30 claims a day.' })),
    (l) => l.map((x) => ({ ...x, en: 'This will save you time.' }))]) {
    await assert.rejects(run(ctxOf({ en })), /turns-en/);
  }
  await assert.rejects(run(ctxOf({ ar: (l) => l.slice(1) })), /turn-1/);
});
