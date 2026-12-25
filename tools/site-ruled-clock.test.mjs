// A ruling against a website document the order already counts as signed or
// approved (LEDGER 4rd): the order's clock makes it again with the ruling,
// signs it anew and, where the client approved it, shows them the version.
import test from 'node:test';
import assert from 'node:assert/strict';
import { against } from './lib/talk-ruling.mjs';
import { of, ruledOrder, run, RULING } from './lib/site-ruled-order.mjs';

const waits = (o, a) => (o.awaiting ?? []).find((w) => w.artifact === a);

for (const [artifact, client] of [['measurement-plan', false],
  ['arabic-brand-sheet', true]]) {
  test(`${artifact}: the clock makes the ruled document again`, async () => {
    const o = await ruledOrder(artifact);
    const got = run(o, 'yes', artifact);
    assert.match(of(got, 'ruled-')[0]?.task ?? '', new RegExp(RULING));
    assert.ok(got.talk.acted, JSON.stringify(got.step));
    assert.deepEqual(against(got.order.talks, `${artifact}@2`), []);
    if (client) {
      assert.equal(waits(got.order, artifact)?.version, 2);
      assert.ok(!got.order.signed.includes(artifact));
    } else assert.ok(got.order.signed.includes(artifact));
  });

  test(`${artifact}: unchanged, it stays off the signed list`, async () => {
    const o = await ruledOrder(artifact);
    const got = run(o, 'same', artifact);
    assert.ok(!got.talk.acted);
    assert.ok(!got.order.signed.includes(artifact));
    assert.match(JSON.stringify(got.order.waits), /is held/);
  });
}
