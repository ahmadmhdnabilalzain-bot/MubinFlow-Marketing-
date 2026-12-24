// A social piece has one free round (5ba): no client line, in either
// language, promises two until its Arabic is rewritten and gated.
import test from 'node:test';
import assert from 'node:assert/strict';
import { marketingClientLine } from
  '../packages/contract/src/marketing-client-arabic.ts';

for (const id of ['piece.preview', 'social.ui.hint']) {
  test(`5ba: ${id} promises one round, held in English`, () => {
    const line = marketingClientLine(id, { hours: 24 });
    assert.match(line.en, /one free round/);
    assert.equal(line.ar, line.en);
  });
}

test('the hand-over step asks nothing of the client, held in English',
  () => {
    const line = marketingClientLine('order.step.hosting');
    assert.match(line.en, /finished files and hand-over guide/);
    assert.equal(line.ar, line.en);
  });
