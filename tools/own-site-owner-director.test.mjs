// LEDGER 4xe, 4xl: on an order judged by its owner the website-concept
// step runs whole except the judged marks: the blind bench and the
// distinctness judge are never asked, the creative director's review and
// send-back still run. Scripted sessions; nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

const submit = (input) => session(async (r) => {
  const out = (await r.dispatch('artifact_submit', input())).text;
  if (!/"ok":\s*true/.test(out)) throw new Error(`refused: ${out}`);
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});
const isBench = (t) => /^Ten/.test(t);
const isJudge = (t) => /distinct/i.test(t.slice(0, 200));

async function owned(name, verdicts) {
  const w = await prepare(name);
  const o = read(w.file);
  o.judgeBy = 'owner';
  fs.writeFileSync(w.file, `${JSON.stringify(o, null, 2)}\n`);
  const one = versioned(good(w, await keptOf()));
  const ask = scriptedAsk(verdicts);
  const r = await make(w, {}, inOrder(...verdicts.map(() => submit(one))),
    ask.ask);
  return { w, ask, r };
}

test('4xl: an owner order asks no bench and no distinctness judge, and '
  + 'the director reviews, sends back and approves', async () => {
  const { w, ask, r } = await owned('own-dir',
    ['changes-asked', 'approved']);
  assert.equal(r.code, 0, r.out);
  assert.equal(ask.seen.filter(isBench).length, 0, 'the bench was asked');
  assert.equal(ask.seen.filter(isJudge).length, 0, 'the judge was asked');
  const reviews = ask.seen.filter((t) => !isBench(t));
  assert.equal(reviews.length, 2, 'the review ran twice (send-back)');
  const rec = read(w.file).records.find((x) =>
    x.artifact === 'website-concept');
  assert.equal(rec.reviewFiles.length, 2);
});

test('4xl: without judgeBy the bench is still asked', async () => {
  const w = await prepare('own-dir-default');
  const one = versioned(good(w, await keptOf()));
  const ask = scriptedAsk(['approved']);
  await make(w, {}, inOrder(submit(one)), ask.ask);
  assert.ok(ask.seen.some(isBench), 'the default order skipped the bench');
});

test('4xt: the fresh-eyes reader sends back a concept it cannot read '
  + 'as the client\'s business, then the review runs', async () => {
  const w = await prepare('own-fresh');
  const o = read(w.file);
  o.judgeBy = 'owner';
  o.freshEyes = { sector: ['software'], offer: ['system'] };
  fs.writeFileSync(w.file, `${JSON.stringify(o, null, 2)}\n`);
  const kept = await keptOf();
  const one = versioned(good(w, kept));
  const inner = scriptedAsk(['approved']);
  let readers = 0;
  const ids = kept.slice(0, 5).map((c) => c.id);
  const ask = (a) => {
    if (!/^Below are the first screens/.test(a.task)) return inner.ask(a);
    readers += 1;
    const say = readers === 1 ? ['Construction firm', 'building works']
      : ['Software company', 'business systems'];
    return Promise.resolve({ text: JSON.stringify(Object.fromEntries(
      ids.map((id) => [id, { sector: say[0], offer: say[1] }]))),
    costUsd: 0.01, model: 'x' });
  };
  const r = await make(w, {}, inOrder(submit(one), submit(one)), ask);
  assert.equal(r.code, 0, r.out);
  assert.equal(readers, 2, 'the reader ran again on the revision');
  assert.equal(inner.seen.filter((t) => !isBench(t)).length, 1);
});
