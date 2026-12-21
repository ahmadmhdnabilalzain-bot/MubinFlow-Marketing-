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
