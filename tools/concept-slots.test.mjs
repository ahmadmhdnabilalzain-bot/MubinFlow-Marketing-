// LEDGER 4yg: no model types a fact. A card with a typed product name,
// licence or year is refused; slots are filled by code from the order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import {
  actionLabels, fillCard, fillSlots, slotFaults, slotLines, slotTable,
} from './lib/concept-slots.mjs';
import { cardTypedFacts } from './lib/card-facts.mjs';
import { otherOrder, ownOrder, ROOT } from './lib/cards-test-kit.mjs';

const card = (o = {}) => ({ id: 'card-t-1', idea: 'Two screens, {product:1}'
  + ' and {product:2}', firstScreen: 'The real screen, {product:1}',
headline: 'One system', lead: '{action:primary}', look: 'x', motion: 'y',
sectorPattern: 'suite-first: z', ...o });

test('the table holds the order\'s products, marks and actions', () => {
  const t = slotTable(ownOrder());
  assert.deepEqual(t.products.map((p) => p.name), [
    'MubinFlow - Insurance Brokers', 'MubinFlow - Marketing',
    'MubinFlow - Projects']); // 5bi
  // 5bk: our own site marks no product, so no status slot is offered
  assert.deepEqual(t.products.map((p) => p.mark), [null, null, null]);
  assert.doesNotMatch(slotLines(t).join(), /status|Live/);
  assert.equal(t.actions.primary, 'Start Marketing');
  assert.ok(t.facts.includes('1633275'), 'the licence number is a fact');
  assert.equal(slotLines(t).length, 6);
});

test('a card of slots only stands', () => {
  assert.deepEqual(slotFaults(card(), slotTable(ownOrder())), []);
});

test('a typed product name, status, action, licence or year is refused',
  () => {
    const t = slotTable(ownOrder());
    const say = (patch) => slotFaults(card(patch), t).join(' | ');
    assert.match(say({ headline: 'MubinFlow - Marketing, live' }),
      /types "MubinFlow - Marketing"/);
    assert.match(say({ lead: 'Insurance Brokers at work' }),
      /types "Insurance Brokers"/);
    // 5bk: our order shows no mark, so "live" is an ordinary word there
    assert.doesNotMatch(say({ lead: 'It is Live today' }), /types "Live"/);
    const marked = { ...t, products: t.products.map((p) => ({ ...p,
      mark: 'Live' })) };
    assert.match(slotFaults(card({ lead: 'It is Live today' }), marked)
      .join(), /types "Live"/);
    assert.match(say({ lead: 'Book a demo' }), /types "Book a demo"/);
    assert.match(say({ lead: 'DET Dubai Trader Licence No. 1633275' }),
      /licence/);
    assert.match(say({ lead: 'Licence 1633275' }), /types "1633275"/);
    assert.match(say({ motion: 'since 2026' }), /a year/);
    assert.match(say({ motion: 'see mubinflow.ae' }), /web address/);
  });

test('a slot the order has no value for is refused', () => {
  const t = slotTable(ownOrder());
  assert.match(slotFaults(card({ lead: '{product:4}' }), t).join(),
    /\{product:4\}.*no value/);
});

test('slots fill from the records, never from a model', () => {
  const t = slotTable(ownOrder());
  const f = fillCard(card(), t);
  assert.match(f.idea, /MubinFlow - Insurance Brokers and MubinFlow - M/);
  assert.equal(fillSlots('{brand}', t).text, 'MubinFlow');
  assert.deepEqual(fillSlots('{status:2}', t).missing, ['{status:2}']);
  assert.deepEqual(fillSlots('{product:9}', t).missing, ['{product:9}']);
});

test('another order gets its own table: nothing is special to one order',
  () => {
    const o = otherOrder();
    const t = slotTable(o);
    assert.equal(t.products.length, 3);
    assert.equal(t.products[2].name, 'Acme - Physio');
    assert.equal(t.actions.primary, 'Contact');
    assert.match(slotFaults(card({ lead: 'Acme - Dental now' }), t)
      .join(), /types "Acme - Dental"/);
    assert.equal(actionLabels({ actions: { primary: 'Book' } })
      .secondary, 'Book');
  });

test('the tools and the contract refuse the same typed facts', () => {
  const samples = ['Since 2026', 'see acme.ae', 'www.x.org',
    'DET licence 12', '\u00a9 Acme', 'Copyright', 'No. 5', '{product:1}',
    'plain words', '#202020 on #FFFFFF'];
  const code = 'import { cardTypedFacts } from '
    + '"./packages/contract/src/marketing-concept-card.ts";'
    + `console.log(JSON.stringify(${JSON.stringify(samples)}.map(`
    + '(s) => cardTypedFacts(s))))';
  const out = execFileSync(process.execPath, ['--import', 'tsx',
    '--input-type=module', '-e', code], { cwd: ROOT, encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out), samples.map((s) => cardTypedFacts(s)));
  assert.ok(path.isAbsolute(ROOT));
});

test('the contract and the tools agree on the cards\' shape and counts',
  async () => {
    const { FIELDS, PER_WRITER } = await import('./lib/concept-cards.mjs');
    const { KEEP, SHOW } = await import('./lib/concept-select.mjs');
    const code = 'import * as c from "./packages/contract/src/'
      + 'marketing-concept-card.ts";'
      + 'console.log(JSON.stringify({ per: c.MARKETING_CARDS_PER_WRITER,'
      + ' keep: c.MARKETING_CARDS_KEPT, show: c.MARKETING_CARDS_SHOWN,'
      + ' lenses: c.MARKETING_CARD_LENSES, keys: Object.keys('
      + 'c.MarketingConceptCard.shape) }))';
    const out = JSON.parse(execFileSync(process.execPath, ['--import',
      'tsx', '--input-type=module', '-e', code], { cwd: ROOT,
      encoding: 'utf8' }));
    assert.equal(out.per, PER_WRITER);
    assert.equal(out.keep, KEEP);
    assert.equal(out.show, SHOW);
    assert.deepEqual(out.keys.filter((k) => k !== 'id' && k !== 'lens'),
      FIELDS);
    const { seatsOf } = await import('./lib/concept-cards.mjs');
    assert.deepEqual(out.lenses, seatsOf({}).map((s) => s.lens));
  });
