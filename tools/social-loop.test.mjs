// The social writer on the generation loop (LEDGER 4ty, 4ts): with the
// review held it stops at the draft and makes no post; with the hold
// off (a test config only) all five steps run. A scripted ask stands in
// for the seat: no model call.
import { isRuleRead, ruleAnswer } from './lib/rule-read-standin.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scratchFolder } from './lib/scratch-folder.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { inTerms } from './lib/social-order-terms.mjs';
import { loopWriter, ReviewHeld, parsePieces } from './lib/social-loop.mjs';

const post = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread at 7 am.', ar: 'خبز منذ السابعة.' } };
const calls = [];
const ids = (t) => [...t.matchAll(/## segment (\S+)/g)].map((m) => m[1]);
const ask = async (c) => {
  if (isRuleRead(c)) return { text: ruleAnswer(c.task), costUsd: 0,
    model: c.model };
  calls.push(c.step);
  const text = c.step === 'review'
    ? JSON.stringify({ adjustments: [], checked: ids(c.carried).map(
      (id) => ({ segment: id, reason: 'read' })) })
    : JSON.stringify([post]);
  return { text, model: c.model };
};
const held = loopConfig();
const open = { ...held, reviewHold: { held: false, rule: '4ts' } };

test('held: the draft is made, nothing becomes a post', async () => {
  calls.length = 0;
  let rec;
  const write = loopWriter(ask, { folder: scratchFolder(),
    config: held,
    onRecord: (r) => { rec = r; } });
  await assert.rejects(write({ business: 'K', languages: ['en'] },
      ['2026-12-28'], 'ig'),
    (e) => e instanceof ReviewHeld && /review held \(4ts\)/.test(e.message));
  assert.deepEqual(calls, ['draft']);
  assert.equal(rec.status, 'review-held');
});
test('planted: with the hold off the five steps run', async () => {
  calls.length = 0;
  const write = loopWriter(ask, { folder: scratchFolder(),
    config: open });
  const got = await write({ business: 'K', languages: ['en'] }, ['2026-12-28'],
      'ig');
  assert.deepEqual(calls, ['draft', 'review']);
  assert.equal(got[0].caption.en, post.caption.en);
});
test('a draft with no list of posts is refused', () => {
  assert.throws(() => parsePieces('no posts here'), /no list/);
});
test('planted: a caption that names two products is refused after two '
  + 'repairs, never at the writer\'s first word', async () => {
  const two = 'MubinFlow - Marketing and MubinFlow - Legal.';
  const bad = { ...post, caption: { en: two,
    ar: post.caption.ar } };
  const badAsk = async (c) => ({ text: JSON.stringify([bad]),
    model: c.model });
  const write = loopWriter(badAsk, { folder: scratchFolder(),
    config: { ...held,
    reviewHold: { held: true, rule: '4ts' } } });
  // held: stops at the draft before the gate (no text is made)
  await assert.rejects(write({ business: 'K', languages: ['en'] },
      ['2026-12-28'], 'ig'),
    ReviewHeld);
  const reviewAsk = async (c) => c.step === 'review' ? ask(c)
    : badAsk(c);
  const open2 = loopWriter(reviewAsk, { folder: scratchFolder(),
    config: open });
  const why = [];
  const never = inTerms({ write: open2,
    repair: async (_b, w, x) => { why.push(...x); return w; } });
  await assert.rejects(never.write({ business: 'K', languages: ['en'] },
      ['2026-12-28'],
    'ig'), /4yy/);
  assert.equal(why.length, 2);
  assert.match(why[0], /Marketing and MubinFlow - Legal/);
});

test('the studio catalogue is never in the task: it is in the system '
  + 'text (R4, 4vc)', async () => {
  const tasks = [];
  const spy = async (c) => { tasks.push(c.task); return ask(c); };
  const write = loopWriter(spy, { folder: scratchFolder(),
    config: open });
  await write({ business: 'K', languages: ['en'] }, ['2026-12-28'], 'ig',
    '- headline: type that builds');
  assert.ok(tasks.length > 0 && tasks[0]);
  assert.ok(!tasks[0].includes('headline: type that builds'));
  assert.ok(!tasks[0].includes('<studio-catalogue>'));
  assert.match(tasks[0], /studio catalogue in your system text/);
});
