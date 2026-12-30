// A catch around a seat's ask never turns silence into words: it rethrows
// it (lib/seat-silence.mjs), or its place is listed with why it may stay
// (tools/fixtures/seat-catches.json). And the first silent writer ends the
// card step, which waits for no other one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { cardOrder } from './lib/card-steps-testkit.mjs';
import { draftCards } from './lib/concept-cards.mjs';
import { isSilence, noAnswer } from './lib/seat-silence.mjs';
import { treeOf } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP = /\.test\.|testkit|standin|probe|fixtures|node_modules|dist\//;
const ASK = new RegExp('\\b(claudeAsk|modelAsk|askSeat|askAgain|askJudge|'
  + 'seatJson|seatRepaired|seatAsk|runSeat|askClaude|ask|say|seat)\\)?\\(|'
  + '\\??\\.ask\\b|\\bwithUsage\\(');
const HEARS = /\bthrow\b|isSilence|unlessSilent|noAnswer/;

/** The catches of `code` around a seat's ask that may swallow silence. */
function swallowing(code, file) {
  let n = 0;
  const walk = (node) => {
    let tried;
    let caught;
    if (node.type === 'TryStatement' && node.handler) {
      [tried, caught] = [node.block, node.handler.body];
    }
    if (node.type === 'CallExpression'
      && node.callee?.property?.name === 'catch') {
      [tried, caught] = [node.callee.object, node.arguments[0]];
    }
    const text = (x) => (x ? code.slice(x.start, x.end) : '');
    if (tried && ASK.test(text(tried)) && !HEARS.test(text(caught))) n += 1;
    for (const c of Object.values(node).flat()) {
      if (typeof c?.type === 'string') walk(c);
    }
  };
  walk(treeOf(code, file));
  return n;
}

const sources = () => ['tools', ...fs.readdirSync(path.join(ROOT,
  'packages')).map((p) => `packages/${p}/src`)]
  .filter((d) => fs.existsSync(path.join(ROOT, d)))
  .flatMap((d) => fs.readdirSync(path.join(ROOT, d), { recursive: true })
    .map((f) => `${d}/${f}`))
  .filter((f) => /\.(mjs|ts)$/.test(f) && !SKIP.test(f));

test('a planted catch that turns silence into words is counted', () => {
  assert.equal(swallowing('try { await ask(q); } catch (e) { say = e; }\n'
    + 'await ask(q).catch(unlessSilent(null));\n'
    + 'try { await ask(q); } catch (e) { throw e; }', 'x.mjs'), 1);
});

test('every catch that may swallow silence is listed, with why', () => {
  const found = Object.fromEntries(sources().sort().map((f) => [f,
    swallowing(fs.readFileSync(path.join(ROOT, f), 'utf8'), f)])
    .filter(([, n]) => n > 0));
  const listed = JSON.parse(fs.readFileSync(path.join(ROOT,
    'tools/fixtures/seat-catches.json'), 'utf8')).files;
  assert.deepEqual(found, Object.fromEntries(Object.entries(listed)
    .map(([f, [n]]) => [f, n])));
  for (const [f, [, why]] of Object.entries(listed)) {
    assert.ok(why.length > 10, `${f} says no why`);
  }
});

test('the first silent writer ends the card step', { timeout: 20_000 },
  async () => {
    const order = JSON.parse(fs.readFileSync(cardOrder(), 'utf8'));
    let asked = 0;
    // the first is silent; the others never come back at all
    const ask = () => {
      asked += 1;
      return asked === 1 ? Promise.reject(noAnswer('nothing came'))
        : new Promise(() => {});
    };
    await assert.rejects(draftCards(order, { job: 'job-1', ask,
      models: { cd: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6' },
      jobsRoot: path.dirname(cardOrder()) }), isSilence);
  });
