import test from 'node:test';
import assert from 'node:assert/strict';
import { against, held } from './lib/talk-ruling.mjs';
import { forStep } from './lib/action-steps.mjs';
import { isDocument } from './lib/actions.mjs';
import { of, ruledOrder, run, RULING }
  from './lib/site-ruled-order-testkit.mjs';

const AT = 'arabic-brand-sheet@1';

test('the writer has the ruling, files anew, the producer closes it',
  async () => {
    const o = await ruledOrder();
    const got = run(o, 'yes');
    assert.equal(got.exit, 0);
    assert.equal(of(got, 'ruled-')[0].role, 'arabic-editor');
    assert.match(of(got, 'ruled-')[0].task, new RegExp(RULING));
    assert.equal(of(got, 'used-check')[0].role, 'copywriter');
    assert.match(of(got, 'used-check')[0].task, /Never a single man/);
    assert.ok(got.talk.acted);
    assert.deepEqual(against(got.order.talks, 'arabic-brand-sheet@2'), []);
  });

for (const [mode, name] of [['same', 'a writer who changes nothing'],
  ['no', 'a producer who refuses']]) {
  test(`${name}: held, two tries over all runs`, async () => {
    const o = await ruledOrder();
    const first = run(o, mode);
    assert.equal(first.exit, 1);
    assert.ok(!first.talk.acted);
    assert.match(against(first.order.talks, AT)[0], new RegExp(RULING));
    assert.match(JSON.stringify(first.order.waits),
      /arabic-brand-sheet is held/);
    if (mode === 'no') {
      assert.match(against(first.order.talks, 'arabic-brand-sheet@2')[0],
        new RegExp(RULING));
    }
    const second = run(o, mode);
    assert.equal(second.exit, 1);
    const third = run(o, mode);
    assert.equal(third.exit, 1);
    assert.equal(of(third, 'ruled-').length + of(third, 'used-check').length,
      0);
    // two tries over all runs, a refusal or no change alike
    assert.equal(third.talk.turns.filter((t) => t.text
      === 'A try at the ruled work begins.').length, 2);
    assert.ok(held(third.talk));
    const rows = third.order.approvals.filter((r) => r.kind === 'held'
      && r.matter === third.talk.id);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].to, 'account-manager');
  });
}

test('a run that dies before the answer: the filed version is judged next',
  async () => {
    const o = await ruledOrder();
    const first = run(o, 'die');
    assert.equal(first.exit, 1);
    assert.ok(!first.talk.acted);
    const second = run(o, 'yes');
    assert.equal(of(second, 'ruled-').length, 0, 'the writer is not re-asked');
    assert.equal(of(second, 'used-check').length, 1);
    assert.ok(second.talk.acted, JSON.stringify(second.order.waits));
  });

test('the writer under a ruling gets the document step\'s actions', () => {
  const at = { step: 'ruled-arabic-brand-sheet-v1', role: 'arabic-editor',
    order: {} };
  // no guide of its own since 5dt: the sheet's row is found, Arabic added
  assert.ok(isDocument('arabic-brand-sheet'));
  assert.deepEqual(forStep(at).actions, ['arabic-wording', 'web-arabic']);
});
