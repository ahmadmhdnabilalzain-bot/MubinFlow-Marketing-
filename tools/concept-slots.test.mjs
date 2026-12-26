// LEDGER 4yg: no model types a fact. A card with a typed product name,
// licence or year is refused; slots are filled by code from the order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  actionLabels, fillCard, fillSlots, slotFaults, slotLines, slotTable,
} from './lib/concept-slots.mjs';
import { cardTypedFacts } from './lib/card-facts.mjs';
import { otherOrder, ROOT, tempDir } from './lib/cards-test-kit.mjs';
import { madeOwnSite } from './lib/made-order.mjs';

const card = (o = {}) => ({ id: 'card-t-1', idea: 'Two screens, {product:1}'
  + ' and {product:2}', firstScreen: 'The real screen, {product:1}',
headline: 'One system', lead: '{action:primary}', look: 'x', motion: 'y',
sectorPattern: 'suite-first: z', ...o });

test('the table holds the order\'s products, marks and actions', () => {
  const t = slotTable(madeOwnSite());
  assert.deepEqual(t.products.map((p) => p.name), [
    'Nakhla - Stock', 'Nakhla - Bookings']); // 5bi: in the brief's order
  // 5bk: our own site marks no product, so no status slot is offered
  assert.deepEqual(t.products.map((p) => p.mark), [null, null]);
  assert.doesNotMatch(slotLines(t).join(), /status|Live/);
  assert.equal(t.actions.primary, 'Book a demo');
  assert.ok(t.facts.includes('7001234'), 'the licence number is a fact');
  assert.equal(slotLines(t).length, 5);
});

test('a card of slots only stands', () => {
  assert.deepEqual(slotFaults(card(), slotTable(madeOwnSite())), []);
});

test('a typed product name, status, action, licence or year is refused',
  () => {
    const t = slotTable(madeOwnSite());
    const say = (patch) => slotFaults(card(patch), t).join(' | ');
    assert.match(say({ headline: 'Nakhla - Bookings, live' }),
      /types "Nakhla - Bookings"/);
    // a short name of two words is the product; one word is ordinary
    const long = { ...t, products: [{ name: 'Nakhla - Front Desk',
      mark: null }] };
    assert.match(slotFaults(card({ lead: 'Front Desk at work' }), long)
      .join(), /types "Front Desk"/);
    assert.doesNotMatch(say({ lead: 'Bookings at work' }), /types/);
    // 5bk: our order shows no mark, so "live" is an ordinary word there
    assert.doesNotMatch(say({ lead: 'It is Live today' }), /types "Live"/);
    const marked = { ...t, products: t.products.map((p) => ({ ...p,
      mark: 'Live' })) };
    assert.match(slotFaults(card({ lead: 'It is Live today' }), marked)
      .join(), /types "Live"/);
    assert.match(say({ lead: 'Book a demo' }), /types "Book a demo"/);
    assert.match(say({ lead: 'DET Dubai Trader Licence No. 7001234' }),
      /licence/);
    assert.match(say({ lead: 'Licence 7001234' }), /types "7001234"/);
    assert.match(say({ motion: 'since 2026' }), /a year/);
    assert.match(say({ motion: 'see nakhla.ae' }), /web address/);
  });

test('a slot the order has no value for is refused', () => {
  const t = slotTable(madeOwnSite());
  assert.match(slotFaults(card({ lead: '{product:4}' }), t).join(),
    /\{product:4\}.*no value/);
});

test('slots fill from the records, never from a model', () => {
  const t = slotTable(madeOwnSite());
  const f = fillCard(card(), t);
  assert.match(f.idea, /Nakhla - Stock and Nakhla - Bookings/);
  assert.equal(fillSlots('{brand}', t).text, 'Nakhla');
  assert.deepEqual(fillSlots('{status:2}', t).missing, ['{status:2}']);
  assert.deepEqual(fillSlots('{product:9}', t).missing, ['{product:9}']);
});

/** A made client with the actions its chat filed, and nothing else. */
const clientWith = (id, ...actions) => ({ orderId: id, client: id,
  actions: actions.map(([action, target]) => ({ action, target })) });

test('button words are the client\'s named actions, in their order', () => {
  for (const [id, one, two] of [
    ['made-clinic', ['Book a visit', '/book'],
      ['Call the desk', '+971 4 000 0000']],
    ['made-shop', ['Message us on WhatsApp', '+971 50 000 0000'],
      ['See the boxes', '/boxes']]]) {
    const t = slotTable(clientWith(id, one, two));
    assert.deepEqual(t.actions, { primary: one[0], secondary: two[0] });
    assert.deepEqual(slotLines(t), [`{action:primary} = ${one[0]}`,
      `{action:secondary} = ${two[0]}`]);
    // one answer is one button: a second is never made up
    const single = slotTable(clientWith(id, two));
    assert.deepEqual(single.actions, { primary: two[0] });
    assert.deepEqual(fillSlots('{action:secondary}', single).missing,
      ['{action:secondary}']);
  }
});

test('no action on file is refused, naming the missing answer', () => {
  // the intake's sentence is not read for a button: only the filed list
  const file = path.join(tempDir('cards-act-'), 'signed-intake.json');
  fs.writeFileSync(file, JSON.stringify({ floor: {
    action: { value: 'Book a visit, or call us' } } }));
  for (const order of [clientWith('mute-shop'), { orderId: 'mute-shop',
    intake: { kind: 'chat', file } }]) {
    assert.throws(() => slotTable(order),
      /mute-shop: the client's answer "action".*is missing/);
  }
});

test('a readiness mark only where the brief says so of the product', () => {
  const t = slotTable(otherOrder());
  assert.deepEqual(t.products.map((p) => p.mark), ['Live', 'Live', 'Live']);
  // listed for the page, said by the brief to be neither: no mark
  const more = { ...otherOrder(), briefItems: ['Acme - Dental',
    'Acme - Payroll'] };
  assert.deepEqual(slotTable(more).products.map((p) => p.mark),
    ['Live', null]);
});

test('another order gets its own table: nothing is special to one order',
  () => {
    const o = otherOrder();
    const t = slotTable(o);
    assert.equal(t.products.length, 3);
    assert.equal(t.products[2].name, 'Acme - Physio');
    assert.equal(t.actions.primary, 'Book a visit');
    assert.match(slotFaults(card({ lead: 'Acme - Dental now' }), t)
      .join(), /types "Acme - Dental"/);
    // one button on file is one button: no second is made of the first
    assert.equal(actionLabels(clientWith('x', ['Book', '/b'])).secondary,
      undefined);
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
