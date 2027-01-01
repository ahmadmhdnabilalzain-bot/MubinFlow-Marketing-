// A reel's still whose answer is lost: the piece is held on its row; one
// goOn on it buys the still once more and the order is delivered; with
// no answer nothing is bought; settled leaves the reel out.
import './lib/own-site-live.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { liftsKept, lostStill } from './lib/lost-still-kit.mjs';

const { marketingAnswerAlarm } = await import(
  '../packages/marketing/src/marketing/services/figures-learning.ts');

test.after(liftsKept());

const held = async (lose) => {
  const t = await lostStill(lose);
  await t.days(6);
  assert.equal((await t.run.state()).delivered, undefined);
  return t;
};

/** Each piece's row answered once. */
async function answer(t, say) {
  for (const row of await t.rows()) {
    if (!row.matter?.startsWith('part-missing/')) continue;
    await marketingAnswerAlarm(t.run.alarms, t.client, row.kind,
      row.subject, t.at(), 'account-manager',
      { kind: 'action', words: 'Internal.', ...say });
  }
}
const pieces = async (t) => Object.fromEntries((await t.run.state()).pieces
  .map((p) => [p.id, p.status]));

// the order's second send is the motion reel's still, its third the
// cinematic reel's; with p2's send of no known end, p3 waits with it
for (const [form, lose, id] of [['motion', 2, 'p2'], ['cinematic', 3, 'p3']]) {
  const names = lose === 2 ? ['p2', 'p3'] : ['p3'];

  test(`${form} still lost, no answer: held, nothing bought`, async () => {
    const t = await held(lose);
    const bought = t.sent.length;
    await t.days(6);
    assert.equal(t.sent.length, bought);
    assert.deepEqual((await t.rows()).map((r) => r.matter).filter(Boolean)
      .sort(), names.map((n) => `part-missing/${n}`));
    assert.equal((await pieces(t))[id], 'held');
  });

  test(`${form} still lost, goOn once: one buy more, delivered`,
    async () => {
      const t = await held(lose);
      await answer(t, { goOn: true });
      await t.days(12);
      assert.equal((await t.run.state()).delivered, true);
      // one send per piece, and the lost one again
      assert.equal(t.sent.length, 4);
      assert.deepEqual(await t.rows(), []);
    });

  test(`${form} still lost, settled: the rest delivered`, async () => {
    const t = await held(lose);
    const bought = t.sent.length;
    await answer(t, { settled: true });
    await t.days(12);
    assert.equal((await t.run.state()).delivered, true);
    assert.equal(t.sent.length, bought);
    assert.notEqual((await pieces(t))[id], 'approved');
  });
}
