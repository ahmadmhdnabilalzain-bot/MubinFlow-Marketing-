// A writer who never accepts and a manager who always says "stands": the
// brief's talk must end held. The limit is counted, not timed: in asks and
// in looks at the list of talks, since the loop it caught asked nobody.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmBrief } from './lib/brief-arabic-talk.mjs';
import { atHome } from './lib/talk-home.mjs';

const LIMIT = 60;
const said = (o) => JSON.stringify(o);

function world() {
  const w = { asks: [], made: 0, kept: { talks: [], open: [] }, order: {} };
  const ask = async ({ system }) => {
    w.asks.push(system.slice(0, 40));
    if (system.includes('Rule on')) {
      return { text: said({ stands: true, words: 'Say the offer.' }) };
    }
    if (system.includes('you have this ruling')) {
      return { text: said({ confirmed: true, words: 'I have it.' }) };
    }
    return { text: said({ settled: false, words: 'Not meant.',
      open: [{ id: 'line-1', why: 'says another thing' }] }) };
  };
  atHome(w.kept.talks, { on: w.order, job: 'J1' });
  let looks = 0;
  w.kept.talks.findIndex = function counted(...a) {
    if ((looks += 1) > LIMIT) throw new Error('the loop does not end');
    return Array.prototype.findIndex.apply(this, a);
  };
  w.run = () => confirmBrief({ id: 'x', lines: ['Offer'], ar: ['عرض'],
    kept: w.kept, ask, save: () => {}, seat: 'arabic-editor',
    translate: async () => ({ ar: [`نص${'ا'.repeat(w.made += 1)}`] }) });
  return w;
}

test('a second "stands" never asks a third time: held, one row',
  async () => {
    const w = world();
    await assert.rejects(w.run(), /brief-arabic: /);
    const ruled = w.kept.talks.filter((t) => t.turns
      .some((x) => x.kind === 'ruling'));
    assert.equal(ruled.length, 2, 'two rulings, never a third');
    assert.ok(w.asks.length + w.made < LIMIT, 'paid asks stay counted');
    assert.equal(w.order.approvals?.length, 1, 'one row');
    const paid = w.asks.length + w.made;
    await assert.rejects(w.run(), /brief-arabic: /);
    assert.equal(w.asks.length + w.made, paid, 'run again: nothing is asked');
    assert.equal(w.order.approvals.length, 1);
  });
