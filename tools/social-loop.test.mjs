// The social writer on the generation loop (LEDGER 4ty, 4ts): with the
// review held it stops at the draft and makes no post; with the hold
// off (a test config only) all five steps run. A scripted ask stands in
// for the seat: no model call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { loopWriter, ReviewHeld, parsePieces } from './lib/social-loop.mjs';

const post = { kind: 'post', platform: 'instagram', day: '2026-12-28',
  picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread at 7 am.', ar: 'خبز منذ السابعة.' } };
const calls = [];
const ids = (t) => [...t.matchAll(/## segment (\S+)/g)].map((m) => m[1]);
const ask = async (c) => {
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
  const write = loopWriter(ask, { config: held,
    onRecord: (r) => { rec = r; } });
  await assert.rejects(write({ business: 'K' }, ['2026-12-28'], 'ig'),
    (e) => e instanceof ReviewHeld && /review held \(4ts\)/.test(e.message));
  assert.deepEqual(calls, ['draft']);
  assert.equal(rec.status, 'review-held');
});
test('planted: with the hold off the five steps run', async () => {
  calls.length = 0;
  const write = loopWriter(ask, { config: open });
  const got = await write({ business: 'K' }, ['2026-12-28'], 'ig');
  assert.deepEqual(calls, ['draft', 'review']);
  assert.equal(got[0].caption.en, post.caption.en);
});
test('a draft with no list of posts is refused', () => {
  assert.throws(() => parsePieces('no posts here'), /no list/);
});
